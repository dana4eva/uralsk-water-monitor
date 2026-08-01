export type Material = 'asbestos_cement' | 'steel_unprotected' | 'steel_coated' | 'cast_iron' | 'pvc' | 'pe_hdpe';
export type FriBucket = 'critical' | 'elevated' | 'stable';
export interface PipeSegmentInput { material: Material; installedYear: number | null; currentYear?: number; burialDepthM: number | null; regionalFrostLineM?: number; diameterMm: number; maxDiameterMm?: number; floodExposure: number; overheadLoad: 'road_heavy' | 'road_light' | 'pedestrian' | 'open_ground'; }
export interface FriResult { A: number; M: number; S: number; D: number; fri: number; bucket: FriBucket; }
export const MATERIAL_CORROSION_FACTOR: Record<Material, number> = { asbestos_cement: .95, steel_unprotected: .85, cast_iron: .65, steel_coated: .45, pvc: .3, pe_hdpe: .15 };
export const EXPECTED_LIFE_YEARS: Record<Material, number> = { asbestos_cement: 45, steel_unprotected: 50, cast_iron: 100, steel_coated: 70, pvc: 60, pe_hdpe: 80 };
const clamp = (value: number) => Math.min(1, Math.max(0, value));
export function calculateFRI(input: PipeSegmentInput): FriResult {
  const year = input.currentYear ?? new Date().getFullYear(); const life = EXPECTED_LIFE_YEARS[input.material];
  const A = input.installedYear == null ? .6 : clamp(Math.max(0, year - input.installedYear) / life);
  const M = MATERIAL_CORROSION_FACTOR[input.material]; const frost = input.regionalFrostLineM ?? 1.8;
  const freeze = input.burialDepthM == null ? .5 : clamp((frost - input.burialDepthM) / frost);
  const load = { road_heavy: 1, road_light: .6, pedestrian: .3, open_ground: .1 }[input.overheadLoad];
  const S = clamp(.5 * input.floodExposure + .3 * freeze + .2 * load);
  const diameter = 1 - clamp(input.diameterMm / (input.maxDiameterMm ?? 600)); const depth = input.burialDepthM == null ? .5 : clamp((frost - input.burialDepthM) / frost);
  const D = clamp(.4 * diameter + .6 * depth); const fri = clamp(.25 * A + .3 * M + .3 * S + .15 * D);
  return { A, M, S, D, fri, bucket: fri >= .7 ? 'critical' : fri >= .4 ? 'elevated' : 'stable' };
}
export function predictNextMaintenanceDate(input: PipeSegmentInput, thresholdFri = .7): Date | null {
  const result = calculateFRI({ ...input, currentYear: input.currentYear ?? new Date().getFullYear() });
  const life = EXPECTED_LIFE_YEARS[input.material]; const remainingBudget = thresholdFri - .3 * result.M - .3 * result.S - .15 * result.D;
  if (remainingBudget <= 0) return null; const targetAge = life * (remainingBudget / .25); const year = input.currentYear ?? new Date().getFullYear();
  const currentAge = input.installedYear ? year - input.installedYear : life * .6; const years = targetAge - currentAge;
  if (years <= 0) return new Date(); const date = new Date(); date.setFullYear(date.getFullYear() + Math.floor(years)); return date;
}
export const friColor = (fri: number) => fri >= .7 ? '#d9553d' : fri >= .4 ? '#d59032' : '#238b78';