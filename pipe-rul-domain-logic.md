# Underground Pipeline Condition & RUL Forecasting Engine
## Domain Logic Reference — Civil/Infrastructure Engineering + Software Architecture

---

## SECTION 1: Variables & Input Parameters

Variables are grouped into five categories. **Impact Weight** reflects influence on structural/corrosion degradation rate in a composite scoring model (calibrate weights during model training against real inspection data — these are industry-informed starting points).

### 1.1 Physical / Material Properties

| Variable | Unit | Why It Matters | Typical Range | Weight |
|---|---|---|---|---|
| Material type | enum (Cast Iron, Ductile Iron, Steel, PVC, HDPE, AC — Asbestos Cement, RCP — Reinforced Concrete) | Determines corrosion susceptibility, ductility, and failure mode (brittle fracture vs. ductile deformation vs. graphitization) | — | High |
| Nominal wall thickness (t) | mm (in) | Baseline for remaining-wall-thickness loss calculations; thinner walls fail sooner under equal corrosion rate | 3–25 mm | High |
| Nominal diameter (D) | mm (in) | Affects hoop stress (σ = PD/2t), deflection sensitivity, and stiffness | 100–1800 mm | High |
| Pipe stiffness (PS) or SDR (Standard Dimension Ratio) | kPa (flexible pipes) / dimensionless | Governs deflection resistance for flexible pipe (PVC/HDPE) under earth + live load | PS: 46–320 kPa; SDR: 11–35 | High |
| Modulus of elasticity (E) | MPa/GPa | Used directly in Iowa/Spangler deflection equation | Steel ~200 GPa, DI ~165 GPa, PVC ~3 GPa, HDPE ~0.8–1.1 GPa | Medium |
| Manufacturing era / standard | year / standard code (e.g., pre-1970 CI, AWWA C151 DI) | Older cast iron (pre-1920s "pit cast") has known graphitization and pitting proneness; class ratings differ by era | 1900–present | Medium |
| Joint type | enum (bell & spigot, mechanical, welded, fused, push-fit) | Governs leakage failure mode independent of wall degradation | — | Medium |
| Lining/coating type & condition | enum (cement mortar, epoxy, none) + % intact | Coating breach is the dominant trigger for localized pitting corrosion | 0–100% intact | High |
| Existing wall loss / pit depth (from last inspection) | mm | Direct measured input anchors the degradation curve to reality (Bayesian update vs. pure model) | 0 – t_nominal | High |

### 1.2 Environmental / Geotechnical

| Variable | Unit | Why It Matters | Typical Range | Weight |
|---|---|---|---|---|
| Soil resistivity (ρ) | Ω·cm | Primary driver of galvanic/electrochemical corrosion rate — low resistivity = high corrosion current (inverse relationship, Rossum model) | 500 – 20,000 Ω·cm | High |
| Soil pH | dimensionless (0–14) | Acidic soils (<5.5) accelerate metal dissolution; also affects concrete/AC pipe leaching | 4.0 – 9.0 | High |
| Redox potential (Eh) | mV | Values below +100 mV indicate anaerobic conditions favorable to Microbiologically Influenced Corrosion (MIC), especially sulfate-reducing bacteria | -200 to +400 mV | Medium |
| Soil moisture / drainage class | % saturation or enum (well-drained, poor, saturated) | Moisture is the electrolyte for corrosion cells; also drives differential settlement and frost heave | 10–100% | High |
| Chloride concentration | ppm | Chloride ions penetrate passive oxide layers, accelerating pitting corrosion (autocatalytic pit growth) | 0 – 5,000 ppm | Medium |
| Sulfate concentration | ppm | Sulfate attack on concrete/mortar linings; also substrate for SRB (MIC) | 0 – 10,000 ppm | Medium |
| Soil type (AASHTO/USCS classification) | enum (clay, silt, sand, gravel, cinder/fill) | Cinder/ash fill is historically highly corrosive to ferrous pipe; also determines soil modulus E' for deflection | — | High |
| Groundwater table depth | m below grade | Determines saturation persistence and buoyancy/flotation risk for lightweight pipe | 0.5 – 10 m | Medium |
| Depth of cover (H) | m (ft) | Governs both live-load attenuation (deeper = less traffic stress) and dead-load (soil prism) magnitude — a dual-direction variable | 0.6 – 6 m | High |
| Frost depth / freeze-thaw cycles per year | m / count | Freeze-thaw cycling induces fatigue micro-cracking, especially in rigid/brittle pipe (CI, AC, RCP) | 0 – 60 cycles/yr | Medium |
| Seismic zone / ground movement potential | PGA (g) or zone class | Differential ground movement is a primary trigger for joint failure and brittle fracture | 0.05g – 0.6g | Low–Medium |
| Bedding angle / installation quality | degrees (0–180°) | Determines bedding constant K in Iowa formula — poor bedding concentrates stress and accelerates deflection | 30° – 180° | Medium |

### 1.3 Traffic / Operational (Live Load)

| Variable | Unit | Why It Matters | Typical Range | Weight |
|---|---|---|---|---|
| Surface type above pipe | enum (highway, arterial, residential, rail, unpaved, no traffic) | Determines live load magnitude and load model (AASHTO HS-20/HL-93 vs. Cooper E-80 for rail) | — | High |
| Average Daily Traffic (ADT) | vehicles/day | Cumulative fatigue loading cycles; higher ADT compounds fatigue-driven deflection creep | 100 – 100,000+ | Medium |
| Percentage heavy vehicles (trucks) | % of ADT | Heavy axle loads dominate stress transfer to buried pipe far more than passenger vehicles | 2–35% | High |
| Design/legal axle load | kN (kip) | Direct input to Boussinesq/AASHTO live load stress equations | 80 – 220 kN (HS-20 = 71.2 kN per axle group historically; modern HL-93 higher) | High |
| Vehicle speed / dynamic load allowance (impact factor, I_m) | % | Dynamic amplification of static load; higher near-surface, decreases with depth | 10–40% (decreasing with H) | Medium |
| Vibration frequency / cyclic loading count | Hz / cycles-year | Drives fatigue crack propagation in brittle materials (Paris' Law application) | — | Low–Medium |
| Surface pavement condition | enum/PCI 0-100 | Poor pavement increases dynamic impact transmitted to subsurface | — | Low |

### 1.4 Flow / Internal Operational

| Variable | Unit | Why It Matters | Typical Range | Weight |
|---|---|---|---|---|
| Internal operating pressure (P) | kPa/psi (bar) | Directly drives hoop stress σ = PD/2t; combined with wall loss this is the core burst-risk calc | 200 – 1,600 kPa (water); higher for gas | High |
| Surge/transient pressure (water hammer) | kPa (multiplier over static) | Transient spikes can exceed yield especially where wall has thinned from corrosion | 1.2×–3× static | Medium |
| Flow velocity | m/s | High velocity + entrained solids causes internal erosion/erosion-corrosion | 0.3 – 3 m/s | Low–Medium |
| Internal water/gas chemistry (pH, dissolved O2, chlorine residual, TDS) | pH; mg/L | Internal corrosion (tuberculation, MIC) mirrors external mechanisms but from the bore side | pH 6.5–8.5 | Medium |
| Number of pressure cycles / day | count | Fatigue loading on internal wall, especially at pre-existing pits (stress concentrators) | 2 – 50 | Low–Medium |
| Temperature (operating fluid / ambient) | °C | Affects reaction kinetics (Arrhenius — corrosion rate roughly doubles per 10°C rise) and material embrittlement (PVC/HDPE at low temp) | -5 – 60°C | Low–Medium |

### 1.5 Age / Historical / Inspection

| Variable | Unit | Why It Matters | Typical Range | Weight |
|---|---|---|---|---|
| Installation year / current age | years | Base variable for all time-dependent power-law degradation models | 0 – 120 yrs | High |
| Number of prior failures on this segment | count | Strongest single empirical predictor in most utility break-prediction models (recurrence risk compounds) | 0 – 10+ | High |
| Last inspection date & method (CCTV, ILI/PIG, ultrasonic, visual) | date/enum | Determines confidence interval on current condition estimate | — | Medium |
| Cathodic protection (CP) status | enum (none, galvanic, impressed current) + potential reading (mV) | Active CP can reduce corrosion rate by >90% if properly maintained (potential more negative than -850 mV CSE = protected) | -1200 to -500 mV | High |
| Repair history (patches, liner insertions) | count/date | Prior repairs indicate localized weak points and reduce reliability of "uniform" degradation assumption | — | Medium |

---

## SECTION 2: Scientific & Empirical Degradation Models

### 2.1 External Structural Stress — Traffic & Earth Load

#### 2.1.1 Boussinesq Point Load Stress Distribution
For a point load P at the surface, the vertical stress increase at depth z and horizontal offset r is:

```
Δσ_z = (3P / 2πz²) × [1 / (1 + (r/z)²)]^(5/2)
```

For a distributed wheel load approximated as a circular area, this is integrated (Newmark's method) or simplified via the **AASHTO/Boussinesq combined approach**:

```
Δσ_z = (C_s × P) / z²
```
where `C_s` is an influence coefficient from Boussinesq charts based on r/z and load geometry.

#### 2.1.2 AASHTO Highway Live Load on Buried Pipe (simplified design form)
```
W_L = (P_axle × I_m × F_p) / (L_w × L_l × 1000)
```
- `W_L` = live load pressure at pipe crown (kPa)
- `P_axle` = design axle load (kN)
- `I_m` = impact/dynamic load allowance factor, decreasing with depth:
  `I_m = 0.33 × (1 - 0.125H)` for H in meters (approaches 0 by H ≈ 2.4 m per common design tables — many agencies zero it out beyond 2.4–3 m)
- `L_w`, `L_l` = load distribution width/length through fill, typically at a 1V:1.75H (AASHTO LRFD) or 1V:2H (older) distribution slope:
  `L_w = tire width + 1.75H` (units consistent with H)
- `F_p` = multiple presence / lane factor

#### 2.1.3 Total Design Load
```
W_total = W_dead (soil prism) + W_L (live load)
W_dead = γ_soil × H     (kN/m² — unit soil weight × depth of cover)
```
Typical `γ_soil` = 18–22 kN/m³.

#### 2.1.4 Modified Iowa (Spangler) Formula — Flexible Pipe Deflection
This is the industry-standard equation (AWWA M45, ASTM D2412 basis) for horizontal ring deflection of flexible pipe (PVC, HDPE, corrugated steel):

```
ΔX = (D_L × K × W_c × r³) / (E×I + 0.061×E'×r³)
```
- `ΔX` = horizontal deflection (mm or in)
- `D_L` = deflection lag factor (time-dependent soil consolidation), typically **1.0–1.5** (use 1.5 for conservative long-term design)
- `K` = bedding constant, **0.083–0.110** (0.083 for 90° bedding arc down to ~0.110 for poor/point bedding)
- `W_c` = total load per unit pipe length = (W_dead + W_L) × D (converted to force/length)
- `r` = mean pipe radius
- `E` = pipe material modulus of elasticity
- `I` = wall moment of inertia per unit length = `t³ / 12` (for solid wall)
- `E'` = modulus of soil reaction (passive resistance of embedment) — depends on soil type & compaction, ranges roughly **700 kPa (poor, uncompacted fill) to 20,000 kPa (well-compacted crushed stone)**

**Deflection ratio** (design check): `ΔX / D ≤ 5%` (typical allowable limit; PVC often held to lower for long-term stress crack resistance).

#### 2.1.5 Rigid Pipe — Marston-Spangler Load Theory (for RCP, CI, AC, clay)
```
W_d = C_d × γ_soil × B_d²
```
- `C_d` = load coefficient (function of trench geometry, backfill soil type, and H/B_d ratio — read from Marston design charts or computed via:
  `C_d = (1 - e^(-2K'μ'H/Bd)) / (2K'μ')`
  where K'μ' is the soil friction coefficient product (~0.11–0.16 typical)
- `B_d` = trench width at pipe crown

Rigid pipe failure is governed by **ring bending stress and three-edge-bearing strength (D-load)** rather than deflection:
```
Safety Factor = (D-load capacity × Bf) / (W_d + W_L)
```
where `Bf` = bedding factor (0.83–4.4 depending on Class A–D bedding).

#### 2.1.6 Hoop Stress from Internal Pressure (Barlow's Formula)
```
σ_hoop = (P × D) / (2 × t)
```
Combined with reduced `t` from corrosion, this is the **direct burst-risk stress calculation** — compare against yield strength with a safety factor (commonly 2.0–4.0 depending on code).

---

### 2.2 Corrosion Rate Models

#### 2.2.1 Faraday's Law of Corrosion (fundamental electrochemical basis)
```
CR (mm/yr) = (K × i_corr × EW) / ρ_metal
```
- `K` = 3272 (constant for mm/yr with i_corr in µA/cm²)
- `i_corr` = corrosion current density (µA/cm²) — derived from polarization resistance or estimated from soil resistivity
- `EW` = equivalent weight of metal (g/eq) — for steel ≈ 27.9
- `ρ_metal` = density (g/cm³) — steel ≈ 7.86

A common simplified proxy relating current density to soil resistivity:
```
i_corr ≈ K_soil / ρ_soil     (empirically fitted constant K_soil per soil class)
```

#### 2.2.2 Rossum Model (AWWA soil corrosivity scoring — the industry-standard practical method)
Rather than a single formula, AWWA/Rossum uses a **point-based corrosivity index** (per AWWA C105, "Ten-Point Method"). Points are assigned per parameter and summed:

| Parameter | Range | Points |
|---|---|---|
| Resistivity (Ω·cm) | <1,500 / 1,500–1,800 / 1,800–2,100 / 2,100–2,500 / 2,500–3,000 / >3,000 | 10 / 8 / 5 / 2 / 1 / 0 |
| pH | 0–2 / 2–4 / 4–6.5 / 6.5–7.5 / 7.5–8.5 / >8.5 | 5 / 3 / 0 / 0 / 0 / 3 |
| Redox potential (mV) | >+100 / +50–100 / 0–50 / <0 | 0 / 3.5 / 4 / 5 |
| Sulfides | positive / trace / negative | 3.5 / 2 / 0 |
| Moisture | poor drainage (continuously wet) / fair / good | 2 / 1 / 0 |

**Total ≥ 10 = "severely corrosive"** soil, requiring cathodic protection or corrosion-resistant material. This point system is *directly implementable* as a lookup/scoring function in TypeScript.

#### 2.2.3 Pitting Corrosion Depth — Power Law (widely used for buried ferrous pipe, NBS/Romanoff basis)
```
d(t) = a × t^n
```
- `d(t)` = maximum pit depth at time t (years)
- `a` = soil-specific rate coefficient (calibrated from Romanoff/NBS data or local inspection history)
- `n` = time exponent, typically **0.1–0.5** (n<1 reflects decelerating pit growth due to corrosion product buildup passivating the pit over time; use n≈0.8–1.0 for aggressive/uninhibited environments such as continuous MIC activity)

**Corrosion rate at any point in time** (differentiate): `dd/dt = a × n × t^(n-1)`

#### 2.2.4 Cathodic Protection Adjustment
If CP is active and instant-off potential is more negative than -850 mV (CSE), apply a mitigation multiplier:
```
CR_adjusted = CR_uninhibited × (1 - η_CP)
```
`η_CP` = CP effectiveness, typically **0.85–0.95** for well-maintained systems, **0–0.3** for degraded/unmonitored systems.

#### 2.2.5 Temperature Correction (Arrhenius-type adjustment)
```
CR(T) = CR_ref × Q10^((T - T_ref)/10)
```
`Q10` ≈ 1.5–2.5 for soil-side electrochemical corrosion (rule-of-thumb doubling per 10°C is an upper bound; use 1.5–2 for buried pipe unless local data supports higher).

---

### 2.3 Unified Condition Index (CI) & RUL Algorithm

This is a **weighted deduction model** (structurally similar to PCI — Pavement Condition Index — methodology adapted for pipe), designed to be directly portable to TypeScript.

#### Step 1 — Normalize each degradation driver to a 0–100 "distress score" (100 = no distress)

```
S_corrosion   = 100 × (1 - d(t)/t_nominal)              // remaining wall fraction
S_structural  = 100 × (1 - ΔX/ΔX_allowable)             // deflection fraction remaining
S_pressure    = 100 × (1 - σ_hoop/σ_yield_derated)       // stress fraction remaining
S_age         = 100 × f_age(age, expected_service_life)  // e.g., linear or Weibull survival curve
S_history     = 100 - (20 × min(prior_failures, 5))      // failure history penalty
S_environment = 100 - (Rossum_points × 5)                // soil corrosivity penalty (capped at 0)
```

#### Step 2 — Weighted Composite Condition Index
```
CI = (w1×S_corrosion + w2×S_structural + w3×S_pressure + w4×S_age + w5×S_history + w6×S_environment)
     / (w1+w2+w3+w4+w5+w6)
```

**Recommended starting weights** (recalibrate via regression against real break data as it accumulates):
```
w1 (corrosion)   = 0.30
w2 (structural)  = 0.20
w3 (pressure)    = 0.15
w4 (age)         = 0.10
w5 (history)     = 0.15
w6 (environment) = 0.10
```

#### Step 3 — Remaining Useful Life (RUL)

**Deterministic approach** (project current degradation rate forward to failure threshold):
```
RUL_years = (t_current - t_critical) / CR_adjusted
```
where `t_critical` is the minimum wall thickness satisfying a target safety factor against `σ_hoop`:
```
t_critical = (P_design_with_surge × D) / (2 × σ_yield / SF)
```

**Probabilistic approach** (recommended for production — accounts for uncertainty): model time-to-failure with a **Weibull survival function**, common in AWWA/water-utility asset management:
```
R(t) = exp[-(t/η)^β]
```
- `β` = shape parameter (β>1 indicates wear-out/aging failure mode — typical for corrosion-driven pipe failure, often fitted 1.5–3.5)
- `η` = scale parameter (characteristic life), fit from break-history survival data or derived by anchoring: `η` such that `R(current_age) = CI/100`

Then define RUL as the additional time until `R(t)` drops to an acceptable reliability threshold (e.g., 50% or a utility-specific risk tolerance):
```
RUL = η × (-ln(R_threshold))^(1/β) - current_age
```

**Recommended implementation approach:** run both — the deterministic model gives an explainable, physics-grounded number for engineers; the Weibull model gives a defensible probabilistic range (P10/P50/P90) for portfolio-level capital planning. Store both in the output object.

---

## SECTION 3: Risk Assessment Matrix & Thresholds

| Score Band | Tier | Typical Failure Modes | Recommended Actions |
|---|---|---|---|
| **81–100** | Excellent | None imminent; normal wear | Routine visual/CCTV inspection cycle (5–10 yrs); no intervention |
| **61–80** | Good | Minor localized pitting; early-stage deflection creep; isolated coating breach | Targeted inspection of flagged segments (3–5 yrs); monitor CP potentials; re-assess after any nearby excavation |
| **41–60** | Fair | Moderate wall loss (localized pits >30% through-wall); joint leakage onset; deflection approaching 4–5% | Increase inspection frequency (1–2 yrs); consider CP retrofit/adjustment; internal lining evaluation; flow/pressure monitoring |
| **21–40** | Poor | Significant wall loss (>50% through-wall at pit sites); active leakage; deflection >5% (buckling risk for flexible pipe); brittle fracture risk (CI/AC under dynamic load) | Prioritized spot repair or sleeve/clamp; CIPP (cured-in-place pipe) lining; pressure reduction (PRV) if feasible; schedule replacement within capital plan (2–5 yr horizon) |
| **0–20** | Critical | Imminent burst/rupture; structural collapse; full-bore joint separation; contamination risk (water) or safety hazard (gas) | Immediate isolation/pressure reduction; emergency replacement or full segment renewal; do not rely on spot repair alone; regulatory/safety notification if applicable |

**Failure-mode notes by material** (feed into which "typical failure mode" column applies):
- **Cast Iron / Ductile Iron:** graphitic corrosion → brittle circumferential fracture, especially at low CI scores combined with high traffic loading and cold-weather ground movement.
- **Steel:** pitting → through-wall perforation, leak-before-break usually but not always (fatigue-driven longitudinal cracks possible at girth welds).
- **PVC/HDPE (flexible):** deflection/creep → wall buckling or longitudinal stress cracking; not corrosion-driven but sensitive to installation quality and UV degradation before burial.
- **Asbestos Cement:** sulfate attack, matrix leaching → sudden brittle shattering, minimal warning signs (highest priority for proactive replacement regardless of "score" if age >50 yrs).
- **RCP (concrete):** rebar corrosion after concrete carbonation/sulfate attack → spalling, loss of ring strength, eventual collapse.

---

## SECTION 4: Software Data Model & Architecture

### 4.1 JSON Schema — Pipe Node Object

```json
{
  "pipeNodeId": "PN-2026-004821",
  "geometry": {
    "startCoordinate": { "lat": 47.6062, "lng": -122.3321 },
    "endCoordinate": { "lat": 47.6070, "lng": -122.3315 },
    "lengthMeters": 142.5
  },
  "material": {
    "type": "DUCTILE_IRON",
    "nominalDiameterMm": 300,
    "nominalWallThicknessMm": 9.5,
    "modulusOfElasticityMpa": 165000,
    "installationYear": 1978,
    "manufacturingStandard": "AWWA_C151",
    "jointType": "MECHANICAL",
    "liningType": "CEMENT_MORTAR",
    "liningConditionPct": 65,
    "pipeStiffnessKpa": null,
    "sdr": null
  },
  "geotechnical": {
    "soilType": "CLAY",
    "soilResistivityOhmCm": 1800,
    "soilPh": 6.2,
    "redoxPotentialMv": 40,
    "sulfidesPresent": true,
    "moistureClass": "POOR_DRAINAGE",
    "chlorideConcentrationPpm": 250,
    "sulfateConcentrationPpm": 800,
    "groundwaterDepthM": 1.8,
    "depthOfCoverM": 1.5,
    "freezeThawCyclesPerYear": 22,
    "seismicPgaG": 0.15,
    "beddingAngleDeg": 90
  },
  "traffic": {
    "surfaceType": "ARTERIAL_ROAD",
    "adt": 12000,
    "heavyVehiclePct": 0.12,
    "designAxleLoadKn": 142,
    "pavementConditionIndex": 62
  },
  "operational": {
    "operatingPressureKpa": 550,
    "surgeMultiplier": 1.8,
    "flowVelocityMs": 1.2,
    "internalPh": 7.4,
    "chlorineResidualMgL": 0.8,
    "operatingTemperatureC": 14,
    "pressureCyclesPerDay": 8
  },
  "cathodicProtection": {
    "status": "IMPRESSED_CURRENT",
    "instantOffPotentialMv": -920,
    "effectivenessFactor": 0.88
  },
  "history": {
    "priorFailureCount": 1,
    "repairs": [
      { "date": "2015-04-12", "type": "CLAMP_REPAIR", "location": "STA_0+45" }
    ],
    "inspections": [
      {
        "date": "2023-09-01",
        "method": "CCTV",
        "measuredWallLossMm": 1.8,
        "measuredDeflectionPct": 2.1,
        "notes": "Localized pitting at invert, station 0+30"
      }
    ]
  },
  "calculated": {
    "distressScores": {
      "corrosion": 78.5,
      "structural": 91.2,
      "pressure": 88.0,
      "age": 65.0,
      "history": 80.0,
      "environment": 72.0
    },
    "conditionIndex": 78.9,
    "conditionTier": "GOOD",
    "corrosionRateMmYr": 0.045,
    "projectedWallLossMm": {
      "5yr": 2.03,
      "10yr": 2.25,
      "20yr": 2.7
    },
    "rul": {
      "deterministicYears": 34.2,
      "weibull": {
        "beta": 2.1,
        "eta": 95.0,
        "p10Years": 18.5,
        "p50Years": 34.2,
        "p90Years": 52.0
      }
    },
    "lastCalculatedAt": "2026-07-30T00:00:00Z",
    "modelVersion": "1.0.0"
  }
}
```

### 4.2 Recommended TypeScript Type Skeleton (translation guide)

Map each JSON top-level key to an interface: `PipeNode`, `MaterialProfile`, `GeotechnicalProfile`, `TrafficProfile`, `OperationalProfile`, `CathodicProtectionProfile`, `InspectionRecord`, `RepairRecord`, `CalculatedMetrics`, `WeibullRUL`. Keep `calculated` as a derived/computed object never hand-edited by users — regenerate it via a pure function `computeConditionIndex(node: PipeNode): CalculatedMetrics` so the scoring logic stays testable and versioned independently of stored data (include `modelVersion` for backward-compatible score recalculation as your formulas evolve).

### 4.3 External Data Sources to Automate Input Filling

| Data Need | Source | Notes |
|---|---|---|
| Soil type, drainage class, texture | **USDA NRCS Web Soil Survey / SSURGO** (US) or national soil survey equivalents | Free, polygon-based; needs geocoding to pipe centerline |
| Soil resistivity (proxy) | Derived from SSURGO soil texture + drainage class, or **USGS geophysical resistivity datasets** where available | Direct resistivity data is sparse — often modeled from soil class + moisture proxies |
| Groundwater depth | **USGS Groundwater Watch / National Water Information System (NWIS)** | Well-based point data, may need interpolation |
| Traffic volume (ADT, truck %) | **State DOT traffic count APIs** (e.g., WSDOT, Caltrans open data), **FHWA HPMS (Highway Performance Monitoring System)** | Usually shapefile/GeoJSON by road segment |
| Seismic hazard (PGA) | **USGS National Seismic Hazard Model API** | Well-documented REST API, returns PGA/Sa by lat/lng |
| Weather/freeze-thaw cycles | **NOAA Climate Data Online API** | Compute freeze-thaw cycles from daily min/max temperature history |
| Pipe material/age (utility GIS) | Utility's own **GIS/asset management system** (e.g., Esri ArcGIS utility network, Cityworks, Innovyze InfoWater) | Primary source of truth; integrate via REST/OGC WFS |
| Standards reference | **AWWA C105** (soil corrosivity), **AWWA M45** (fiberglass), **AWWA C150/C151** (ductile iron design), **ASTM D2412** (deflection testing), **ISO 16708** (pipeline reliability-based limit states), **AASHTO LRFD Bridge Design Specs, Section 12** (buried structures) | Use as calibration/validation references, not live APIs — they inform the formula constants above |

---

### Implementation Notes for the Software Architect

1. **Separate "input" from "derived" state.** Never let a user-editable field and a calculated field share the same object without a clear boundary (see `calculated` sub-object above) — this avoids stale-score bugs.
2. **Version your scoring model.** As you calibrate weights (`w1..w6`) against real break data, bump `modelVersion` and keep historical scores immutable — you'll want to backtest new weight sets against old outcomes.
3. **Treat missing inputs explicitly**, not as zeros. A null `soilResistivityOhmCm` should trigger a regional default/estimate flagged with a `confidence: "ESTIMATED"` marker, not silently bias the corrosion score.
4. **Build the deterministic RUL first**, ship the Weibull/probabilistic layer once you have enough inspection history to fit `β`/`η` credibly — a poorly-fit Weibull is worse than an honest deterministic estimate.
5. **Unit test the physics functions in isolation** (Iowa formula, Barlow's formula, Rossum scoring) against known textbook examples (AWWA M45 has worked examples) before wiring them into the composite index.
