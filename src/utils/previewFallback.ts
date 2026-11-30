import {
  INITIAL_INTEGRATIONS,
  INITIAL_LOCATIONS,
  INITIAL_SERVICES,
} from '../data/melbourneSeed.ts';
import type {
  BusinessSettings,
  PricingRuleItem,
  ServiceAreaItem,
  ServiceItem,
} from '../types/shinecraft.ts';
import { validateMelbournePostcode } from './validation.ts';

export function isDatabaseConfigured(
  env: Record<string, string | undefined> = process.env
): boolean {
  return Boolean(
    env.SQL_HOST?.trim() && env.SQL_USER?.trim() && env.SQL_DB_NAME?.trim()
  );
}

export function buildPreviewBusinessSettings(): BusinessSettings {
  return {
    id: 'preview-business-settings',
    businessName: 'ShineCraft',
    tagline: 'A Cleaner Space. A Brighter Life.',
    registeredBusinessName: null,
    abn: null,
    country: 'Australia',
    state: 'Victoria',
    city: 'Melbourne',
    currency: 'AUD',
    language: 'en-AU',
    timezone: 'Australia/Melbourne',
    officialPhone: null,
    businessEmail: null,
    businessAddress: null,
    openingHours: {},
    insuranceDetails: null,
    paymentMethods: [],
    cancellationPolicySummary: null,
    socialLinks: {},
    revealAnimationEnabled: true,
  };
}

export function buildPreviewServices(): ServiceItem[] {
  return INITIAL_SERVICES.map((svc) => ({
    id: `preview-svc-${svc.slug}`,
    slug: svc.slug,
    title: svc.title,
    shortTitle: svc.shortTitle,
    category: svc.category,
    shortDescription: svc.shortDescription,
    fullDescription: svc.fullDescription,
    benefits: [...svc.benefits],
    inclusions: [...svc.inclusions],
    faqs: svc.faqs.map((faq) => ({ ...faq })),
    imageUrl: svc.imageUrl,
    sortOrder: svc.sortOrder,
    isActive: true,
    isFeatured: svc.isFeatured,
    seoTitle: svc.seoTitle,
    seoDescription: svc.seoDescription,
  }));
}

export function buildPreviewLocations(): ServiceAreaItem[] {
  return INITIAL_LOCATIONS.map((area) => ({
    id: `preview-area-${area.slug}`,
    slug: area.slug,
    suburb: area.suburb,
    postcode: area.postcode,
    region: area.region,
    introText: area.introText,
    propertyConsiderations: area.propertyConsiderations,
    recommendedServiceSlugs: [...area.recommendedServiceSlugs],
    faqs: area.faqs.map((faq) => ({ ...faq })),
    isPublished: true,
    seoTitle: area.seoTitle,
    seoDescription: area.seoDescription,
    lat: area.lat,
    lng: area.lng,
  }));
}

export function buildPreviewPricingRules(
  previewServices: ServiceItem[] = buildPreviewServices()
): PricingRuleItem[] {
  return previewServices.map((svc) => ({
    id: `preview-rule-${svc.slug}`,
    serviceId: svc.id,
    ruleName: `${svc.shortTitle} — Tailored Quotation`,
    unitType: 'quotation',
    pricingNote:
      'Quoted individually based on property size, room count, surface condition, and requested inclusions.',
    guideFromAud: null,
    guideToAud: null,
    recurringDiscountNote:
      svc.slug === 'house-cleaning-melbourne' ||
      svc.slug === 'office-cleaning-melbourne'
        ? 'Recurring weekly, fortnightly, or multi-site schedules available on request.'
        : '',
    isActive: true,
  }));
}

export function buildStaticPreviewBootstrap(options?: {
  whatsappAdminPhone?: string;
}) {
  const services = buildPreviewServices();
  const locations = buildPreviewLocations();
  const pricingRules = buildPreviewPricingRules(services);

  const integrations: Record<
    string,
    { isEnabled: boolean; publicConfig: Record<string, string> }
  > = {};
  for (const item of INITIAL_INTEGRATIONS) {
    integrations[item.providerKey] = {
      isEnabled: item.isEnabled,
      publicConfig: { ...item.publicConfig },
    };
  }

  return {
    storageMode: 'preview_fallback' as const,
    businessSettings: buildPreviewBusinessSettings(),
    whatsappAdminPhone: (options?.whatsappAdminPhone || '').trim(),
    services,
    locations,
    pricingRules,
    reviews: [],
    integrations,
  };
}

export function buildFallbackSuburbCheck(rawPostcode: string) {
  const postcode = String(rawPostcode || '').trim();
  const validation = validateMelbournePostcode(postcode);
  if (!validation.valid) {
    return {
      status: 400 as const,
      body: { valid: false, message: validation.message, matchedAreas: [] },
    };
  }

  const matchedAreas = buildPreviewLocations()
    .filter((area) => area.postcode === postcode)
    .map((area) => ({
      id: area.id,
      slug: area.slug,
      suburb: area.suburb,
      postcode: area.postcode,
      region: area.region,
    }));

  return {
    status: 200 as const,
    body: {
      valid: true,
      isMelbourneMetro: Number(postcode) >= 3000 && Number(postcode) <= 3207,
      matchedAreas,
    },
  };
}

export function buildFallbackSitemapXml(baseUrl: string): string {
  const cleanBase = baseUrl.replace(/\/$/, '');
  const staticPaths = [
    '/',
    '/about',
    '/services',
    '/residential-cleaning',
    '/commercial-cleaning',
    '/pricing',
    '/locations',
    '/request-a-quote',
    '/book-a-cleaning',
    '/contact',
    '/faq',
    '/privacy-policy',
    '/terms-and-conditions',
    '/cancellation-policy',
  ];

  const urls = [
    ...staticPaths.map(
      (p) => `<url><loc>${cleanBase}${p}</loc><changefreq>weekly</changefreq></url>`
    ),
    ...INITIAL_SERVICES.map(
      (s) =>
        `<url><loc>${cleanBase}/services/${s.slug}</loc><changefreq>weekly</changefreq></url>`
    ),
    ...INITIAL_LOCATIONS.map(
      (a) =>
        `<url><loc>${cleanBase}/locations/${a.slug}</loc><changefreq>weekly</changefreq></url>`
    ),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`;
}

export function getVoiceFallbackCatalog() {
  const services = buildPreviewServices();
  const locations = buildPreviewLocations();
  const pricingRules = buildPreviewPricingRules(services);

  return {
    settings: null,
    services: services.map((s) => ({
      slug: s.slug,
      title: s.title,
      category: s.category,
      shortDescription: s.shortDescription,
    })),
    locations: locations.map((l) => ({
      slug: l.slug,
      suburb: l.suburb,
      postcode: l.postcode,
      region: l.region,
    })),
    pricingRules: pricingRules.map((p) => ({
      ruleName: p.ruleName,
      unitType: p.unitType,
      pricingNote: p.pricingNote,
      guideFromAud: p.guideFromAud,
      guideToAud: p.guideToAud,
      recurringDiscountNote: p.recurringDiscountNote || null,
    })),
  };
}
