import { count, eq } from 'drizzle-orm';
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

  // 2. Services (upsert-safe by slug, and sync built-in image assets)
  for (const svc of INITIAL_SERVICES) {
    await db
      .insert(services)
      .values(svc)
      .onConflictDoNothing({ target: services.slug });

    const [existingSvc] = await db
      .select({ id: services.id, imageUrl: services.imageUrl })
      .from(services)
      .where(eq(services.slug, svc.slug));

    if (
      existingSvc &&
      existingSvc.imageUrl.startsWith('/src/assets/images/') &&
      existingSvc.imageUrl !== svc.imageUrl
    ) {
      await db
        .update(services)
        .set({ imageUrl: svc.imageUrl })
        .where(eq(services.id, existingSvc.id));
    }
  }

  // 2b. Ensure deprecated airbnb-cleaning-melbourne service & stale Airbnb copy in service_areas are removed
  await db.delete(services).where(eq(services.slug, 'airbnb-cleaning-melbourne'));
  const existingAreas = await db.select().from(serviceAreas);
  const seedAreaBySlug = new Map(INITIAL_LOCATIONS.map((loc) => [loc.slug, loc]));
  const airbnbRegex = /airbnb|short[- ]stay/i;

  for (const area of existingAreas) {
    const hasStaleSlug = (area.recommendedServiceSlugs || []).includes('airbnb-cleaning-melbourne');
    const hasStaleCopy =
      airbnbRegex.test(area.introText || '') ||
      airbnbRegex.test(area.propertyConsiderations || '') ||
      airbnbRegex.test(area.seoDescription || '') ||
      airbnbRegex.test(JSON.stringify(area.faqs || []));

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
            recommendedServiceSlugs: (area.recommendedServiceSlugs || []).filter(
              (s) => s !== 'airbnb-cleaning-melbourne'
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

  // 4. Configurable pricing rules (quotation-based by default, no fabricated fixed prices)
  const [{ value: ruleCount }] = await db
    .select({ value: count() })
    .from(pricingRules);
  if (ruleCount === 0) {
    const allServices = await db.select().from(services);
    for (const svc of allServices) {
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
            ? 'Recurring weekly, fortnightly, or multi-property schedules available on request.'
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
