import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_DEEP_BRAND_COLOR,
  DEFAULT_PRIMARY_BRAND_COLOR,
  DEFAULT_SURFACE_BRAND_COLOR,
  THEME_COLOR_PRESETS,
  deriveDeepBrandColor,
  deriveSurfaceBrandColor,
  getThemeCssVariables,
  getThemeStateFromIntegrations,
  normalizeHexColor,
} from './themeCustomizer';

test('normalizeHexColor validates and normalizes 3-digit and 6-digit hex inputs', () => {
  assert.equal(normalizeHexColor('#101d32'), '#101D32');
  assert.equal(normalizeHexColor('101d32'), '#101D32');
  assert.equal(normalizeHexColor(' #0f3 '), '#00FF33');
  assert.equal(normalizeHexColor('abc'), '#AABBCC');
  assert.equal(normalizeHexColor('not-a-color'), null);
  assert.equal(normalizeHexColor('#12345'), null);
  assert.equal(normalizeHexColor(''), null);
});

test('deriveDeepBrandColor preserves exact default pairing and darkens custom colors', () => {
  assert.equal(deriveDeepBrandColor(DEFAULT_PRIMARY_BRAND_COLOR), DEFAULT_DEEP_BRAND_COLOR);
  const deepTeal = deriveDeepBrandColor('#0F3D4C');
  assert.match(deepTeal, /^#[0-9A-F]{6}$/);
  assert.notEqual(deepTeal, '#0F3D4C');
});

test('deriveSurfaceBrandColor preserves exact default pairing and lifts custom colors slightly', () => {
  assert.equal(deriveSurfaceBrandColor(DEFAULT_PRIMARY_BRAND_COLOR), DEFAULT_SURFACE_BRAND_COLOR);
  const surfaceTeal = deriveSurfaceBrandColor('#0F3D4C');
  assert.match(surfaceTeal, /^#[0-9A-F]{6}$/);
  assert.notEqual(surfaceTeal, '#0F3D4C');
});

test('getThemeCssVariables returns default navy when disabled even if custom color is stored', () => {
  const vars = getThemeCssVariables({ enabled: false, primaryColor: '#0F3D4C' });
  assert.deepEqual(vars, {
    '--sc-navy': DEFAULT_PRIMARY_BRAND_COLOR,
    '--sc-deep-navy': DEFAULT_DEEP_BRAND_COLOR,
    '--sc-surface-navy': DEFAULT_SURFACE_BRAND_COLOR,
  });
});

test('getThemeCssVariables applies normalized custom color and derived shades when enabled', () => {
  const vars = getThemeCssVariables({ enabled: true, primaryColor: '#0f3d4c' });
  assert.equal(vars['--sc-navy'], '#0F3D4C');
  assert.equal(vars['--sc-deep-navy'], deriveDeepBrandColor('#0F3D4C'));
  assert.equal(vars['--sc-surface-navy'], deriveSurfaceBrandColor('#0F3D4C'));
});

test('getThemeStateFromIntegrations parses theme_customizer integration safely', () => {
  assert.deepEqual(getThemeStateFromIntegrations(undefined), {
    enabled: false,
    primaryColor: '#101D32',
    presetName: 'Original Deep Navy',
  });

  assert.deepEqual(
    getThemeStateFromIntegrations({
      theme_customizer: {
        isEnabled: true,
        publicConfig: { primaryColor: '#163832', presetName: 'Eucalyptus Pine' },
      },
    }),
    {
      enabled: true,
      primaryColor: '#163832',
      presetName: 'Eucalyptus Pine',
    }
  );

  assert.equal(THEME_COLOR_PRESETS[0].hex, DEFAULT_PRIMARY_BRAND_COLOR);
});
