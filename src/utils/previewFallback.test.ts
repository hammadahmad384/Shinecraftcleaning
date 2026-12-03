import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFallbackSitemapXml,
  buildFallbackSuburbCheck,
  buildStaticPreviewBootstrap,
  getVoiceFallbackCatalog,
  isDatabaseConfigured,
} from './previewFallback.ts';

test('isDatabaseConfigured requires SQL_HOST, SQL_USER, and SQL_DB_NAME', () => {
  assert.equal(isDatabaseConfigured({}), false);
  assert.equal(
    isDatabaseConfigured({ SQL_HOST: '127.0.0.1', SQL_USER: 'app' }),
    false
  );
  assert.equal(
    isDatabaseConfigured({
      SQL_HOST: '   ',
      SQL_USER: 'app',
      SQL_DB_NAME: 'shinecraft',
    }),
    false
  );
  assert.equal(
    isDatabaseConfigured({
      SQL_HOST: '127.0.0.1',
      SQL_USER: 'app',
      SQL_DB_NAME: 'shinecraft',
    }),
    true
  );
});

test('buildStaticPreviewBootstrap provides full catalogue without fabricating prices, reviews, or contact info', () => {
  const payload = buildStaticPreviewBootstrap();

  assert.equal(payload.storageMode, 'preview_fallback');
  assert.equal(payload.services.length, 10);
  assert.ok(payload.services.some((s) => s.slug === 'couch-cleaning-melbourne'));
  assert.ok(payload.services.some((s) => s.slug === 'rug-cleaning-melbourne'));
  assert.equal(payload.services.some((s) => s.slug === 'end-of-lease-cleaning-melbourne'), false);
  assert.equal(payload.services.some((s) => s.slug === 'deep-cleaning-melbourne'), false);
  assert.equal(payload.services.some((s) => s.slug === 'commercial-cleaning-melbourne'), false);
  assert.equal(payload.locations.length, 15);
  assert.equal(payload.pricingRules.length, 10);
  assert.deepEqual(payload.reviews, []);
  assert.equal(payload.whatsappAdminPhone, '');
  assert.equal(payload.businessSettings.officialPhone, null);
  assert.equal(payload.businessSettings.businessEmail, null);
  assert.equal(payload.businessSettings.abn, null);
  assert.equal(payload.businessSettings.currency, 'AUD');
  assert.equal(payload.businessSettings.city, 'Melbourne');

  for (const rule of payload.pricingRules) {
    assert.equal(rule.unitType, 'quotation');
    assert.equal(rule.guideFromAud, null);
    assert.equal(rule.guideToAud, null);
  }
});

test('buildStaticPreviewBootstrap preserves WHATSAPP_ADMIN_PHONE when configured', () => {
  const payload = buildStaticPreviewBootstrap({
    whatsappAdminPhone: '  +61412345678  ',
  });
  assert.equal(payload.whatsappAdminPhone, '+61412345678');
});

test('buildFallbackSuburbCheck validates Victorian postcodes and matches Southbank 3006', () => {
  const invalid = buildFallbackSuburbCheck('2000');
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.valid, false);

  const valid = buildFallbackSuburbCheck('3006');
  assert.equal(valid.status, 200);
  assert.equal(valid.body.valid, true);
  assert.equal(valid.body.isMelbourneMetro, true);
  assert.equal(valid.body.matchedAreas[0]?.suburb, 'Southbank');
});

test('buildFallbackSitemapXml and getVoiceFallbackCatalog include Melbourne routes and services without removed routes', () => {
  const xml = buildFallbackSitemapXml('https://shinecraft.example.com/');
  assert.match(xml, /https:\/\/shinecraft\.example\.com\/services\/couch-cleaning-melbourne/);
  assert.match(xml, /https:\/\/shinecraft\.example\.com\/services\/rug-cleaning-melbourne/);
  assert.match(xml, /https:\/\/shinecraft\.example\.com\/locations\/southbank/);
  assert.doesNotMatch(xml, /\/residential-cleaning/);
  assert.doesNotMatch(xml, /\/commercial-cleaning/);
  assert.doesNotMatch(xml, /end-of-lease-cleaning-melbourne/);
  assert.doesNotMatch(xml, /deep-cleaning-melbourne/);

  const voiceCatalog = getVoiceFallbackCatalog();
  assert.equal(voiceCatalog.services.length, 10);
  assert.equal(voiceCatalog.locations.length, 15);
  assert.equal(voiceCatalog.pricingRules.length, 10);
});
