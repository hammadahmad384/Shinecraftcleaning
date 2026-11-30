import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppQuoteUrl,
  formatAud,
  generateEnquiryReference,
  isValidEnquiryStatus,
  resolveWhatsAppPhone,
  sanitizeExternalUrl,
  summarizeConfiguredPricingGuide,
  validateAustralianPhone,
  validateEmail,
  validateMelbournePostcode,
} from './validation';

test('validateEmail accepts valid Australian and international emails and rejects invalid ones', () => {
  assert.equal(validateEmail('olivia.smith@melbourne.com.au').valid, true);
  assert.equal(validateEmail('').valid, false);
  assert.equal(validateEmail('not-an-email').valid, false);
});

test('validateAustralianPhone validates AU mobile and Melbourne landline formats', () => {
  assert.equal(validateAustralianPhone('0412 345 678').valid, true);
  assert.equal(validateAustralianPhone('+61 412 345 678').valid, true);
  assert.equal(validateAustralianPhone('03 9123 4567').valid, true);
  assert.equal(validateAustralianPhone('12345').valid, false);
  assert.equal(validateAustralianPhone('').valid, false);
});

test('validateMelbournePostcode validates 4-digit Victorian postcodes', () => {
  assert.equal(validateMelbournePostcode('3000').valid, true);
  assert.equal(validateMelbournePostcode('3141').valid, true);
  assert.equal(validateMelbournePostcode('2000').valid, false);
  assert.equal(validateMelbournePostcode('300').valid, false);
});

test('generateEnquiryReference creates deterministic reference format', () => {
  const ref = generateEnquiryReference(new Date('2026-11-24T00:00:00Z'), 'AB12');
  assert.equal(ref, 'SC-202611-AB12');
});

test('sanitizeExternalUrl blocks javascript and data URIs', () => {
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeExternalUrl('data:text/html,hi'), '');
  assert.equal(sanitizeExternalUrl('https://shinecraft.com.au/quote'), 'https://shinecraft.com.au/quote');
  assert.equal(sanitizeExternalUrl('/services/carpet-cleaning-melbourne'), '/services/carpet-cleaning-melbourne');
});

test('buildWhatsAppQuoteUrl returns null when business phone is unconfigured and builds wa.me link when set', () => {
  assert.equal(buildWhatsAppQuoteUrl('', { services: ['Carpet Cleaning'] }), null);
  const url = buildWhatsAppQuoteUrl('0412 345 678', {
    services: ['Carpet Cleaning Melbourne'],
    suburb: 'Southbank',
    postcode: '3006',
    customMessage: 'Need quote for 2 bedrooms',
  });
  assert.ok(url && url.startsWith('https://wa.me/61412345678?text='));
  assert.ok(url.includes(encodeURIComponent('Need quote for 2 bedrooms')));

  const intlUrl = buildWhatsAppQuoteUrl('+61 400 123 456', { services: [] });
  assert.ok(intlUrl && intlUrl.startsWith('https://wa.me/61400123456?text='));
});

test('resolveWhatsAppPhone prefers WHATSAPP_ADMIN_PHONE and falls back to officialPhone', () => {
  assert.equal(resolveWhatsAppPhone('+61411222333', '0499888777'), '+61411222333');
  assert.equal(resolveWhatsAppPhone('   ', '0499888777'), '0499888777');
  assert.equal(resolveWhatsAppPhone(undefined, null), '');
});

test('summarizeConfiguredPricingGuide respects unconfigured quotation-only rules', () => {
  const unconfigured = summarizeConfiguredPricingGuide([
    { serviceTitle: 'Carpet Cleaning', guideFromAud: null, guideToAud: null },
  ]);
  assert.equal(unconfigured.hasConfiguredPrices, false);
  assert.equal(formatAud(null), 'Quote on review');

  const configured = summarizeConfiguredPricingGuide([
    { serviceTitle: 'Carpet Cleaning', guideFromAud: 180, guideToAud: 240 },
    { serviceTitle: 'Window Cleaning', guideFromAud: 120, guideToAud: 160 },
  ]);
  assert.equal(configured.hasConfiguredPrices, true);
  assert.equal(configured.minTotal, 300);
  assert.equal(configured.maxTotal, 400);
});

test('isValidEnquiryStatus verifies allowed workflow statuses', () => {
  assert.equal(isValidEnquiryStatus('pending'), true);
  assert.equal(isValidEnquiryStatus('quoted'), true);
  assert.equal(isValidEnquiryStatus('completed'), true);
  assert.equal(isValidEnquiryStatus('invalid_status'), false);
});
