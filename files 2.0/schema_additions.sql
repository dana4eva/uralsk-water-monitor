-- ============================================================================
-- schema_additions.sql — Run AFTER schema.sql
-- Adds: role-based profiles, maintenance/stress event log, FRI history,
-- citizen notices/planned-work, lightweight address alert subscriptions,
-- water-service POIs, and an admin audit log.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- profiles — one row per Supabase Auth user, engineer or admin only.
-- Citizens are NOT authenticated (see alert_subscriptions below) — keep the
-- citizen flow frictionless per the product brief.
-- ----------------------------------------------------------------------------
create table profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  full_name     text,
  role          text not null check (role in ('engineer','admin')),
  created_at    timestamptz not null default now()
);

alter table profiles enable row level security;
create policy "users read own profile" on profiles for select using (auth.uid() = id);
create policy "admins read all profiles" on profiles for select using (
  exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
);

-- ----------------------------------------------------------------------------
-- maintenance_events — the "add new detail" log an engineer files against a
-- pipe: repairs, inspections, floods, road construction overhead, etc.
-- Every insert here should trigger an FRI recompute for the linked segment.
-- ----------------------------------------------------------------------------
create table maintenance_events (
  id                uuid primary key default gen_random_uuid(),
  pipe_segment_id   uuid not null references pipe_segments(id) on delete cascade,
  event_type        text not null check (event_type in (
                        'inspection','repair','flood','road_construction',
                        'freeze_damage','pressure_test','other'
                     )),
  event_date        date not null default current_date,
  notes             text,
  logged_by         uuid references profiles(id),
  created_at        timestamptz not null default now()
);

create index idx_maintenance_events_segment on maintenance_events (pipe_segment_id, event_date desc);

-- ----------------------------------------------------------------------------
-- fri_history — snapshot every time a segment's FRI is recomputed, so the
-- Engineer "forecast" view can plot a trend line and extrapolate a predicted
-- maintenance-due date, not just show a single number.
-- ----------------------------------------------------------------------------
create table fri_history (
  id                uuid primary key default gen_random_uuid(),
  pipe_segment_id   uuid not null references pipe_segments(id) on delete cascade,
  fri_score         numeric(4,3) not null,
  fri_bucket        text not null,
  reason            text,              -- e.g. 'seed', 'maintenance_event:flood', 'citizen_report_bump'
  computed_at       timestamptz not null default now()
);

create index idx_fri_history_segment on fri_history (pipe_segment_id, computed_at desc);

-- ----------------------------------------------------------------------------
-- notices — planned/ongoing pipe work and advisories. Citizens see these
-- filtered to their subscribed address radius; engineers see/manage all.
-- ----------------------------------------------------------------------------
create table notices (
  id                uuid primary key default gen_random_uuid(),
  title             text not null,
  description       text,
  category          text not null check (category in ('planned_work','emergency','advisory')),
  pipe_segment_id   uuid references pipe_segments(id) on delete set null,
  affected_area     jsonb,             -- optional GeoJSON polygon/point for citizen radius matching
  start_date        timestamptz not null,
  end_date          timestamptz,
  status            text not null default 'scheduled' check (status in (
                        'scheduled','active','completed','cancelled'
                     )),
  created_by        uuid references profiles(id),
  created_at        timestamptz not null default now()
);

create index idx_notices_status on notices (status, start_date);

alter table notices enable row level security;
create policy "public read notices" on notices for select using (true);

-- ----------------------------------------------------------------------------
-- alert_subscriptions — lightweight, no-login "watch my address" for
-- citizens. Device-session based, not tied to a Supabase Auth user.
-- ----------------------------------------------------------------------------
create table alert_subscriptions (
  id                  uuid primary key default gen_random_uuid(),
  device_session_id   text not null,
  address_text        text,
  lat                 numeric(9,6) not null,
  lng                 numeric(9,6) not null,
  radius_m            integer not null default 300,
  created_at          timestamptz not null default now()
);

create index idx_alert_subscriptions_device on alert_subscriptions (device_session_id);

alter table alert_subscriptions enable row level security;
create policy "public insert alert_subscriptions" on alert_subscriptions for insert with check (true);
create policy "public read own alert_subscriptions" on alert_subscriptions for select using (true);

-- ----------------------------------------------------------------------------
-- water_service_pois — "nearest sauna / water delivery / kiosk" directory
-- for the citizen app's secondary utility features.
-- ----------------------------------------------------------------------------
create table water_service_pois (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  category      text not null check (category in ('water_delivery','sauna','kiosk','repair_shop')),
  lat           numeric(9,6) not null,
  lng           numeric(9,6) not null,
  address       text,
  phone         text,
  hours_text    text,                  -- free text, e.g. 'Mon-Sun 08:00-22:00'
  created_at    timestamptz not null default now()
);

alter table water_service_pois enable row level security;
create policy "public read water_service_pois" on water_service_pois for select using (true);

-- ----------------------------------------------------------------------------
-- audit_log — admin-facing activity feed: every engineer/admin write action.
-- Populate via a simple trigger or app-level insert on each mutating request.
-- ----------------------------------------------------------------------------
create table audit_log (
  id            uuid primary key default gen_random_uuid(),
  actor_id      uuid references profiles(id),
  action        text not null,          -- e.g. 'pipe_segment.update', 'notice.create'
  table_name    text not null,
  record_id     uuid,
  diff          jsonb,
  created_at    timestamptz not null default now()
);

create index idx_audit_log_created on audit_log (created_at desc);

alter table audit_log enable row level security;
create policy "admins read audit_log" on audit_log for select using (
  exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
);

-- ----------------------------------------------------------------------------
-- Link citizen_reports to notices/status workflow used by the Engineer
-- "Citizen Reports" page (assign to a pipe, mark acknowledged/resolved).
-- (citizen_reports table already has pipe_segment_id + status from schema.sql)
-- ----------------------------------------------------------------------------
alter table citizen_reports add column if not exists assigned_to uuid references profiles(id);
alter table citizen_reports add column if not exists engineer_notes text;

-- Realtime on tables the dashboards need to watch live
alter publication supabase_realtime add table maintenance_events;
alter publication supabase_realtime add table notices;
