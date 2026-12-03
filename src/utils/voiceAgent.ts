export interface VoiceCatalogServiceSummary {
  slug: string;
  title: string;
  category: string;
  shortDescription: string;
}

export interface VoiceCatalogLocationSummary {
  slug: string;
  suburb: string;
  postcode: string;
  region: string;
}

export interface VoiceCatalogPricingSummary {
  ruleName: string;
  unitType: string;
  pricingNote: string;
  guideFromAud: string | null;
  guideToAud: string | null;
  recurringDiscountNote: string | null;
}

export interface VoiceCatalogContext {
  businessName: string;
  officialPhone?: string | null;
  businessEmail?: string | null;
  openingHours?: Record<string, string> | null;
  services: VoiceCatalogServiceSummary[];
  locations: VoiceCatalogLocationSummary[];
  pricingRules: VoiceCatalogPricingSummary[];
}

export interface QuotePrefillPayload {
  type: 'quote_prefill';
  url: string;
  intent: 'quote' | 'booking';
  serviceTitle?: string;
  suburb?: string;
  postcode?: string;
  summary: string;
}

export type VoiceServerMessage =
  | { type: 'ready'; voiceName: string; model: string }
  | { type: 'audio'; data: string }
  | { type: 'input_transcript'; text: string }
  | { type: 'output_transcript'; text: string }
  | { type: 'turn_complete' }
  | { type: 'interrupted' }
  | QuotePrefillPayload
  | { type: 'error'; code: string; message: string };

export type VoiceClientMessage =
  | { type: 'audio'; data: string }
  | { type: 'text'; text: string }
  | { type: 'stop' };

function encodeUint8ToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString('base64');
  }
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function decodeBase64ToUint8(base64: string): Uint8Array {
  if (typeof Buffer !== 'undefined') {
    const buf = Buffer.from(base64, 'base64');
    return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Linearly resamples captured mono Float32 samples to targetSampleRate (default 16000 Hz)
 * and encodes as 16-bit signed little-endian PCM base64 for Gemini Live API input.
 */
export function downsampleAndEncodePcm16(
  samples: Float32Array,
  sourceSampleRate: number,
  targetSampleRate = 16000
): string {
  if (samples.length === 0) return '';
  const safeSourceRate = sourceSampleRate > 0 ? sourceSampleRate : targetSampleRate;

  let resampled: Float32Array;
  if (safeSourceRate === targetSampleRate) {
    resampled = samples;
  } else {
    const ratio = safeSourceRate / targetSampleRate;
    const outputLength = Math.max(1, Math.floor(samples.length / ratio));
    resampled = new Float32Array(outputLength);
    for (let i = 0; i < outputLength; i++) {
      const exactIndex = i * ratio;
      const lowIndex = Math.floor(exactIndex);
      const highIndex = Math.min(samples.length - 1, lowIndex + 1);
      const frac = exactIndex - lowIndex;
      resampled[i] = samples[lowIndex] * (1 - frac) + samples[highIndex] * frac;
    }
  }

  const buffer = new ArrayBuffer(resampled.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < resampled.length; i++) {
    const clamped = Math.max(-1, Math.min(1, resampled[i]));
    const int16 = clamped < 0 ? Math.round(clamped * 0x8000) : Math.round(clamped * 0x7fff);
    view.setInt16(i * 2, int16, true);
  }

  return encodeUint8ToBase64(new Uint8Array(buffer));
}

/**
 * Decodes 16-bit signed little-endian PCM base64 (24kHz Gemini Live output)
 * into normalized mono Float32 samples in [-1, 1].
 */
export function decodePcm24Base64ToFloat32(base64: string): Float32Array {
  if (!base64) return new Float32Array(0);
  const bytes = decodeBase64ToUint8(base64);
  const sampleCount = Math.floor(bytes.byteLength / 2);
  const output = new Float32Array(sampleCount);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  for (let i = 0; i < sampleCount; i++) {
    const int16 = view.getInt16(i * 2, true);
    output[i] = int16 / 32768;
  }
  return output;
}

/**
 * Computes clamped RMS amplitude [0, 1] for visualizer bars without triggering React state churn.
 */
export function computeRmsLevel(samples: Float32Array): number {
  if (samples.length === 0) return 0;
  let sumSquares = 0;
  for (let i = 0; i < samples.length; i++) {
    sumSquares += samples[i] * samples[i];
  }
  return Math.min(1, Math.sqrt(sumSquares / samples.length));
}

export function buildQuotePrefillUrl(params: {
  intent?: 'quote' | 'booking';
  serviceSlug?: string;
  suburb?: string;
  postcode?: string;
}): string {
  const basePath = params.intent === 'booking' ? '/book-a-cleaning' : '/request-a-quote';
  const search = new URLSearchParams();
  if (params.serviceSlug && /^[a-z0-9-]+$/i.test(params.serviceSlug.trim())) {
    search.set('service', params.serviceSlug.trim());
  }
  if (params.suburb && params.suburb.trim()) {
    search.set('suburb', params.suburb.trim().slice(0, 60));
  }
  if (params.postcode && /^\d{4}$/.test(params.postcode.trim())) {
    search.set('postcode', params.postcode.trim());
  }
  const qs = search.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function parseVoiceServerMessage(raw: string): VoiceServerMessage | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed.type !== 'string') return null;
    switch (parsed.type) {
      case 'ready':
        return {
          type: 'ready',
          voiceName: String(parsed.voiceName || 'Kore'),
          model: String(parsed.model || 'gemini-3.8-live'),
        };
      case 'audio':
        if (typeof parsed.data !== 'string' || !parsed.data) return null;
        return { type: 'audio', data: parsed.data };
      case 'input_transcript':
        return { type: 'input_transcript', text: String(parsed.text || '') };
      case 'output_transcript':
        return { type: 'output_transcript', text: String(parsed.text || '') };
      case 'turn_complete':
        return { type: 'turn_complete' };
      case 'interrupted':
        return { type: 'interrupted' };
      case 'quote_prefill':
        return {
          type: 'quote_prefill',
          url: String(parsed.url || '/request-a-quote'),
          intent: parsed.intent === 'booking' ? 'booking' : 'quote',
          serviceTitle: parsed.serviceTitle ? String(parsed.serviceTitle) : undefined,
          suburb: parsed.suburb ? String(parsed.suburb) : undefined,
          postcode: parsed.postcode ? String(parsed.postcode) : undefined,
          summary: String(parsed.summary || 'Ready to continue your quote request'),
        };
      case 'error':
        return {
          type: 'error',
          code: String(parsed.code || 'VOICE_ERROR'),
          message: String(parsed.message || 'Voice assistant connection error.'),
        };
      default:
        return null;
    }
  } catch {
    return null;
  }
}

export function buildShineCraftVoiceSystemInstruction(context: VoiceCatalogContext): string {
  const serviceLines = context.services
    .map((s) => `- ${s.title} (slug: ${s.slug}, category: ${s.category}): ${s.shortDescription}`)
    .join('\n');

  const suburbLines = context.locations
    .map((l) => `${l.suburb} (${l.postcode}, ${l.region})`)
    .join('; ');

  const pricingLines = context.pricingRules
    .map((rule) => {
      const range =
        rule.guideFromAud && rule.guideToAud
          ? `$${rule.guideFromAud}–$${rule.guideToAud} AUD`
          : rule.guideFromAud
            ? `from $${rule.guideFromAud} AUD`
            : 'Custom quotation upon scope review';
      const recurring = rule.recurringDiscountNote ? ` | ${rule.recurringDiscountNote}` : '';
      return `- ${rule.ruleName} (${rule.unitType}): ${range}. ${rule.pricingNote}${recurring}`;
    })
    .join('\n');

  const hoursSummary = context.openingHours
    ? Object.entries(context.openingHours)
        .map(([day, hrs]) => `${day}: ${hrs}`)
        .join(', ')
    : 'Mon–Fri 07:30–18:30, Sat 08:00–17:00, Sun by appointment';

  const contactBits = [
    context.officialPhone ? `Phone: ${context.officialPhone}` : null,
    context.businessEmail ? `Email: ${context.businessEmail}` : null,
  ]
    .filter(Boolean)
    .join(' | ');

  return [
    `You are the official Voice Concierge for ${context.businessName}, a premium carpet, couch, rug, upholstery, and property cleaning specialist operating across Melbourne, Victoria, Australia.`,
    `Tone & Style: Warm, calm, trustworthy Australian English. Keep each spoken reply concise and conversational (1 to 3 crisp sentences) so callers can respond naturally.`,
    `Strict Accuracy Rules:`,
    `1. Only quote prices, ranges, or inclusions that appear in the live Pricing Guidelines below. Most ShineCraft jobs are quoted individually in AUD upon reviewing property size, access, and inclusions—never invent flat prices or unconfigured discounts.`,
    `2. Never invent phone numbers, emails, or guarantees not listed below.${contactBits ? ` Verified contact details: ${contactBits}.` : ' If asked for direct contact details not configured, guide the visitor to the online quote/contact form.'}`,
    `3. Operating hours (Melbourne AEST/AEDT): ${hoursSummary}.`,
    `4. When a visitor mentions a Melbourne suburb or 4-digit postcode, call checkMelbourneSuburbCoverage to confirm coverage accurately.`,
    `5. When a visitor is ready to request a quote or book a clean, call prepareQuoteRedirect with their chosen service, suburb, postcode, and whether they want a quote or booking so a direct pre-filled button appears in their screen.`,
    ``,
    `Active Services:\n${serviceLines || '- Carpet, couch, rug, upholstery, and property cleaning in Melbourne'}`,
    ``,
    `Featured Melbourne Suburbs:\n${suburbLines || 'Melbourne Metro postcodes 3000–3207 and wider Victoria 3000–3999'}`,
    ``,
    `Pricing Guidelines (AUD):\n${pricingLines || '- All cleans are individually quoted in AUD after reviewing bedrooms, bathrooms, property condition, and requested inclusions.'}`,
  ].join('\n');
}
