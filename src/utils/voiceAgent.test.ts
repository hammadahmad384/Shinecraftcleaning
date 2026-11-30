import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildQuotePrefillUrl,
  buildShineCraftVoiceSystemInstruction,
  computeRmsLevel,
  decodePcm24Base64ToFloat32,
  downsampleAndEncodePcm16,
  parseVoiceServerMessage,
} from './voiceAgent.ts';

test('downsampleAndEncodePcm16 encodes 16kHz mono float32 and round-trips cleanly', () => {
  const input = new Float32Array([0, 0.5, -0.5, 1.0, -1.0]);
  const b64 = downsampleAndEncodePcm16(input, 16000, 16000);
  assert.ok(b64.length > 0);

  const decoded = decodePcm24Base64ToFloat32(b64);
  assert.equal(decoded.length, input.length);
  assert.ok(Math.abs(decoded[0] - 0) < 0.001);
  assert.ok(Math.abs(decoded[1] - 0.5) < 0.001);
  assert.ok(Math.abs(decoded[2] + 0.5) < 0.001);
  assert.ok(decoded[3] > 0.99);
  assert.ok(decoded[4] <= -0.999);
});

test('downsampleAndEncodePcm16 downsamples 48kHz audio by 3x to 16kHz', () => {
  const input = new Float32Array(480);
  for (let i = 0; i < input.length; i++) {
    input[i] = Math.sin((2 * Math.PI * 440 * i) / 48000) * 0.6;
  }
  const b64 = downsampleAndEncodePcm16(input, 48000, 16000);
  const decoded = decodePcm24Base64ToFloat32(b64);
  assert.equal(decoded.length, 160);
});

test('computeRmsLevel clamps to [0, 1] and handles silence', () => {
  assert.equal(computeRmsLevel(new Float32Array(0)), 0);
  assert.equal(computeRmsLevel(new Float32Array([0, 0, 0])), 0);
  assert.equal(computeRmsLevel(new Float32Array([2, -2])), 1);
  const half = computeRmsLevel(new Float32Array([0.5, -0.5, 0.5, -0.5]));
  assert.ok(Math.abs(half - 0.5) < 0.001);
});

test('buildQuotePrefillUrl formats quote and booking routes safely', () => {
  assert.equal(
    buildQuotePrefillUrl({
      intent: 'quote',
      serviceSlug: 'end-of-lease-cleaning-melbourne',
      suburb: 'Southbank',
      postcode: '3006',
    }),
    '/request-a-quote?service=end-of-lease-cleaning-melbourne&suburb=Southbank&postcode=3006'
  );
  assert.equal(
    buildQuotePrefillUrl({
      intent: 'booking',
      serviceSlug: 'invalid/slug!',
      postcode: 'abc',
    }),
    '/book-a-cleaning'
  );
});

test('parseVoiceServerMessage validates known payloads and rejects malformed input', () => {
  assert.equal(parseVoiceServerMessage('not json'), null);
  assert.equal(parseVoiceServerMessage('{"type":"unknown"}'), null);
  assert.equal(parseVoiceServerMessage('{"type":"audio"}'), null);

  const ready = parseVoiceServerMessage('{"type":"ready","voiceName":"Kore","model":"gemini-3.8-live"}');
  assert.deepEqual(ready, { type: 'ready', voiceName: 'Kore', model: 'gemini-3.8-live' });

  const prefill = parseVoiceServerMessage(
    JSON.stringify({
      type: 'quote_prefill',
      url: '/request-a-quote?suburb=Richmond&postcode=3121',
      intent: 'quote',
      suburb: 'Richmond',
      postcode: '3121',
      summary: 'End of Lease quote in Richmond 3121',
    })
  );
  assert.equal(prefill?.type, 'quote_prefill');
  if (prefill?.type === 'quote_prefill') {
    assert.equal(prefill.suburb, 'Richmond');
  }
});

test('buildShineCraftVoiceSystemInstruction embeds live Melbourne services and AUD policy', () => {
  const prompt = buildShineCraftVoiceSystemInstruction({
    businessName: 'ShineCraft',
    officialPhone: '03 9000 0000',
    businessEmail: 'hello@shinecraft.com.au',
    openingHours: { monday: '07:30 - 18:30' },
    services: [
      {
        slug: 'house-cleaning-melbourne',
        title: 'House Cleaning Melbourne',
        category: 'residential',
        shortDescription: 'Recurring and deep residential cleans.',
      },
    ],
    locations: [
      { slug: 'southbank', suburb: 'Southbank', postcode: '3006', region: 'Inner City' },
    ],
    pricingRules: [
      {
        ruleName: 'Residential Clean',
        unitType: 'quotation',
        pricingNote: 'Custom quote based on bedrooms.',
        guideFromAud: null,
        guideToAud: null,
        recurringDiscountNote: null,
      },
    ],
  });

  assert.match(prompt, /ShineCraft/);
  assert.match(prompt, /House Cleaning Melbourne/);
  assert.match(prompt, /Southbank \(3006, Inner City\)/);
  assert.match(prompt, /AUD/);
  assert.match(prompt, /03 9000 0000/);
});
