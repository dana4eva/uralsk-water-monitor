# BUILD PROMPT — Uralsk Pipe Monitoring Platform (3-Portal MVP)

> Paste this entire document into your coding agent (Claude Code, Cursor, etc.) as the build spec.
> The files `schema.sql`, `schema_additions.sql`, `friEngine.ts`, `seed-pipes.js`, and `MapView.tsx`
> already exist in this repo — extend them, don't recreate them from scratch.

---

## 0. What you are building

A single Next.js (App Router) application with **three role-gated experiences** sharing one Supabase backend:

1. **Citizen App** (`/` and `/app/*`) — installable PWA, no login required, ultra-light anonymous reporting, planned-work alerts near a saved address, and a "water services" directory (delivery, saunas, kiosks).
2. **Engineer Dashboard** (`/engineer/*`) — authenticated web app for city-council engineers. Map + priority table home page, per-pipe detail/edit/draw pages, maintenance-event logging that redrives the FRI forecast, citizen-reports triage page, notices page, help.
3. **Admin Panel** (`/admin/*`) — authenticated web app for the platform owner/developer. Full read access across every table, user/role management, system activity feed, troubleshooting tools.

City context: **Uralsk (Oral), West Kazakhstan** — center `[51.2333, 51.3667]`. Use the existing dossier facts (Batys Su Arnasy, 2024 flood, frost line 1.8m) anywhere sample copy or seed data is needed.

---

## 1. Repo structure to produce

```
/app
  /(citizen)
    layout.tsx                 -- PWA shell, bottom nav, no auth guard
    page.tsx                   -- Home: map + "report" FAB + alerts banner
    report/page.tsx            -- 3-tap anonymous report flow
    alerts/page.tsx            -- planned work near my saved address
    services/page.tsx          -- water delivery / saunas / kiosks directory
    settings/page.tsx          -- save/edit "my address" (device-local, no login)
  /(engineer)
    layout.tsx                 -- auth guard: role=engineer or admin, side nav
    engineer/page.tsx          -- HOME: big map + priority table
    engineer/pipes/[id]/page.tsx     -- pipe detail: view/edit/forecast/timeline
    engineer/pipes/new/page.tsx      -- draw-a-pipe flow
    engineer/reports/page.tsx        -- citizen reports triage
    engineer/notices/page.tsx        -- planned work / advisories CRUD
    engineer/help/page.tsx           -- quick-reference + support
  /(admin)
    admin/layout.tsx            -- auth guard: role=admin only
    admin/page.tsx               -- activity feed + system health
    admin/users/page.tsx           -- manage engineer/admin accounts
    admin/audit/page.tsx            -- full audit log, filterable
  /api or /app/actions            -- server actions for mutations (see §6)
/components
  MapView.tsx                  -- EXISTING, extend with props: mode, drawEnabled, pois, notices
  PriorityTable.tsx
  PipeForm.tsx
  ReportFlow.tsx
  FriTrendChart.tsx            -- Recharts line chart from fri_history
  RoleGuard.tsx
/lib
  friEngine.ts                 -- EXISTING, add predictNextMaintenanceDate() (see §5)
  supabaseClient.ts
  supabaseServerClient.ts      -- service-role client for server actions
  deviceSession.ts             -- generates/stores anonymous citizen device id
/db
  schema.sql                   -- EXISTING
  schema_additions.sql         -- EXISTING, run this second
  seed-pipes.js                -- EXISTING
  seed-pois.js                 -- NEW, see §7
/public
  manifest.json                -- PWA manifest for the citizen app
  icons/                       -- 192/512 app icons
```

---

## 2. Auth & role model

- Use **Supabase Auth (email/password or magic link)** for engineer and admin accounts only. On signup, insert a row into `profiles` with `role`.
- Citizens are **never authenticated**. Their "identity" is a random UUID generated client-side on first visit, stored in `localStorage`, and sent as `device_session_id` on report/alert-subscription inserts. Implement this in `lib/deviceSession.ts`:
  ```ts
  export function getDeviceSessionId(): string {
    if (typeof window === 'undefined') return '';
    let id = localStorage.getItem('device_session_id');
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem('device_session_id', id);
    }
    return id;
  }
  ```
- `RoleGuard.tsx`: a server component / middleware check that reads the Supabase session, looks up `profiles.role`, and redirects to `/engineer/login` or `/admin/login` if the role doesn't match the route group. Apply it in `(engineer)/layout.tsx` (role in `['engineer','admin']`) and `(admin)/layout.tsx` (role = `'admin'` only) — admins can see everything engineers see, plus the admin panel.

---

## 3. Citizen App — feature spec

**Home (`/`)**
- Full-bleed `MapView` in `mode="citizen"`: pipes rendered faint/thin (no need to draw attention to raw infrastructure), notices rendered as pins/banners for active planned work, water-service POIs as a toggle-able layer.
- Floating "Report an issue" button, always visible, thumb-reachable.
- If the citizen has a saved address (see Settings) and there's an active/upcoming notice within its radius, show a dismissible banner: *"Planned work near [address] — Nov 4-6, water pressure may drop."*

**Report flow (`/report`) — must be completable in under 15 seconds, zero required fields beyond category + location**
1. Tap map or "use my location" → pin drops.
2. Tap one category icon: Leak / No water / Low pressure / Sewage smell / Basement flooding / Other.
3. Optional: one-line description, optional photo (camera capture).
4. Submit → insert into `citizen_reports` with `device_session_id`, no other identity required. Show a confirmation with no further steps (no account creation, no forced follow-up).
- This directly implements the brief's requirement: *"anonymous and super light because people hate paperwork."*

**Alerts (`/alerts`)**
- Reads `notices` filtered to whatever address/radius is saved in `alert_subscriptions` for this `device_session_id`.
- List view: upcoming/active work sorted by start date, each showing title, date range, distance from saved address.
- Empty state: "No planned work near your address right now."

**Services (`/services`)**
- Reads `water_service_pois`, grouped by category tabs: Water delivery / Saunas / Kiosks / Repair shops.
- Each card: name, address, phone (tap to call), hours, distance, "Open now" badge computed from `hours_text` if parseable, map pin on tap.
- This is explicitly a **retention feature** — most visits to the app won't be during an emergency, so this gives citizens a reason to open it regularly, which increases the odds they're present when an alert matters.

**Settings (`/settings`)**
- Save an address (text + geocoded lat/lng — can use a simple free-text-to-map-pin picker on `MapView`, no full geocoding API needed for MVP) → upserts into `alert_subscriptions` keyed by `device_session_id`.
- No login, no password, no email required.

**PWA requirements**
- `public/manifest.json` with name, icons, `display: "standalone"`, theme color.
- Register a minimal service worker for installability (offline shell only — do not attempt full offline data sync in this sprint).

---

## 4. Engineer Dashboard — feature spec

**Home (`/engineer`)**
- Top: full-width `MapView` in `mode="engineer"` — all pipes color-coded by `fri_bucket`, flood zone overlay toggle, click any pipe → navigates to `/engineer/pipes/[id]`.
- Below: **Priority Table** (`PriorityTable.tsx`) — sortable/filterable table of all `pipe_segments`, default sort by `fri_score desc`. Columns: FRI (colored badge), material, diameter, network type, last inspection, flood zone flag, "Open" action.
- Top nav / side nav items: **Home**, **Pipes** (table-only view, optional), **Citizen Reports** (with an unread-count badge), **Notices**, **+ Add Pipe** (primary button), **Help**.

**Pipe detail (`/engineer/pipes/[id]`)**
- Header: pipe name/ref, current FRI score + bucket badge, "last recomputed" timestamp.
- **View/Edit panel**: every field from `pipe_segments` (material, diameter, install year, burial depth, design pressure, overhead load class, flood zone, inspection method/date) — editable inline or via a modal `PipeForm.tsx`. Saving triggers a server action that recomputes FRI (§5) and writes an `fri_history` row + `audit_log` row.
- **Forecast panel**: `FriTrendChart.tsx` — a Recharts line chart of `fri_history` over time, plus a computed **"Predicted maintenance-due date"** using `predictNextMaintenanceDate()` (§5), shown as plain text: *"At current trend, this segment crosses the Critical threshold around March 2027."*
- **Geometry panel**: read-only map preview of this pipe's `geom`; an "Edit route" button opens the same draw tool used in `/engineer/pipes/new`.
- **"Log a new event" button** → opens a form to insert into `maintenance_events`: event type (`inspection` / `repair` / `flood` / `road_construction` / `freeze_damage` / `pressure_test` / `other`), date, notes. On submit: insert event → server action recomputes FRI factoring in the new event (e.g. a `flood` event sets `floodExposure` toward 1 regardless of the static flood-zone polygon; a `repair` event resets the effective age clock) → new `fri_history` row → chart updates live.
- **Timeline**: chronological list of all `maintenance_events` for this segment.

**Add new pipe (`/engineer/pipes/new`)**
- **Draw tool**: interactive Leaflet drawing mode (`leaflet-draw` or a minimal custom click-to-add-vertex polyline builder) so the engineer can trace the pipe's actual route on the map.
- After drawing: form for diameter, depth, material, network type, install year, overhead load, flood zone (auto-suggested if the drawn line intersects a `flood_zones` polygon — reuse `turf.booleanIntersects` client-side), design pressure.
- Submit → insert into `pipe_segments`, compute initial FRI, write first `fri_history` row, redirect to the new pipe's detail page.

**Citizen Reports (`/engineer/reports`)**
- Table/list of `citizen_reports`, newest first, live-updating via Supabase Realtime (reuse the subscription pattern already in `MapView.tsx`).
- Each row: category, description, photo thumbnail if present, map mini-preview, nearest pipe segment (auto-matched by proximity at insert time or computed on read), status (`new` / `acknowledged` / `resolved`), assign-to-self button, notes field.
- Filters: status, category, date range.
- Action: "Link to pipe" (if not auto-matched) and "Log as maintenance event" one-click shortcut that pre-fills the `maintenance_events` form on the linked pipe.

**Notices (`/engineer/notices`)**
- CRUD list of `notices` (planned work / emergency / advisory). Create form: title, description, category, linked pipe (optional), affected area (draw a point or radius on the map — reuse draw tool), start/end date, status.
- This is the table the Citizen App's Alerts page reads from — make the affected-area radius match what `alert_subscriptions` matching expects.

**Help (`/engineer/help`)**
- Static reference page: FRI formula explanation in plain language, field-by-field glossary matching the SN RK/SNiP RK codes from the dossier, a "contact support" mailto/form.
- Suggested additions worth building if time allows (call these out as optional, lower-priority):
  - **Bulk CSV import** for pipe segments (utility data-sharing handoff will come as a spreadsheet, not one-by-one entry).
  - **"My assigned reports"** quick filter for individual engineers.
  - **Export priority table to PDF/CSV** for offline field use or handing to a work crew.
  - **Weather/river-level widget** on the home page pulling current Ural river level if a public feed is findable, as an early-warning cue tied directly to the flood stress factor.
  - **Keyboard-free field mode**: large-tap-target version of the pipe detail page for engineers on-site on a phone/tablet, since "web app" doesn't have to mean desktop-only.

---

## 5. Extend `friEngine.ts` with a forecast function

Add this function to the existing file (do not duplicate `calculateFRI`):

```ts
// Predicts the calendar date at which FRI is projected to cross the
// 'critical' threshold (0.7), holding material/stress/depth factors constant
// and only projecting the age factor forward. Simple, explainable, and good
// enough for an MVP forecast — NOT a substitute for a calibrated survival
// model once real failure-history data exists.
export function predictNextMaintenanceDate(
  input: PipeSegmentInput,
  thresholdFri = 0.7
): Date | null {
  const M = MATERIAL_CORROSION_FACTOR[input.material];
  const currentYear = input.currentYear ?? new Date().getFullYear();
  const { S, D } = (() => {
    const r = calculateFRI({ ...input, currentYear });
    return { S: r.S, D: r.D };
  })();

  // Solve 0.25*(age/life) = threshold - 0.30M - 0.30S - 0.15D for age
  const expectedLife = EXPECTED_LIFE_YEARS[input.material];
  const remainingBudget = thresholdFri - 0.3 * M - 0.3 * S - 0.15 * D;

  if (remainingBudget <= 0) return null; // already at/above threshold from non-age factors alone
  const targetAge = expectedLife * (remainingBudget / 0.25);

  const currentAge = input.installedYear ? currentYear - input.installedYear : expectedLife * 0.6;
  const yearsRemaining = targetAge - currentAge;
  if (yearsRemaining <= 0) return new Date(); // already past threshold

  const result = new Date();
  result.setFullYear(result.getFullYear() + Math.floor(yearsRemaining));
  return result;
}
```

Wire this into the pipe detail page's Forecast panel.

---

## 6. Server actions (mutations — never let citizen/anon clients write directly except `citizen_reports` and `alert_subscriptions`)

Create these as Next.js Server Actions in `app/actions/`:

- `submitCitizenReport(formData)` — anon-safe insert into `citizen_reports`.
- `saveAddressAlert(formData)` — anon-safe upsert into `alert_subscriptions`.
- `updatePipeSegment(id, fields)` — engineer/admin only; updates `pipe_segments`, recomputes FRI via `calculateFRI`, inserts `fri_history` + `audit_log` rows.
- `createPipeSegment(fields, geom)` — engineer/admin only; same recompute-and-log pattern.
- `logMaintenanceEvent(pipeId, event)` — engineer/admin only; inserts `maintenance_events`, recomputes FRI factoring the new event, inserts `fri_history` + `audit_log`.
- `createNotice(fields)` / `updateNotice(id, fields)` — engineer/admin only.
- `updateReportStatus(id, status, notes)` — engineer/admin only, writes `citizen_reports.status`/`engineer_notes`/`assigned_to`.
- `inviteEngineer(email, role)` — admin only; creates a Supabase Auth user + `profiles` row.

Every server action that mutates engineer/admin-owned tables should end with an insert into `audit_log` capturing `actor_id`, `action`, `table_name`, `record_id`, and a `diff` of changed fields — this is what powers the Admin Panel's activity feed.

---

## 7. Admin Panel — feature spec

**Home (`/admin`)**
- Activity feed: latest `audit_log` entries, human-readable ("Engineer Aigerim updated pipe DN200-Zach-14: FRI 0.61 → 0.74"), live via Realtime.
- System health tiles: total pipe segments, count by `fri_bucket`, citizen reports today/this week, open (unresolved) reports count, active notices count.

**Users (`/admin/users`)**
- List of `profiles`: name, role, created date. Invite-new-engineer form (calls `inviteEngineer`). Role toggle (engineer ↔ admin).

**Audit (`/admin/audit`)**
- Full, filterable/searchable `audit_log` table — by actor, table, date range. This is the "troubleshoot if needed" tool from the brief.

Admins inherit full read/write access to everything engineers can do (reuse the same pipe detail/notices/reports components under `/admin/*` routes or simply allow admins into `/engineer/*` routes via the `RoleGuard` check in §2 — simplest for a 24h build: **do not duplicate engineer UI for admins**, just let admin role pass the engineer route guard, and keep `/admin/*` strictly for the three admin-only pages above).

---

## 8. Seed data to add — `db/seed-pois.js`

Write a small script (same pattern as `seed-pipes.js`) that inserts ~10-15 rows into `water_service_pois` with plausible Uralsk locations/names/hours for water delivery companies, saunas ("баня"), and water kiosks, scattered around the `MapView` center point. Mark clearly in code comments that these are placeholder entries for demo purposes, to be replaced with real business-directory data (e.g. sourced from 2GIS) before any real launch.

---

## 9. Build order (do not reorder — each step unblocks the next)

1. Run `schema.sql` then `schema_additions.sql` against Supabase.
2. Run `seed-pipes.js`, then write and run `seed-pois.js`.
3. Scaffold the three route groups and `RoleGuard` — confirm auth redirect logic works before building any feature pages.
4. Build the Citizen report flow end-to-end first (it's the simplest full vertical slice and validates the anon-write RLS policies).
5. Build Engineer home (map + priority table) — reuse `MapView.tsx` as-is with a `mode` prop.
6. Build Pipe detail page (view/edit) — wire `updatePipeSegment` server action.
7. Add the draw-a-pipe flow and `createPipeSegment`.
8. Add maintenance events + forecast chart — wire `predictNextMaintenanceDate`.
9. Build Citizen Reports triage page on the engineer side, with Realtime.
10. Build Notices CRUD + wire Citizen Alerts page to read it.
11. Build Admin activity feed, users, audit pages last — they depend on `audit_log` rows existing, which only appear once steps 6-10 are wired to write them.
12. PWA manifest + icons + service worker registration for the citizen app — do this near the end, it's cosmetic/installability polish, not core functionality.

---

## 10. Explicit non-goals for this sprint (say no to these if asked, to protect the timeline)

- No push notifications (SMS/web-push) — the Alerts page is pull-based (citizen opens app to check); mention push as a Phase 2 roadmap item on the pitch deck, don't build it.
- No real geocoding API integration — free-text address + manual map-pin placement is sufficient.
- No file storage pipeline for report photos beyond a direct Supabase Storage bucket upload — don't build image compression/moderation.
- No offline data sync for the PWA — installability only.
- No native iOS/Android build — PWA satisfies "app" for this sprint; note native wrapping (Capacitor) as a Phase 2 item.
