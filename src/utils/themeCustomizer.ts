export const DEFAULT_PRIMARY_BRAND_COLOR = '#101D32';
export const DEFAULT_DEEP_BRAND_COLOR = '#091423';
export const DEFAULT_SURFACE_BRAND_COLOR = '#162742';
export const THEME_CUSTOMIZER_PROVIDER_KEY = 'theme_customizer';

export interface ThemeColorPreset {
  id: string;
  name: string;
  hex: string;
}

export const THEME_COLOR_PRESETS: ThemeColorPreset[] = [
  { id: 'original-navy', name: 'Original Deep Navy', hex: '#101D32' },
  { id: 'harbour-slate', name: 'Harbour Slate', hex: '#1B3358' },
  { id: 'coastal-teal', name: 'Coastal Teal', hex: '#0F3D4C' },
  { id: 'eucalyptus-pine', name: 'Eucalyptus Pine', hex: '#163832' },
  { id: 'midnight-charcoal', name: 'Midnight Charcoal', hex: '#181C24' },
  { id: 'royal-indigo', name: 'Royal Indigo', hex: '#232859' },
];

export interface BrandThemeState {
  enabled: boolean;
  primaryColor: string;
  presetName?: string;
}

export function normalizeHexColor(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const cleaned = trimmed.startsWith('#') ? trimmed.slice(1) : trimmed;
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((ch) => ch + ch)
      .join('')
      .toUpperCase();
    return `#${expanded}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return null;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const normalized = normalizeHexColor(hex);
  if (!normalized) return null;
  const value = normalized.slice(1);
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const toHex = (n: number) => clamp(n).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function deriveDeepBrandColor(primaryHex: string): string {
  const normalized = normalizeHexColor(primaryHex);
  if (!normalized || normalized === DEFAULT_PRIMARY_BRAND_COLOR) {
    return DEFAULT_DEEP_BRAND_COLOR;
  }
  const rgb = hexToRgb(normalized);
  if (!rgb) return DEFAULT_DEEP_BRAND_COLOR;
  return rgbToHex(rgb.r * 0.62, rgb.g * 0.64, rgb.b * 0.68);
}

export function deriveSurfaceBrandColor(primaryHex: string): string {
  const normalized = normalizeHexColor(primaryHex);
  if (!normalized || normalized === DEFAULT_PRIMARY_BRAND_COLOR) {
    return DEFAULT_SURFACE_BRAND_COLOR;
  }
  const rgb = hexToRgb(normalized);
  if (!rgb) return DEFAULT_SURFACE_BRAND_COLOR;
  return rgbToHex(
    rgb.r + (255 - rgb.r) * 0.08,
    rgb.g + (255 - rgb.g) * 0.09,
    rgb.b + (255 - rgb.b) * 0.11
  );
}

export function getPresetNameForHex(hex: string): string {
  const normalized = normalizeHexColor(hex);
  const found = THEME_COLOR_PRESETS.find((preset) => preset.hex === normalized);
  return found ? found.name : 'Custom Brand Color';
}

export function getThemeStateFromIntegrations(
  integrations?: Record<
    string,
    {
      isEnabled?: boolean;
      publicConfig?: Record<string, string>;
    }
  > | null
): BrandThemeState {
  const entry = integrations?.[THEME_CUSTOMIZER_PROVIDER_KEY];
  if (!entry) {
    return {
      enabled: false,
      primaryColor: DEFAULT_PRIMARY_BRAND_COLOR,
      presetName: 'Original Deep Navy',
    };
  }
  const primaryColor =
    normalizeHexColor(entry.publicConfig?.primaryColor) || DEFAULT_PRIMARY_BRAND_COLOR;
  const presetName =
    (entry.publicConfig?.presetName || '').trim() || getPresetNameForHex(primaryColor);
  return {
    enabled: Boolean(entry.isEnabled),
    primaryColor,
    presetName,
  };
}

export function getThemeCssVariables(state: BrandThemeState): {
  '--sc-navy': string;
  '--sc-deep-navy': string;
  '--sc-surface-navy': string;
} {
  const activeColor = state.enabled
    ? normalizeHexColor(state.primaryColor) || DEFAULT_PRIMARY_BRAND_COLOR
    : DEFAULT_PRIMARY_BRAND_COLOR;

  return {
    '--sc-navy': activeColor,
    '--sc-deep-navy': deriveDeepBrandColor(activeColor),
    '--sc-surface-navy': deriveSurfaceBrandColor(activeColor),
  };
}

export function applyThemeCssVariables(
  state: BrandThemeState,
  targetDocument: Document | undefined = typeof document !== 'undefined' ? document : undefined
): ReturnType<typeof getThemeCssVariables> {
  const vars = getThemeCssVariables(state);
  if (!targetDocument) return vars;

  const rootStyle = targetDocument.documentElement?.style;
  if (rootStyle) {
    rootStyle.setProperty('--sc-navy', vars['--sc-navy']);
    rootStyle.setProperty('--sc-deep-navy', vars['--sc-deep-navy']);
    rootStyle.setProperty('--sc-surface-navy', vars['--sc-surface-navy']);
  }

  const themeMeta = targetDocument.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute('content', vars['--sc-navy']);
  }

  return vars;
}
