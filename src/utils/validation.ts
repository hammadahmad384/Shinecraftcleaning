export interface ValidationResult {
  valid: boolean;
  message?: string;
}

export function validateEmail(email: string): ValidationResult {
  const trimmed = email.trim();
  if (!trimmed) {
    return { valid: false, message: 'Email address is required.' };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return { valid: false, message: 'Please enter a valid email address.' };
  }
  return { valid: true };
}

export function validateAustralianPhone(phone: string): ValidationResult {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  if (!cleaned) {
    return { valid: false, message: 'Australian phone number is required.' };
  }
  // Matches 04XXXXXXXX, +614XXXXXXXX, 03XXXXXXXX, +613XXXXXXXX, 1300XXXXXX, 1800XXXXXX
  const auRegex = /^(?:\+?61|0)[23478]\d{8}$|^(?:1300|1800)\d{6}$/;
  if (!auRegex.test(cleaned)) {
    return {
      valid: false,
      message: 'Please enter a valid Australian mobile (e.g. 0412 345 678) or landline.',
    };
  }
  return { valid: true };
}

export function normalizeAustralianPhoneE164(phone: string): string {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+')) return cleaned.slice(1);
  if (cleaned.startsWith('61')) return cleaned;
  if (cleaned.startsWith('0')) return `61${cleaned.slice(1)}`;
  return cleaned;
}

export function resolveWhatsAppPhone(
  envAdminPhone: string | null | undefined,
  officialPhone?: string | null | undefined
): string {
  const fromEnv = (envAdminPhone || '').trim();
  if (fromEnv) return fromEnv;
  return (officialPhone || '').trim();
}

export function validateMelbournePostcode(postcode: string): ValidationResult {
  const trimmed = postcode.trim();
  if (!/^\d{4}$/.test(trimmed)) {
    return { valid: false, message: 'Enter a 4-digit Victorian postcode (e.g. 3000).' };
  }
  const code = Number(trimmed);
  if (code < 3000 || code > 3999) {
    return {
      valid: false,
      message: 'ShineCraft currently operates across Melbourne & Victoria (postcodes 3000–3999).',
    };
  }
  return { valid: true };
}

export function generateEnquiryReference(now: Date = new Date(), randomSuffix?: string): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const suffix =
    randomSuffix ||
    Math.random().toString(36).substring(2, 6).toUpperCase();
  return `SC-${year}${month}-${suffix}`;
}

export function sanitizeExternalUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
      return trimmed;
    }
    return '';
  }
}

export function formatAud(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined || amount === '') {
    return 'Quote on review';
  }
  const num = typeof amount === 'string' ? Number(amount) : amount;
  if (!Number.isFinite(num)) {
    return 'Quote on review';
  }
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num);
}

export function buildWhatsAppQuoteUrl(
  officialPhone: string | null | undefined,
  payload: {
    services: string[];
    suburb?: string;
    postcode?: string;
    propertyType?: string;
    preferredDate?: string;
    customMessage?: string;
  }
): string | null {
  if (!officialPhone || !officialPhone.trim()) {
    return null;
  }
  const e164 = normalizeAustralianPhoneE164(officialPhone);
  if (!/^\d{9,15}$/.test(e164)) {
    return null;
  }
  const lines = [
    'Hello ShineCraft Melbourne,',
    payload.services.length
      ? `I would like a quotation for: ${payload.services.join(', ')}.`
      : 'I would like to make a cleaning inquiry.',
  ];
  if (payload.propertyType) {
    lines.push(`Property type: ${payload.propertyType}`);
  }
  if (payload.suburb || payload.postcode) {
    lines.push(`Location: ${[payload.suburb, payload.postcode].filter(Boolean).join(' ')}`);
  }
  if (payload.preferredDate) {
    lines.push(`Preferred date: ${payload.preferredDate}`);
  }
  if (payload.customMessage && payload.customMessage.trim()) {
    lines.push(`Message: ${payload.customMessage.trim()}`);
  }
  return `https://wa.me/${e164}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export interface PricingRuleInput {
  serviceTitle: string;
  guideFromAud: string | number | null;
  guideToAud: string | number | null;
}

export function summarizeConfiguredPricingGuide(
  rules: PricingRuleInput[]
): { hasConfiguredPrices: boolean; minTotal: number; maxTotal: number } {
  let hasConfiguredPrices = false;
  let minTotal = 0;
  let maxTotal = 0;
  for (const rule of rules) {
    const low = rule.guideFromAud !== null && rule.guideFromAud !== '' ? Number(rule.guideFromAud) : NaN;
    const high = rule.guideToAud !== null && rule.guideToAud !== '' ? Number(rule.guideToAud) : NaN;
    if (Number.isFinite(low) && low > 0) {
      hasConfiguredPrices = true;
      minTotal += low;
      maxTotal += Number.isFinite(high) && high >= low ? high : low;
    }
  }
  return { hasConfiguredPrices, minTotal, maxTotal };
}

export const ENQUIRY_STATUSES = [
  'pending',
  'contacted',
  'quoted',
  'confirmed',
  'in_progress',
  'completed',
  'cancelled',
] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export function isValidEnquiryStatus(status: string): status is EnquiryStatus {
  return (ENQUIRY_STATUSES as readonly string[]).includes(status);
}
