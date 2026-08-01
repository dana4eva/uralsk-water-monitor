// ============================================================================
// friEngine.ts — Failure Risk Index scoring engine
// Implements: FRI_i = 0.25*A_i + 0.30*M_i + 0.30*S_i + 0.15*D_i
// and the citizen-report Bayesian-style live update.
// Pure functions — safe to run client-side, in a Supabase Edge Function, or
// in the Node seed script.
// ============================================================================

export type Material =
  | 'asbestos_cement'
  | 'steel_unprotected'
  | 'steel_coated'
  | 'cast_iron'
  | 'pvc'
  | 'pe_hdpe';

// Material/corrosion weight lookup (Module 4.4 of the dossier)
const MATERIAL_CORROSION_FACTOR: Record<Material, number> = {
  asbestos_cement: 0.95,
  steel_unprotected: 0.85,
  cast_iron: 0.65,
  steel_coated: 0.45,
  pvc: 0.3,
  pe_hdpe: 0.15,
};

const EXPECTED_LIFE_YEARS: Record<Material, number> = {
  asbestos_cement: 45,
  steel_unprotected: 50,
  cast_iron: 100,
  steel_coated: 70,
  pvc: 60,
  pe_hdpe: 80,
};

export interface PipeSegmentInput {
  material: Material;
  installedYear: number | null;   // null = unknown age -> conservative default applied
  currentYear?: number;           // defaults to new Date().getFullYear()

  burialDepthM: number | null;    // meters
  regionalFrostLineM?: number;    // defaults to 1.8 (West Kazakhstan normative class)

  diameterMm: number;
  maxDiameterMm?: number;         // largest trunk main in the network, for normalization

  floodExposure: number;          // 0..1, e.g. 1 if inside digitized 2024 flood polygon
  overheadLoad: 'road_heavy' | 'road_light' | 'pedestrian' | 'open_ground';
}

export interface FriResult {
  A: number;
  M: number;
  S: number;
  D: number;
  fri: number;
  bucket: 'critical' | 'elevated' | 'stable';
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// --- Age factor (Module 4.3) ---------------------------------------------
function ageFactor(input: PipeSegmentInput): number {
  const currentYear = input.currentYear ?? new Date().getFullYear();
  const expectedLife = EXPECTED_LIFE_YEARS[input.material];

  // Unknown installation year: treat conservatively as 60% of expected life.
  if (input.installedYear == null) return clamp01(0.6);

  const age = Math.max(0, currentYear - input.installedYear);
  return clamp01(age / expectedLife);
}

// --- Material/corrosion factor (Module 4.4) --------------------------------
function materialFactor(input: PipeSegmentInput): number {
  return MATERIAL_CORROSION_FACTOR[input.material];
}

// --- Stress-event factor: flood + freeze-thaw + overhead load (Module 4.5) --
const OVERHEAD_LOAD_SCORE: Record<PipeSegmentInput['overheadLoad'], number> = {
  road_heavy: 1.0,
  road_light: 0.6,
  pedestrian: 0.3,
  open_ground: 0.1,
};

function stressFactor(input: PipeSegmentInput): number {
  const wF = 0.5; // flood weight — Uralsk's dominant documented risk
  const wT = 0.3; // freeze-thaw weight
  const wO = 0.2; // overhead load weight

  const F = clamp01(input.floodExposure);

  const frostLine = input.regionalFrostLineM ?? 1.8;
  let T = 0;
  if (input.burialDepthM != null) {
    // shallower than frost line -> risk approaches 1; deeper -> 0
    T = clamp01((frostLine - input.burialDepthM) / frostLine);
  } else {
    T = 0.5; // unknown depth -> neutral-conservative default
  }

  const O = OVERHEAD_LOAD_SCORE[input.overheadLoad];

  return clamp01(wF * F + wT * T + wO * O);
}

// --- Diameter/depth load factor (Module 4.6) --------------------------------
function depthLoadFactor(input: PipeSegmentInput): number {
  const alpha = 0.4;
  const beta = 0.6;
  const maxDn = input.maxDiameterMm ?? 600; // typical largest trunk main fallback

  const diameterTerm = 1 - clamp01(input.diameterMm / maxDn);

  const frostLine = input.regionalFrostLineM ?? 1.8;
  const depthTerm =
    input.burialDepthM != null
      ? clamp01((frostLine - input.burialDepthM) / frostLine)
      : 0.5;

  return clamp01(alpha * diameterTerm + beta * depthTerm);
}

// --- Composite FRI (Module 4.7) --------------------------------------------
export function calculateFRI(input: PipeSegmentInput): FriResult {
  const A = ageFactor(input);
  const M = materialFactor(input);
  const S = stressFactor(input);
  const D = depthLoadFactor(input);

  const fri = clamp01(0.25 * A + 0.3 * M + 0.3 * S + 0.15 * D);

  const bucket: FriResult['bucket'] =
    fri >= 0.7 ? 'critical' : fri >= 0.4 ? 'elevated' : 'stable';

  return { A, M, S, D, fri, bucket };
}

// --- Citizen-report Bayesian-style live update (Module 4.8) ----------------
/**
 * Boosts a segment's FRI based on the count of citizen reports filed nearby
 * within a recent time window, without ever exceeding 1.0.
 *
 * FRI_updated = FRI + (1 - FRI) * (1 - e^(-lambda * n))
 */
export function updateFRIWithReports(
  baseFri: number,
  reportCount: number,
  lambda = 0.4
): number {
  const bumped = baseFri + (1 - baseFri) * (1 - Math.exp(-lambda * reportCount));
  return clamp01(bumped);
}

export function bucketFor(fri: number): FriResult['bucket'] {
  return fri >= 0.7 ? 'critical' : fri >= 0.4 ? 'elevated' : 'stable';
}

// --- Convenience: color for map rendering -----------------------------------
export function friColor(fri: number): string {
  if (fri >= 0.7) return '#dc2626'; // red-600
  if (fri >= 0.4) return '#d97706'; // amber-600
  return '#16a34a'; // green-600
}

// --- Example usage -----------------------------------------------------------
// const result = calculateFRI({
//   material: 'steel_unprotected',
//   installedYear: 1978,
//   burialDepthM: 1.2,
//   diameterMm: 200,
//   maxDiameterMm: 600,
//   floodExposure: 1,          // inside the digitized 2024 flood polygon
//   overheadLoad: 'road_heavy',
// });
// const liveFri = updateFRIWithReports(result.fri, 3); // 3 citizen reports nearby
