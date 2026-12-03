export type FocusZoneId = 'room' | 'couch' | 'rug' | 'window';

export interface FocusZonePreset {
  id: FocusZoneId;
  label: string;
  shortNote: string;
  treatmentTitle: string;
  treatmentDetail: string;
  serviceSlug: string;
  scale: number;
  transformOrigin: string;
  recommendedSplit: number;
}

export const BEFORE_AFTER_FOCUS_ZONES: FocusZonePreset[] = [
  {
    id: 'room',
    label: 'Full Room',
    shortNote: 'Single-camera view across couch, area rug, glass & oak floor',
    treatmentTitle: 'Complete Living Area Refresh',
    treatmentDetail:
      'Whole-room restoration lifting upholstery spills, rug traffic lanes, glass film, and floor dust in one coordinated visit.',
    serviceSlug: 'house-cleaning-melbourne',
    scale: 1,
    transformOrigin: '50% 50%',
    recommendedSplit: 64,
  },
  {
    id: 'couch',
    label: 'Fabric Couch',
    shortNote: 'Coffee spill, seat cushion grime & armrest smudges lifted',
    treatmentTitle: 'Couch Upholstery Extraction',
    treatmentDetail:
      'Targeted pre-conditioning and low-moisture warm extraction clear beverage rings, body oils, and dust without overwetting foam.',
    serviceSlug: 'couch-cleaning-melbourne',
    scale: 1.5,
    transformOrigin: '82% 42%',
    recommendedSplit: 55,
  },
  {
    id: 'rug',
    label: 'Wool Area Rug',
    shortNote: 'Muddy traffic paths, spots & flattened pile restored',
    treatmentTitle: 'Area Rug Deep-Pile Rinse',
    treatmentDetail:
      'Fibre-safe slow vacuuming, balanced rinse, and protective moisture control brighten patterns while keeping oak boards dry.',
    serviceSlug: 'rug-cleaning-melbourne',
    scale: 1.55,
    transformOrigin: '45% 86%',
    recommendedSplit: 52,
  },
  {
    id: 'window',
    label: 'Glass & Table',
    shortNote: 'Hazy window film, smudges & table clutter cleared',
    treatmentTitle: 'Interior Glass & Surface Finish',
    treatmentDetail:
      'Streak-free glass detailing, timber dusting, and skirting polish restore crisp natural Melbourne daylight.',
    serviceSlug: 'window-cleaning-melbourne',
    scale: 1.45,
    transformOrigin: '18% 44%',
    recommendedSplit: 44,
  },
];

export function clampSliderPosition(value: number): number {
  if (!Number.isFinite(value)) return 50;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function resolveComparisonMode(
  position: number
): 'before' | 'split' | 'after' {
  const clamped = clampSliderPosition(position);
  if (clamped >= 94) return 'before';
  if (clamped <= 6) return 'after';
  return 'split';
}

export function getFocusZonePreset(id: FocusZoneId): FocusZonePreset {
  return (
    BEFORE_AFTER_FOCUS_ZONES.find((zone) => zone.id === id) ||
    BEFORE_AFTER_FOCUS_ZONES[0]
  );
}
