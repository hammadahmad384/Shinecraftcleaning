import { count, eq, inArray } from 'drizzle-orm';
import { db } from './index.ts';
import {
  adminUsers,
  businessSettings,
  integrationSettings,
  pricingRules,
  serviceAreas,
  services,
} from './schema.ts';
import {
  INITIAL_INTEGRATIONS,
  INITIAL_LOCATIONS,
  INITIAL_SERVICES,
} from '../data/melbourneSeed.ts';

let seedPromise: Promise<void> | null = null;

const DEPRECATED_SERVICE_SLUGS = [
  'airbnb-cleaning-melbourne',
  'end-of-lease-cleaning-melbourne',
  'deep-cleaning-melbourne',
  'commercial-cleaning-melbourne',
];

async function runSeed() {
  // 1. Business settings singleton
  const [{ value: settingsCount }] = await db
    .select({ value: count() })
    .from(businessSettings);
  if (settingsCount === 0) {
    await db.insert(businessSettings).values({
      businessName: 'ShineCraft',
      tagline: 'A Cleaner Space. A Brighter Life.',
      country: 'Australia',
      state: 'Victoria',
      city: 'Melbourne',
      currency: 'AUD',
      language: 'en-AU',
      timezone: 'Australia/Melbourne',
      revealAnimationEnabled: true,
    });
  }

  // 2. Services (upsert-safe by slug, sync built-in image assets, category & sort order)
  for (const svc of INITIAL_SERVICES) {
    await db
      .insert(services)
      .values(svc)
      .onConflictDoNothing({ target: services.slug });

    const [existingSvc] = await db
      .select({
        id: services.id,
        imageUrl: services.imageUrl,
        sortOrder: services.sortOrder,
        category: services.category,
        shortDescription: services.shortDescription,
        fullDescription: services.fullDescription,
        seoDescription: services.seoDescription,
      })
      .from(services)
      .where(eq(services.slug, svc.slug));

    if (existingSvc) {
      const updates: Partial<typeof services.$inferInsert> = {};
      if (
        existingSvc.imageUrl.startsWith('/src/assets/images/') &&
        existingSvc.imageUrl !== svc.imageUrl
      ) {
        updates.imageUrl = svc.imageUrl;
      }
      if (existingSvc.sortOrder !== svc.sortOrder) {
        updates.sortOrder = svc.sortOrder;
      }
      if (existingSvc.category !== svc.category) {
        updates.category = svc.category;
      }
      const staleServiceCopyRegex =
        /residential|commercial|end[- ]of[- ]lease|vacate|deep[- ]clean/i;
      if (
        staleServiceCopyRegex.test(existingSvc.shortDescription || '') ||
        staleServiceCopyRegex.test(existingSvc.fullDescription || '') ||
        staleServiceCopyRegex.test(existingSvc.seoDescription || '')
      ) {
        updates.shortDescription = svc.shortDescription;
        updates.fullDescription = svc.fullDescription;
        updates.benefits = svc.benefits;
        updates.inclusions = svc.inclusions;
        updates.faqs = svc.faqs;
        updates.seoTitle = svc.seoTitle;
        updates.seoDescription = svc.seoDescription;
      }
      if (Object.keys(updates).length > 0) {
        await db.update(services).set(updates).where(eq(services.id, existingSvc.id));
      }
    }
  }

  // 2b. Remove deprecated services & scrub stale service_areas references/copy
  await db.delete(services).where(inArray(services.slug, DEPRECATED_SERVICE_SLUGS));

  const existingAreas = await db.select().from(serviceAreas);
  const seedAreaBySlug = new Map(INITIAL_LOCATIONS.map((loc) => [loc.slug, loc]));
  const deprecatedCopyRegex =
    /airbnb|short[- ]stay|end[- ]of[- ]lease|vacate|deep[- ]clean|commercial|residential/i;

  for (const area of existingAreas) {
    const recommended = area.recommendedServiceSlugs || [];
    const hasStaleSlug = recommended.some((slug) =>
      DEPRECATED_SERVICE_SLUGS.includes(slug)
    );
    const hasStaleCopy =
      deprecatedCopyRegex.test(area.introText || '') ||
      deprecatedCopyRegex.test(area.propertyConsiderations || '') ||
      deprecatedCopyRegex.test(area.seoDescription || '') ||
      deprecatedCopyRegex.test(JSON.stringify(area.faqs || []));

    if (hasStaleSlug || hasStaleCopy) {
      const cleanSeed = seedAreaBySlug.get(area.slug);
      if (cleanSeed) {
        await db
          .update(serviceAreas)
          .set({
            introText: cleanSeed.introText,
            propertyConsiderations: cleanSeed.propertyConsiderations,
            recommendedServiceSlugs: cleanSeed.recommendedServiceSlugs,
            faqs: cleanSeed.faqs,
            seoTitle: cleanSeed.seoTitle,
            seoDescription: cleanSeed.seoDescription,
          })
          .where(eq(serviceAreas.id, area.id));
      } else if (hasStaleSlug) {
        await db
          .update(serviceAreas)
          .set({
            recommendedServiceSlugs: recommended.filter(
              (s) => !DEPRECATED_SERVICE_SLUGS.includes(s)
            ),
          })
          .where(eq(serviceAreas.id, area.id));
      }
    }
  }

  // 3. Melbourne service areas
  for (const area of INITIAL_LOCATIONS) {
    await db
      .insert(serviceAreas)
      .values(area)
      .onConflictDoNothing({ target: serviceAreas.slug });
  }

  // 4. Configurable pricing rules (ensure every active service has a default rule without overwriting custom rates)
  const allServices = await db.select().from(services);
  const existingRules = await db
    .select({ serviceId: pricingRules.serviceId })
    .from(pricingRules);
  const existingRuleServiceIds = new Set(
    existingRules.map((r) => r.serviceId).filter((id): id is string => Boolean(id))
  );

  for (const svc of allServices) {
    if (!existingRuleServiceIds.has(svc.id)) {
      await db.insert(pricingRules).values({
        serviceId: svc.id,
        ruleName: `${svc.shortTitle} — Tailored Quotation`,
        unitType: 'quotation',
        pricingNote:
          'Quoted individually based on property size, room count, surface condition, and requested inclusions. Configure guide rates in Admin > Pricing.',
        guideFromAud: null,
        guideToAud: null,
        recurringDiscountNote:
          svc.slug === 'house-cleaning-melbourne' ||
          svc.slug === 'office-cleaning-melbourne'
            ? 'Recurring weekly, fortnightly, or multi-visit schedules available on request.'
            : '',
        isActive: true,
      });
    }
  }

  // 5. Integration settings
  for (const item of INITIAL_INTEGRATIONS) {
    const isWhatsAppConfigured =
      item.providerKey === 'whatsapp_cloud' &&
      Boolean(process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);
    const isEmailConfigured =
      item.providerKey === 'transactional_email' &&
      Boolean(process.env.RESEND_API_KEY && process.env.TRANSACTIONAL_EMAIL_FROM);
    const isGa4Configured =
      item.providerKey === 'ga4' && Boolean(process.env.VITE_GA4_MEASUREMENT_ID);

    const existing = await db
      .select()
      .from(integrationSettings)
      .where(eq(integrationSettings.providerKey, item.providerKey));

    if (existing.length === 0) {
      await db.insert(integrationSettings).values({
        providerKey: item.providerKey,
        displayName: item.displayName,
        isEnabled: isWhatsAppConfigured || isEmailConfigured || isGa4Configured || item.isEnabled,
        publicConfig: item.publicConfig,
      });
    }
  }

  // 6. Optional configured owner admin email
  const ownerEmail = (process.env.OWNER_ADMIN_EMAIL || '').trim().toLowerCase();
  if (ownerEmail) {
    await db
      .insert(adminUsers)
      .values({
        email: ownerEmail,
        role: 'super_admin',
        isActive: true,
      })
      .onConflictDoNothing({ target: adminUsers.email });
  }
}

export async function ensureSeedData(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}
