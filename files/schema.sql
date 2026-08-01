-- ============================================================================
-- Uralsk Pipe Monitoring MVP — Supabase Postgres Schema
-- Maps to: Water Code of RK -> SNiP RK 4.01-02-2009 -> SN RK 4.01-03 / 4.01-22-2004
-- ============================================================================

create extension if not exists "pgcrypto"; -- for gen_random_uuid()

-- ----------------------------------------------------------------------------
-- flood_zones
-- Digitized hazard polygons (e.g. April 2024 Ural/Derkul/Chagan flood extent).
-- geom stored as raw GeoJSON Polygon/MultiPolygon in jsonb — no PostGIS needed,
-- Leaflet consumes this directly via L.geoJSON().
-- ----------------------------------------------------------------------------
create table flood_zones (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,                 -- e.g. 'Ural River 2024 Flood Extent'
  river_source    text,                           -- 'Ural' | 'Derkul' | 'Chagan'
  event_year      integer,
  severity        text check (severity in ('minor','moderate','severe')) default 'moderate',
  geom            jsonb not null,                 -- GeoJSON Polygon/MultiPolygon
  source_note     text,                            -- e.g. 'digitized from gid360.kz viewer'
  created_at      timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- pipe_segments
-- One row per pipe segment. Fields chosen to satisfy audit fields required
-- under SNiP RK 4.01-02-2009 (source/frost/flood risk), SN RK 4.01-03
-- (network + material spec), and SN RK 4.01-22-2004 (laying method/depth).
-- ----------------------------------------------------------------------------
create table pipe_segments (
  id                    uuid primary key default gen_random_uuid(),
  external_ref          text,                     -- utility's own asset tag, if/when shared

  -- --- SN RK 4.01-03: network + material specification ---
  material              text not null check (material in (
                            'asbestos_cement','steel_unprotected','steel_coated',
                            'cast_iron','pvc','pe_hdpe'
                         )),
  diameter_mm           integer not null check (diameter_mm > 0),
  network_type          text not null check (network_type in ('water_supply','sewerage','heating')),

  -- --- Age / lifecycle ---
  installed_year        integer,                  -- nullable = unknown, treated conservatively downstream
  expected_life_years    integer not null default 50,

  -- --- SN RK 4.01-22-2004: laying method & depth vs. regional frost line ---
  burial_depth_m         numeric(4,2),             -- meters
  regional_frost_line_m  numeric(4,2) not null default 1.8,  -- West Kazakhstan normative class
  laying_method          text check (laying_method in ('underground','above_ground')) default 'underground',
  overhead_load_class    text check (overhead_load_class in (
                            'road_heavy','road_light','pedestrian','open_ground'
                         )) default 'open_ground',

  -- --- SNiP RK 4.01-02-2009: pressure + source/flood risk ---
  design_pressure_mpa    numeric(4,2),             -- typical distribution band 0.2-0.6 MPa
  last_measured_pressure_mpa numeric(4,2),
  flood_zone_id           uuid references flood_zones(id) on delete set null,

  -- --- Inspection / audit trail ---
  last_inspection_date    date,
  inspection_method       text check (inspection_method in ('visual','pressure_test','cctv','unknown')) default 'unknown',

  -- --- Geometry ---
  geom                    jsonb not null,          -- GeoJSON LineString [[lng,lat], ...]

  -- --- Computed risk (written by scoring engine, not by client directly) ---
  fri_score               numeric(4,3) check (fri_score >= 0 and fri_score <= 1),
  fri_bucket              text check (fri_bucket in ('critical','elevated','stable')),
  fri_updated_at           timestamptz,

  created_at               timestamptz not null default now(),
  updated_at                timestamptz not null default now()
);

create index idx_pipe_segments_fri on pipe_segments (fri_score desc);
create index idx_pipe_segments_flood_zone on pipe_segments (flood_zone_id);
create index idx_pipe_segments_network_type on pipe_segments (network_type);

-- ----------------------------------------------------------------------------
-- citizen_reports
-- Anonymous or lightly-identified reports from the Citizen PWA. Linked to the
-- nearest pipe_segment at insert time (nearest-match done client/edge-side).
-- ----------------------------------------------------------------------------
create table citizen_reports (
  id                  uuid primary key default gen_random_uuid(),
  pipe_segment_id     uuid references pipe_segments(id) on delete set null,

  lat                 numeric(9,6) not null,
  lng                 numeric(9,6) not null,

  category            text not null check (category in (
                          'leak','low_pressure','no_water','sewage_smell','flooding','other'
                       )),
  description         text,
  photo_url           text,

  status               text not null default 'new' check (status in ('new','acknowledged','resolved')),
  device_session_id    text,                        -- anonymous session, no auth required for MVP

  created_at            timestamptz not null default now(),
  resolved_at            timestamptz
);

create index idx_citizen_reports_segment on citizen_reports (pipe_segment_id);
create index idx_citizen_reports_created on citizen_reports (created_at desc);
create index idx_citizen_reports_status on citizen_reports (status);

-- ----------------------------------------------------------------------------
-- Row Level Security — Supabase requires explicit policies.
-- MVP posture: public read on all three tables, public insert on citizen_reports
-- only. Writes to pipe_segments/flood_zones restricted to service role (seed
-- script + admin dashboard using the service key), never the anon key.
-- ----------------------------------------------------------------------------
alter table flood_zones enable row level security;
alter table pipe_segments enable row level security;
alter table citizen_reports enable row level security;

create policy "public read flood_zones" on flood_zones for select using (true);
create policy "public read pipe_segments" on pipe_segments for select using (true);
create policy "public read citizen_reports" on citizen_reports for select using (true);

create policy "public insert citizen_reports" on citizen_reports
  for insert with check (true);

-- Enable Realtime on citizen_reports so the Engineer/Admin map can subscribe
-- to inserts live (Supabase Dashboard: Database > Replication > add table),
-- or via SQL:
alter publication supabase_realtime add table citizen_reports;
