// ============================================================================
// seed-pipes.js — Seeds Supabase with ~50 synthetic-but-plausible pipe
// segments for Uralsk, derived from real OSM road geometry (Overpass API),
// with a fallback to a hardcoded mock grid if Overpass is unreachable.
//
// Usage:
//   npm i @supabase/supabase-js node-fetch @turf/turf
//   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node seed-pipes.js
// ============================================================================

const fetch = require('node-fetch');
const turf = require('@turf/turf');
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY // service role required — bypasses RLS for seeding
);

// Uralsk city-center bounding box (covers Old Town, Zachagansk, Derkul-adjacent areas)
const BBOX = { south: 51.185, west: 51.28, north: 51.27, east: 51.42 };

const MATERIALS = ['asbestos_cement', 'steel_unprotected', 'steel_coated', 'cast_iron', 'pvc', 'pe_hdpe'];
const MATERIAL_WEIGHTS = [0.2, 0.25, 0.15, 0.15, 0.1, 0.15]; // skews toward legacy materials, matching Module 1.2

const OVERHEAD_LOADS = ['road_heavy', 'road_light', 'pedestrian', 'open_ground'];

// Rough digitized approximation of the April 2024 Ural/Derkul flood extent
// (placeholder polygon — replace with a properly traced GeoJSON from the
// gid360.kz flood viewer or MES flood-zone maps before a real pilot).
const FLOOD_ZONE_2024 = turf.polygon([[
  [51.365, 51.205],
  [51.42, 51.205],
  [51.42, 51.235],
  [51.365, 51.235],
  [51.365, 51.205],
]]);

function weightedPick(items, weights) {
  const r = Math.random() * weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  for (let i = 0; i < items.length; i++) {
    acc += weights[i];
    if (r <= acc) return items[i];
  }
  return items[items.length - 1];
}

async function fetchRoadWaysFromOverpass() {
  const query = `
    [out:json][timeout:25];
    way["highway"~"^(primary|secondary|tertiary|residential)$"]
      (${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
    out geom;
  `;
  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    body: query,
  });
  if (!res.ok) throw new Error(`Overpass request failed: ${res.status}`);
  const data = await res.json();
  return data.elements
    .filter((el) => el.type === 'way' && el.geometry && el.geometry.length >= 2)
    .map((el) => el.geometry.map((pt) => [pt.lon, pt.lat]));
}

// Fallback: synthetic grid of ~50 short segments across the bbox if Overpass
// is unreachable (offline demo / rate-limited / firewalled environment).
function mockLineStrings(count = 50) {
  const lines = [];
  for (let i = 0; i < count; i++) {
    const lat = BBOX.south + Math.random() * (BBOX.north - BBOX.south);
    const lng = BBOX.west + Math.random() * (BBOX.east - BBOX.west);
    const lat2 = lat + (Math.random() - 0.5) * 0.01;
    const lng2 = lng + (Math.random() - 0.5) * 0.01;
    lines.push([[lng, lat], [lng2, lat2]]);
  }
  return lines;
}

function pipeSegmentFromLineString(coords, floodZoneId) {
  const material = weightedPick(MATERIALS, MATERIAL_WEIGHTS);
  const installedYear = 1965 + Math.floor(Math.random() * 55); // 1965-2020
  const burialDepthM = +(1.0 + Math.random() * 1.2).toFixed(2); // 1.0-2.2m
  const diameterMm = [100, 150, 200, 300, 400, 600][Math.floor(Math.random() * 6)];
  const overheadLoad = OVERHEAD_LOADS[Math.floor(Math.random() * OVERHEAD_LOADS.length)];

  const lineFeature = turf.lineString(coords);
  const insideFlood = floodZoneId && turf.booleanIntersects(lineFeature, FLOOD_ZONE_2024);

  return {
    material,
    diameter_mm: diameterMm,
    network_type: 'water_supply',
    installed_year: installedYear,
    expected_life_years: 50,
    burial_depth_m: burialDepthM,
    regional_frost_line_m: 1.8,
    laying_method: 'underground',
    overhead_load_class: overheadLoad,
    design_pressure_mpa: +(0.2 + Math.random() * 0.4).toFixed(2),
    last_measured_pressure_mpa: null,
    flood_zone_id: insideFlood ? floodZoneId : null,
    last_inspection_date: null,
    inspection_method: 'unknown',
    geom: { type: 'LineString', coordinates: coords },
  };
}

async function main() {
  // 1. Insert the flood zone first so segments can reference it.
  const { data: floodZone, error: fzError } = await supabase
    .from('flood_zones')
    .insert({
      name: 'Ural/Derkul 2024 Flood Extent (approx.)',
      river_source: 'Ural',
      event_year: 2024,
      severity: 'severe',
      geom: FLOOD_ZONE_2024.geometry,
      source_note: 'Placeholder polygon — replace with traced extent from gid360.kz / MES data',
    })
    .select()
    .single();

  if (fzError) throw fzError;
  console.log('Inserted flood zone:', floodZone.id);

  // 2. Get road geometry (real OSM data, falling back to mock grid).
  let lineStrings;
  try {
    const allWays = await fetchRoadWaysFromOverpass();
    lineStrings = allWays.sort(() => 0.5 - Math.random()).slice(0, 50);
    console.log(`Fetched ${lineStrings.length} road segments from Overpass.`);
  } catch (err) {
    console.warn('Overpass fetch failed, using mock grid instead:', err.message);
    lineStrings = mockLineStrings(50);
  }

  // 3. Build pipe_segments rows.
  const rows = lineStrings.map((coords) => pipeSegmentFromLineString(coords, floodZone.id));

  const { data: inserted, error: insertError } = await supabase
    .from('pipe_segments')
    .insert(rows)
    .select();

  if (insertError) throw insertError;
  console.log(`Seeded ${inserted.length} pipe segments.`);
}

main().catch((err) => {
  console.error('Seed script failed:', err);
  process.exit(1);
});
