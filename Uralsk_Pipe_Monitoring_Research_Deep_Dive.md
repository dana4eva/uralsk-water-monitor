# Uralsk (Oral) Municipal Pipe Monitoring & Citizen Alert System
## Localized Deep-Dive Research Dossier — Foundation for MVP + Pitch Deck

**Scope:** West Kazakhstan Region, City of Uralsk (Kazakh: Oral)
**Prepared for:** Rapid-prototype ("vibe-coding") build + investor/competition pitch

---

## MODULE 1 — Uralsk Pipe & Utility Infrastructure Landscape

### 1.1 Who actually runs the pipes

Uralsk's utility landscape is split across a small number of identifiable operators — this matters because your pitch deck needs to name a real "Client Persona 0" (the first likely municipal partner/pilot buyer):

| Utility Domain | Operator | Notes |
|---|---|---|
| **Water supply & wastewater (sewerage)** | **ТОО «Батыс су арнасы»** ("Batys Su Arnasy" LLP) | The main water/sewer utility for Uralsk, successor to the state communal enterprise **ГКП «Орал су арнасы»**, renamed by decree of the West Kazakhstan regional akimat. <cite index="9-1">The company was reorganized under the name Batys Su Arnasy LLP based on a decision by the West Kazakhstan regional akimat, renaming the former state communal enterprise "Oral Su Arnasy."</cite> It <cite index="24-1">supplies water to roughly 340,000 residents of the city</cite>, drawing from <cite index="24-1">two source types: underground wells and the Ural (Zhaiyk) River</cite>. <cite index="13-1">The city uses two water sources for drinking supply — the Trekinsky underground well field and an intake from the Ural River, with river water undergoing complex technical treatment</cite>, and <cite index="13-1">the distribution network is under constant quality control, with 15-20 water samples taken daily across different parts of the city</cite>. |
| **District heating** | **АО «Жайыктеплоэнерго»** ("Zhaiyk Teploenergo" JSC) | The dominant heat-supply company, located <cite index="5-1">in the West Kazakhstan region, city of Uralsk, near the CHP (thermal power plant) district</cite>. Tariffs are set by <cite index="5-1">the Department of the Committee for Regulation of Natural Monopolies (DKREM) under the Ministry of National Economy for West Kazakhstan Region</cite> — this is the regulator your pitch should reference for any B2G tariff/compliance narrative. |
| **Stormwater / emergency grounds & flood works** | **КП «Жайық Таза Қала»** ("Zhaiyk Taza Kala" municipal enterprise) | Handles emergency earthworks, dam/levee reinforcement, and city cleanup — <cite index="25-1">during the 2024 flood, workers from the "Zhaiyk Taza Kala" communal enterprise hauled soil to the Asan quarry to build a sand-gravel reserve for future emergencies</cite>. |
| **City oversight body** | **ГУ «Отдел жилищно-коммунального хозяйства, пассажирского транспорта и автомобильных дорог г. Уральска»** | The municipal Department of Housing & Utilities, Passenger Transport and Roads — the akimat-linked office that is the natural **B2G decision-maker** for procurement and pilot approval. Registered on the Kazakhstan state procurement portal (goszakup.gov.kz). |

**Startup takeaway:** Your primary go-to-market wedge is **Batys Su Arnasy** (water/sewer — highest emergency frequency and largest population exposure) with a secondary channel through the **akimat's ЖКХ department** for city-wide dashboard rollout and citizen-facing alerts. Zhaiyk Teploenergo is a strong Year 2 target once the water/sewer product is validated, since heating-network monitoring requires different sensor classes (temperature/pressure vs. leak/turbidity).

### 1.2 Infrastructure condition & aging pipe stock

Kazakhstan does not publish a Uralsk-specific, itemized pipe-age register in open sources, but converging evidence points to a **classic post-Soviet degradation profile**, consistent with regional patterns across the wider Ural/Urals macro-region:

- **Typical materials in the ground:** steel pipe (Soviet-era trunk mains, prone to corrosion and prone to bursting along welded seams), cast iron (older sewer laterals), asbestos-cement (common in mid-20th-century Soviet water networks — brittle, prone to cracking under freeze-thaw and traffic load), and increasingly **polyethylene (HDPE/PE)** for rehabilitation and new-build segments — PE is now the de facto standard replacement material because it resists corrosion and tolerates ground movement better. This matches broader regional commentary: <cite index="20-1">polymer pipes are corrosion-resistant, lightweight, and durable</cite>, which is why they now dominate replacement programs across former-Soviet utilities.
- **Financial/operational strain is a real, documented pattern for Batys Su Arnasy specifically** — Kazakhstani press reported <cite index="10-1">Batys Su Arnasy paying salaries with delays for six months and entering a financial crisis with debts to suppliers and tax authorities</cite>, and regulators separately <cite index="10-1">ordered the company to return 325 million tenge of unjustifiedly earned income to consumers, resulting in lowered water/sewer tariffs</cite>. This is important pitch-deck ammunition: **a financially strained utility is a strong buyer for a low-cost, high-ROI leak-detection/monitoring tool** because it directly reduces non-revenue water losses and emergency-repair overtime costs — a resonant value proposition when a company is under margin pressure and regulatory scrutiny.
- **Documented accident pattern:** A widely reported 2022 incident illustrates the operational risk profile — <cite index="8-1">an accident at sewage pumping station No. 2 forced Batys Su Arnasy to shut down system pressure, cutting water to the central part of Uralsk and the Zachagansk district, while pressure dropped in Derkul</cite>, and tragically <cite index="8-1">two workers drowned in wastewater while replacing a valve at that site, flooding the work area</cite>. This is a powerful, real (if sensitive) case study for your pitch's "why this matters" slide: **legacy manual valve/asset management is a life-safety issue, not just an efficiency issue** — frame respectfully, cite generically as "a documented 2022 fatal accident during manual valve replacement," and pivot immediately to how remote sensing + digital asset logs reduce need for blind manual interventions.

### 1.3 Local climate stressors — the two defining forces

**A. Deep winter freeze.** West Kazakhstan Region sits in a sharply continental climate zone with normative design freezing depths comparable to Ural/West-Siberian norms — typically in the **1.5–2.0 m range for loam/clay soils**, calculated per regional building-climatology tables referenced by SP RK/SNiP RK norms (see Module 2). This directly dictates minimum pipe burial depth and is a mandatory input field for any "pipe record" in your data schema.

**B. Spring flood (paводок) from the Ural/Zhaiyk and tributary rivers (Derkul, Chagan).** This is the single most important and best-documented local stressor, and it should headline your Module 1 risk narrative:

- <cite index="21-1">In April 2024, the Zhaiyk (Ural) River overflowed its banks near Uralsk, spilling over an earthen levee and flooding dacha (summer-house) settlements near the city, with the river level potentially rising above 9 meters near Uralsk</cite>. <cite index="21-1">Around 820 dacha plots were potentially threatened, housing 190 families who normally reside there through winter, and residents who refused evacuation were forcibly evacuated alongside police</cite>.
- The flood was regional in scale: <cite index="22-1">the April 2024 flood affected the Ural, Tobol, Irtysh and Emba river basins, causing flooding across Orenburg, Kurgan and Tyumen regions in Russia as well as Atyrau, West Kazakhstan, Aktobe, Kostanay, North Kazakhstan, Akmola and Karaganda regions in Kazakhstan</cite> — meaning cross-border upstream reservoir releases (from Russia) are a recurring, largely unpredictable input into Uralsk's flood risk, a detail worth a slide of its own.
- Utility-specific flood response is documented: ahead of the peak, <cite index="24-1">the city's mayor called on residents of the Ural floodplain to urgently evacuate due to flood danger, while Batys Su Arnasy reported normal operations with adequate reserves of water and water-treatment reagents</cite>.
- Critically for your product's core thesis, city officials explicitly identified **buried pipe infrastructure as a near-miss failure point** during the 2024 event: <cite index="25-1">officials stated that if certain pipes had burst during the flood, the entire old part of Uralsk would have been left underwater, and crews spent several days intensively reinforcing exactly those sections to hold the water back</cite>. The same after-action review noted <cite index="25-1">the flood revealed weak points the city must address — where to build new levees and where to reinforce existing riverbank defenses</cite>, and that <cite index="25-1">temporary dams built during the emergency would be dismantled while permanent levees would be built where necessary</cite>.
- The city has even produced a **public visual flood record**: <cite index="27-1">an interactive virtual map/VR experience of Uralsk's flooded areas from April–June 2024</cite> exists at gid360.kz — a candidate data source or visual reference for your pitch deck's flood-risk map layer.

**Pitch-deck implication:** "Flood-adjacent pipe segments" (near the Ural, Derkul, Chagan floodplains and near the historic Old Town) should be a **first-class risk category** in your Failure Risk Index (Module 4), not an afterthought — this is empirically the city's most acute, recent, and recurring infrastructure threat, with real near-catastrophic pipe failure risk already documented in 2024.

### 1.4 Current municipal workflow (reconstructed from available evidence)

No public Uralsk-specific SOP document was found, but the operational pattern is consistent and typical of similarly resourced post-Soviet municipal utilities:

1. **Reactive detection** — leaks/bursts are primarily discovered via visible surface effects (pooling, pressure drop complaints, sinkholes) or citizen phone reports, not embedded sensors.
2. **Manual dispatch** — Batys Su Arnasy field brigades are dispatched to isolate the affected zone by manually closing valves, often shutting down pressure to an entire district while repairs proceed (as seen in the 2022 incident above), rather than isolating a narrow segment.
3. **Cross-agency emergency coordination** — during large events (flood, major main break) the akimat's ЖКХ department, the water utility, "Zhaiyk Taza Kala" (earthworks/materials), and the Emergency Situations Ministry (МЧС) coordinate jointly, as seen in the 2024 flood response involving <cite index="25-1">the akimat, the housing-utilities department, and the water utility working almost without days off</cite>.
4. **Regulatory/tariff feedback loop** — DKREM (natural monopoly regulator) reviews tariffs and can penalize/claw back revenue, which creates a strong incentive for the utility to demonstrate loss-reduction and proactive maintenance investment (a useful hook for pitching a "compliance and efficiency" narrative to utility management).
5. **No evidence of a public real-time GIS-based leak dashboard** — this is your market gap.

---

## MODULE 2 — Regulatory Framework & Engineering Standards

### 2.1 The applicable normative stack (Kazakhstan construction/utility code hierarchy)

Kazakhstan's construction-and-utilities regulatory system inherited the Soviet SNiP structure and has progressively localized it into Kazakhstan-specific codes (СНиП РК → СН РК / СП РК). For a pipe monitoring product, the core documents an engineer would cite are:

| Code | Title (RU) | Relevance |
|---|---|---|
| **СНиП РК 4.01-02-2009** | «Водоснабжение. Наружные сети и сооружения» (Water Supply. External Networks and Structures) | <cite index="30-1">This national normative was developed to implement the requirements of the Water Code of the Republic of Kazakhstan and related laws on architectural/urban-planning/construction activity and fire safety, governing the design of new and reconstruction of existing water-supply systems for Kazakhstan's urban and rural settlements</cite>. This is the **primary code your "compliance parameters" data schema should map to.** It explicitly requires source-condition assessments covering <cite index="33-1">freezing/drying risk of the source, snow avalanches, ice-jam phenomena, seasonal water temperature, spring flood behavior, and groundwater recharge conditions</cite> — i.e., flood and freeze risk are *baked into* the primary water-supply design code, reinforcing Module 1's flood/freeze emphasis. |
| **СН РК 4.01-03-2011 / СН РК 4.01-03-2013** | «Наружные сети и сооружения водоснабжения и водоотведения» (External Water Supply & Sewerage Networks and Structures) | Combined water-supply + sewerage external-network code; governs <cite index="32-1">construction of new, expansion, and reconstruction of existing external water supply and sewerage networks and structures for Kazakhstan's urban and rural settlements, and industrial/agricultural facilities</cite>. |
| **СН РК 4.01-02-2011** | «Внутренний водопровод и канализация» (Internal Water Supply and Sewerage) | Building-level plumbing code; e.g. <cite index="34-1">ring (looped) internal networks must be connected to the external ring network via at least two independent connection points, and fire-reserve water tanks require dedicated safeguards to prevent the reserve being drawn down for non-fire uses</cite>, plus <cite index="34-1">material rules requiring water/hydropneumatic tanks to be built of metal with external and internal anti-corrosion protection, using materials approved by the RK health authority for potable-water contact</cite>. |
| **СН РК 4.01-05-2002** | Instruction for design/installation of water & sewer networks from **plastic (polymer) pipe** | Directly relevant given the regional shift toward PE pipe — your "material type" field should map cleanly to this code's plastic-pipe categories. |
| **СН РК 4.01-22-2004** | Instruction for underground and above-ground pipeline laying | Governs burial depth / laying method — maps to your "installation depth" and "installation method" schema fields. |
| **СНиП РК 4.02-42-2006** | Heating, Ventilation & Air Conditioning | Relevant analog code for the district-heating (Zhaiyk Teploenergo) product line in a future phase. |
| **СНиП РК 5.01-01-2002** | «Основания зданий и сооружений» (Foundations of Buildings and Structures) | Cross-referenced for soil-bearing/frost-heave interaction near pipe trenches. |
| **Water Code of the Republic of Kazakhstan** | Framework law | The overarching legal basis all the above SNiP RK/SP RK water codes implement; frame this as the top of your compliance pyramid in the pitch deck. |
| **GOST equivalents** (still widely referenced in practice across the CIS/EAEU, e.g. GOST 3262 for steel water/gas pipe, GOST 18599 for PE pressure pipe, GOST 9.602 for corrosion protection of underground steel structures) | Material and corrosion-protection specs | Kazakhstan largely accepts EAEU-harmonized GOST specs for pipe material/manufacturing tolerances alongside its own SN RK/SP RK design codes — useful for your "material spec" and "corrosion protection class" fields, but always caveat in the pitch that a licensed local engineer must confirm current applicability, since GOST-to-SP RK harmonization updates periodically. |

### 2.2 Compliance parameters an MVP should log per pipe segment

Design your Supabase schema's `pipe_segment` table around fields an actual RK water engineer is required to track under the codes above:

- **Burial depth vs. local frost line** — must exceed the regional normative freezing depth (≈1.5–2.0 m class for West Kazakhstan loam soils) plus a safety margin; flag any segment logged shallower as non-compliant.
- **Nominal operating pressure & allowable pressure range** — typically city distribution mains run in the 0.2–0.6 MPa (2–6 atm) working-pressure band under SN RK external-network rules, with fire-flow surge tolerances layered on top; log design pressure vs. last-measured pressure.
- **Pipe material & corrosion class** — steel (with anti-corrosion coating class per GOST 9.602-style rules), cast iron, asbestos-cement (legacy, flag for prioritized replacement), or PE/HDPE (per SN RK 4.01-05-2002).
- **Diameter (DN) and wall thickness** — drives both hydraulic capacity and structural load tolerance under road traffic.
- **Age / installation year** — the single best cheap proxy for cumulative degradation in a data-poor environment.
- **Distance to nearest flood-hazard zone (Ural/Derkul/Chagan floodplain boundary)** — derive from the 2024 flood-extent map as a first-pass hazard layer (see Module 3).
- **Last inspection / repair date and inspection method** — even a simple "visual," "pressure test," or "unknown" tag adds major analytical value.
- **Overhead load context** — is the segment beneath a road, under construction/heavy-vehicle traffic, or under a pedestrian zone? (SN RK 4.01-22-2004 governs laying method relative to load class.)

---

## MODULE 3 — Geospatial Data & Mapping Feasibility

### 3.1 Realistic public/semi-public data sources for Uralsk

Detailed underground utility CAD/GIS layers are, as expected, **not publicly available** (they are held internally by Batys Su Arnasy / Zhaiyk Teploenergo and are considered sensitive infrastructure data in most post-Soviet jurisdictions). However, several usable data sources exist for an MVP:

1. **West Kazakhstan Regional Geoportal — `map.e-batys.kz`.** <cite index="43-1">This is a geoinformation platform for collecting, storing, visualizing, analyzing, and processing large volumes of geodata and geoinformation</cite>, structured around the region's administrative units — Uralsk city administration (Уральск Г.А.), and rural district administrations such as Derkul, Zhelaevsky, Zachagansk, and Chapaevsky. This is your **best candidate for an official basemap/administrative-boundary layer** and potentially for future formal data-sharing partnership conversations (a good "Phase 2 partnership" slide).
2. **Kazakhstan national Open Data portal — `data.egov.kz`.** <cite index="35-1">The portal contains over 3,000 datasets published by central government bodies and by local executive bodies (akimats of the regions and of Astana/Almaty)</cite>, in <cite index="38-1">XML, Excel, and JSON formats</cite>, with example service layers such as a street-registry dataset. Realistically for Uralsk this will yield administrative/address-level data (streets, buildings, possibly a street-registry dataset per the `data.egov.kz/services/street` example) rather than utility-pipe layers — still valuable as a **geocoding backbone** for citizen-reported issues.
3. **OpenStreetMap (OSM).** Uralsk has reasonable OSM basemap coverage (roads, buildings, water bodies, some POIs) as with most regional Kazakhstani cities — free, no API key required for tile rendering, and it is the correct base layer choice for a 24–48 hour build given zero licensing friction.
4. **2GIS.** <cite index="40-1">2GIS provides a detailed map of Uralsk down to building-level detail, with address search, phone numbers/reviews/photos/hours for businesses, plus route search by car and city transit</cite>. 2GIS is extremely strong in Kazakhstan/CIS cities for POI density and address accuracy — useful for a citizen-facing "report near this landmark" UX layer, though its API terms are commercial/limited; treat as a "nice-to-have" integration, not a dependency.
5. **The 2024 flood visualization — `gid360.kz/viewer/pavodok24`.** <cite index="27-1">A virtual/VR map of Uralsk's flooded areas for April–June 2024</cite> — even if you cannot programmatically ingest this, it is a strong **visual reference** for manually digitizing an approximate flood-hazard polygon layer for your risk model (Module 4's flood-stress variable `S`).
6. **Satellite imagery.** Sentinel-2 (ESA, free, ~10 m resolution) and Sentinel-1 SAR (useful for flood-extent detection through cloud cover) via the Copernicus Open Access Hub / Google Earth Engine are the realistic free options for building your own flood-extent overlay for Uralsk's river floodplain, since SAR is specifically good at detecting standing water even during the cloudy conditions typical of April flood season.

### 3.2 Practical mapping strategy for the MVP (24–48 hr build)

Given restricted underground CAD access, the pragmatic strategy is a **synthetic-but-realistic pipe network**, not a fully authoritative one:

1. **Base layer:** OSM tiles via Leaflet.js (`L.tileLayer` with the standard OSM tile server, or a free-tier provider like CARTO/Stadia Maps for a cleaner cartographic style suited to a pitch demo).
2. **Road-network-derived pipe proxy:** Since water/sewer trunk mains in most post-Soviet cities run parallel to major road rights-of-way, use OSM's road-centerline data (via the Overpass API) as a **plausible proxy skeleton** for a synthetic pipe network — clearly labeled in your demo as "illustrative network, pending utility data-sharing agreement," which is honest and also a natural pitch line ("here is what this looks like once Batys Su Arnasy grants us their as-built layer").
3. **Flood hazard overlay:** Manually digitize a GeoJSON polygon approximating the April 2024 flood extent (from news maps/gid360.kz reference imagery) and store it as a static layer — instantly gives your FRI model a real, defensible spatial input (see Module 4).
4. **Data layer stored in Supabase/PostGIS:** Even without PostGIS extensions enabled, simple `latitude/longitude` pairs plus a `GeoJSON LineString` text column stored as JSON in Postgres is sufficient for a 48-hour build; Leaflet can render straight from that JSON without needing true PostGIS spatial queries.
5. **Citizen pin-drop reporting:** Leaflet's click-to-place-marker pattern lets citizens report a suspected leak by tapping a map location — this is both technically trivial and a strong live-demo moment for judges.

---

## MODULE 4 — Predictive Maintenance Mathematics & Formulas

### 4.1 Design philosophy for a defensible-but-buildable scoring model

Judges and utility engineers will not expect (or trust) a black-box ML model built in 48 hours. What they *will* respect is a **transparent, weighted linear risk index** — the same family of model real utilities use for early-stage asset-management prioritization before graduating to full survival-analysis/ML models. Build exactly this, and be explicit that it is a first-pass heuristic designed to be replaced by a calibrated model once real failure-history data is available.

### 4.2 Variable definitions

Let each pipe segment $i$ have a normalized (0–1 scaled) score for each factor:

- $A_i$ — **Age factor**: normalized pipe age relative to expected service life.
- $M_i$ — **Material/corrosion factor**: risk weight assigned by material class.
- $S_i$ — **Stress-event factor**: cumulative exposure to floods, freeze-thaw cycles, or heavy overhead construction load.
- $D_i$ — **Diameter/depth load factor**: structural vulnerability from pipe geometry and burial depth relative to code minimum.
- $P_i$ — *(optional extension)* **Pressure-anomaly factor**: deviation of recent sensor/SCADA-style pressure readings from design baseline, if available.

### 4.3 Age factor

$$
A_i = \min\left(1,\ \frac{\text{Age}_i}{\text{ExpectedLife}_{m}}\right)
$$

where $\text{Age}_i$ is years since installation (or a conservative estimate) and $\text{ExpectedLife}_m$ is the typical service life for material class $m$ (e.g., ≈ 100 yrs cast iron, ≈ 50 yrs steel without cathodic protection, ≈ 40–50 yrs asbestos-cement, ≈ 50–100 yrs PE/HDPE). The $\min(1, \cdot)$ caps the factor at 1.0 so an ancient pipe doesn't distort the linear model.

### 4.4 Material/corrosion factor

Assign a lookup weight $c_m \in [0,1]$ per material class, e.g.:

| Material | $c_m$ |
|---|---|
| Asbestos-cement (legacy, brittle) | 0.95 |
| Unprotected steel | 0.85 |
| Cast iron | 0.65 |
| Coated/cathodically protected steel | 0.45 |
| PVC | 0.30 |
| PE/HDPE | 0.15 |

$$
M_i = c_{m(i)}
$$

### 4.5 Stress-event factor (flood + freeze-thaw + overhead load)

$$
S_i = w_f \cdot F_i + w_t \cdot T_i + w_o \cdot O_i
$$

where:
- $F_i \in [0,1]$ — flood exposure, e.g. $F_i = 1$ if the segment falls inside the digitized 2024 flood-extent polygon (Module 3.2), scaled down with distance-to-floodplain-boundary otherwise.
- $T_i \in [0,1]$ — freeze-thaw exposure, derived from (burial depth − regional frost-line depth); a segment buried *shallower* than the code-minimum frost line scores near 1.0.
- $O_i \in [0,1]$ — overhead load exposure (beneath a road under heavy traffic or active construction = higher score).
- $w_f + w_t + w_o = 1$ (suggested starting weights: $w_f = 0.5$, $w_t = 0.3$, $w_o = 0.2$, reflecting Uralsk's flood-dominant risk profile documented in Module 1).

### 4.6 Diameter/depth load factor

$$
D_i = \alpha \cdot \left(1 - \frac{DN_i}{DN_{max}}\right) + \beta \cdot \max\left(0,\ \frac{\text{FrostDepth}_{region} - \text{BurialDepth}_i}{\text{FrostDepth}_{region}}\right)
$$

with $\alpha + \beta = 1$ (suggested $\alpha = 0.4$, $\beta = 0.6$ — under-burial relative to the frost line is the more acute structural risk than diameter alone). Smaller-diameter distribution pipes ($DN_i$ small relative to the network's largest trunk main $DN_{max}$) tend to fail more often per unit length than large trunk mains, hence the inverse relationship on the first term.

### 4.7 The composite Failure Risk Index (FRI)

$$
FRI_i = w_A \cdot A_i + w_M \cdot M_i + w_S \cdot S_i + w_D \cdot D_i
$$

subject to $w_A + w_M + w_S + w_D = 1$. Recommended MVP starting weights (tunable via a slider in the Admin dashboard — a great live-demo feature):

$$
FRI_i = 0.25A_i + 0.30M_i + 0.30S_i + 0.15D_i
$$

Producing $FRI_i \in [0,1]$, bucketed for the UI as:

- $FRI_i \geq 0.7$ → **Critical (red)** — prioritize inspection this quarter
- $0.4 \leq FRI_i < 0.7$ → **Elevated (amber)** — schedule inspection this year
- $FRI_i < 0.4$ → **Stable (green)** — routine monitoring

### 4.8 Optional Bayesian-style update for citizen reports

To let real-time citizen leak reports dynamically boost a segment's priority without discarding the structural baseline score, apply a simple exponential bump per confirmed nearby report within a decay window:

$$
FRI_i^{updated} = FRI_i + \left(1-FRI_i\right)\cdot\left(1 - e^{-\lambda \cdot n_i}\right)
$$

where $n_i$ is the count of citizen reports within a defined radius of segment $i$ in the last $T$ days, and $\lambda$ is a tunable sensitivity constant (e.g., $\lambda = 0.4$). This keeps $FRI_i^{updated}$ bounded in $[0,1]$ while letting even one or two live reports meaningfully move a segment up the priority queue — a compelling live demo: type in a synthetic citizen report near a mapped pipe and watch its color flip from amber to red in real time.

---

## MODULE 5 — Startup Product Optimization & Action Roadmap

### 5.1 Critique of the proposed 3-tier architecture

Your proposed **Citizen PWA / Engineer GIS Dashboard / Admin Control Panel** structure is directionally correct but, built literally as three separate applications, is too heavy for a 24–48 hour sprint. Recommended adjustments:

- **Collapse to one Next.js codebase, three route groups, one shared component library.** Do not spin up three separate repos/deployments — use Next.js App Router route groups (`(citizen)`, `(engineer)`, `(admin)`) sharing the same Supabase client, the same Leaflet map component (parameterized by a `role` prop that toggles which layers/controls render), and the same design system. This alone probably saves 6–10 hours versus three separate builds.
- **Merge "Engineer Dashboard" and "Admin Control Panel" into a single role-gated view for the MVP.** In a real deployment these are distinct personas (field engineer vs. utility management), but for a 48-hour demo, a single internal dashboard with a `role` column (`engineer` | `admin`) controlling which action buttons are visible (e.g., only `admin` can edit FRI weight sliders) demonstrates the same governance story without doubling your UI surface area.
- **Citizen PWA: cut to the essential loop only.** Map view (Leaflet) → tap-to-pin a report → 3-field form (photo optional, category, description) → confirmation + live status. Skip auth for the pitch demo (anonymous reports with a device-generated session ID); real auth is a "Phase 2" slide bullet, not a build-week task.
- **Real-time sync via Supabase Realtime, not polling.** Subscribing the Engineer/Admin map view to Supabase's Postgres change-stream on the `citizen_reports` table means a report submitted on a judge's phone appears live on the laptop-projected dashboard within ~1 second — this is the single highest-impact "wow" moment for a live demo and costs almost nothing to implement (one `supabase.channel()` subscription).
- **Don't build a notification/SMS system for real.** Fake it with an in-app "Alert sent to 1,240 residents in Zone 4" toast tied to a static count — judges care about the *concept* being demonstrably wired end-to-end, not a production SMS gateway (which would burn your entire budget of hours on Twilio/SMS-provider integration for zero demo value).

### 5.2 Optimized tech stack (free-tier, student-friendly)

| Layer | Tool | Why |
|---|---|---|
| Frontend framework | **Next.js** (App Router) | Single codebase for all 3 personas; Vercel-native deploy in minutes. |
| Map rendering | **Leaflet.js** + OSM tiles (or CARTO free tier for nicer basemap styling) | Zero license cost, no API key friction, works offline-cached for demo-day WiFi risk mitigation. |
| Backend/DB | **Supabase (Postgres)** | Free tier covers auth, Realtime subscriptions, and row-level security — perfect for the report-submission-to-dashboard live-update demo. |
| Geodata storage | Plain `jsonb` GeoJSON columns in Supabase Postgres (skip enabling PostGIS unless a team member already knows it) | Avoids burning hours learning PostGIS spatial SQL under time pressure; Leaflet consumes GeoJSON directly. |
| Hosting | **Vercel** (frontend) + Supabase-hosted DB | Both have generous free/student tiers; Vercel preview URLs are ideal for judges testing live on their own phones. |
| Auth (optional, Phase 2) | Supabase Auth (magic link) | Only wire this in if time remains after the core loop is demo-ready. |
| Charts (FRI trend, admin panel) | Recharts | Already available in this environment's React sandbox and integrates cleanly with Tailwind styling. |

### 5.3 Strict 24–48 hour execution schedule

**Hour 0–4 — Setup & data skeleton**
- Scaffold Next.js + Supabase project; define `pipe_segment`, `citizen_reports`, `frost_flood_zones` tables.
- Seed `pipe_segment` with ~150–300 synthetic-but-geographically-plausible segments along Uralsk's OSM road skeleton (script this with the Overpass API + a simple Node script — don't hand-place points).
- Digitize the 2024 flood-extent polygon as a static GeoJSON asset (Module 3.2).

**Hour 4–10 — Core map + FRI engine**
- Build the shared `MapView` Leaflet component with role-based layer toggles.
- Implement the FRI formula (Module 4.7) as a pure function, run once at seed time and expose as a Supabase view/materialized column for fast querying.
- Color-code segments red/amber/green on the map by FRI bucket.

**Hour 10–18 — Citizen reporting loop**
- Build the Citizen PWA route: map + tap-to-pin + 3-field form → Supabase insert.
- Wire Supabase Realtime subscription into the Engineer/Admin map so new reports appear live.
- Implement the citizen-report Bayesian bump (Module 4.8) as a Postgres function or edge function triggered on insert.

**Hour 18–26 — Admin/Engineer dashboard polish**
- FRI weight-tuning sliders (admin-only) that live-recompute and re-render segment colors.
- Simple report queue/list view sortable by FRI and recency.
- The "Alert sent to N residents" toast (Section 5.1) tied to a mock geofence count.

**Hour 26–34 — Sleep, then integration hardening**
- Fix cross-device/mobile Leaflet touch issues (test on an actual phone, not just desktop browser).
- Add loading states/empty states so the demo never shows a blank white screen.

**Hour 34–42 — Pitch deck assembly**
- Slide 1: The 2022 fatal manual-valve accident + 2024 near-catastrophic flood-adjacent pipe near-failure — the human stakes.
- Slide 2: Batys Su Arnasy's documented financial strain + regulatory clawback (Module 1.2) — the buyer's incentive to adopt a loss-reduction tool.
- Slide 3: Live demo (citizen report → real-time dashboard update).
- Slide 4: FRI formula, shown cleanly in LaTeX, with the flood-zone weighting explicitly tied to the digitized 2024 flood polygon — ties the math directly back to Uralsk-specific evidence, which is your strongest differentiator against generic smart-city pitches.
- Slide 5: Roadmap — Phase 2 formal data-sharing MOU with Batys Su Arnasy / the WKO regional geoportal (`map.e-batys.kz`), Phase 3 expansion to Zhaiyk Teploenergo's heating network.

**Hour 42–48 — Buffer & rehearsal**
- Reserve this block entirely for rehearsal and bug triage; do not schedule new features here.

---

## Summary: Key Uralsk-Specific Facts to Anchor Your Pitch

1. **Named real operators:** Batys Su Arnasy (water/sewer, ~340,000 residents served), Zhaiyk Teploenergo (heating), Zhaiyk Taza Kala (emergency earthworks), and the city's ЖКХ akimat department — use real names, not generic placeholders.
2. **A documented fatal 2022 incident** tied directly to manual, low-visibility valve operations.
3. **A documented near-catastrophic 2024 flood event** in which officials explicitly credited emergency reinforcement of specific pipe sections with preventing the flooding of Uralsk's historic Old Town — this is your single strongest "why now" narrative beat.
4. **Documented utility financial distress and a regulatory tariff clawback** — turns your pitch from "nice to have" into "reduces our audited losses."
5. **A real regional geoportal (`map.e-batys.kz`)** exists and is a credible Phase 2 partnership target, alongside the national `data.egov.kz` open-data portal.
6. **A real applicable regulatory stack** (Water Code of RK → SNiP RK 4.01-02-2009 → SN RK 4.01-03 / 4.01-02-2011 / 4.01-05-2002 / 4.01-22-2004) that your data schema visibly maps to — signals engineering credibility to judges and utility stakeholders alike.

---

*Research compiled from public web sources (Kazakhstani news outlets, akimat/regulatory citations, and Kazakhstani legal/construction-code repositories) as of August 2026. Pipe-age/material inventories are not publicly itemized for Uralsk; Module 1.2 and Module 4 present a defensible synthetic model designed to be replaced with real Batys Su Arnasy asset data upon a formal data-sharing agreement.*
