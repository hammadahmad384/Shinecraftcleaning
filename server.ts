import 'dotenv/config';
import compression from 'compression';
import express from 'express';
import type { Request, Response } from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { WebSocketServer } from 'ws';
import { asc, desc, eq } from 'drizzle-orm';
import { db } from './src/db/index.ts';
import {
  adminUsers,
  bookings,
  bookingServices,
  businessSettings,
  customers,
  enquiries,
  integrationSettings,
  internalNotes,
  notifications,
  pricingRules,
  reviews,
  serviceAreas,
  services,
} from './src/db/schema.ts';
import { ensureSeedData } from './src/db/seed.ts';
import { requireAdmin } from './src/middleware/auth.ts';
import type { AuthRequest } from './src/middleware/auth.ts';
import {
  generateEnquiryReference,
  isValidEnquiryStatus,
  validateAustralianPhone,
  validateEmail,
  validateMelbournePostcode,
} from './src/utils/validation.ts';
import { dispatchWhatsAppAdminNotification } from './src/services/notifications.ts';
import {
  sendBookingConfirmationEmail,
  sendBookingUpdateEmail,
  sendCustomerEnquiryConfirmation,
  sendNewEnquiryNotification,
  sendQuotationResponseEmail,
} from './src/services/emailService.ts';
import { handleVoiceAgentConnection } from './src/services/voiceAgent.ts';
import {
  buildFallbackSitemapXml,
  buildFallbackSuburbCheck,
  buildStaticPreviewBootstrap,
  isDatabaseConfigured,
} from './src/utils/previewFallback.ts';
import {
  DEFAULT_PRIMARY_BRAND_COLOR,
  getPresetNameForHex,
  normalizeHexColor,
  THEME_CUSTOMIZER_PROVIDER_KEY,
} from './src/utils/themeCustomizer.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.set('trust proxy', 1);
app.use(compression({ threshold: 1024 }));
app.use(express.json({ limit: '1mb' }));

// Short-lived in-memory bootstrap cache invalidated on admin/review mutations
const BOOTSTRAP_CACHE_TTL_MS = 30_000;
let bootstrapCache: { payload: unknown; expiresAt: number } | null = null;

function invalidateBootstrapCache() {
  bootstrapCache = null;
}

app.use((req, res, next) => {
  if (
    req.method !== 'GET' &&
    req.method !== 'HEAD' &&
    (req.path.startsWith('/api/admin/') || req.path === '/api/reviews/submit')
  ) {
    res.on('finish', () => {
      if (res.statusCode < 400) {
        invalidateBootstrapCache();
      }
    });
  }
  next();
});

// Simple in-memory rate limiter for public lead submission endpoints
const submissionWindowMs = 10 * 60 * 1000;
const submissionMax = 20;
const ipHits = new Map<string, number[]>();

function rateLimitPublicSubmissions(req: Request, res: Response, next: () => void) {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const timestamps = (ipHits.get(ip) || []).filter((t) => now - t < submissionWindowMs);
  if (timestamps.length >= submissionMax) {
    return res.status(429).json({
      error: 'Too many requests from this network. Please wait a few minutes before submitting again.',
    });
  }
  timestamps.push(now);
  ipHits.set(ip, timestamps);
  next();
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timezone: 'Australia/Melbourne' });
});

app.get('/api/voice-agent/status', (_req, res) => {
  res.json({
    configured: Boolean((process.env.GEMINI_API_KEY || '').trim()),
    model: 'gemini-3.8-live',
  });
});

function resolveBaseUrl(req: Request): string {
  const configured = (process.env.APP_URL || '').trim();
  if (configured && configured !== 'MY_APP_URL') {
    return configured.replace(/\/$/, '');
  }
  return `${req.protocol}://${req.get('host')}`;
}

// Dynamic XML Sitemap
app.get('/sitemap.xml', async (req, res) => {
  const baseUrl = resolveBaseUrl(req);
  if (!isDatabaseConfigured(process.env)) {
    res.setHeader('Content-Type', 'application/xml');
    return res.send(buildFallbackSitemapXml(baseUrl));
  }

  try {
    await ensureSeedData();
    const activeServices = await db
      .select({ slug: services.slug, updatedAt: services.updatedAt })
      .from(services)
      .where(eq(services.isActive, true));

    const publishedAreas = await db
      .select({ slug: serviceAreas.slug, updatedAt: serviceAreas.updatedAt })
      .from(serviceAreas)
      .where(eq(serviceAreas.isPublished, true));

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
      ...staticPaths.map((p) => `<url><loc>${baseUrl}${p}</loc><changefreq>weekly</changefreq></url>`),
      ...activeServices.map(
        (s) =>
          `<url><loc>${baseUrl}/services/${s.slug}</loc><lastmod>${s.updatedAt.toISOString().split('T')[0]}</lastmod><changefreq>weekly</changefreq></url>`
      ),
      ...publishedAreas.map(
        (a) =>
          `<url><loc>${baseUrl}/locations/${a.slug}</loc><lastmod>${a.updatedAt.toISOString().split('T')[0]}</lastmod><changefreq>weekly</changefreq></url>`
      ),
    ];

    res.setHeader('Content-Type', 'application/xml');
    res.send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`
    );
  } catch (error) {
    console.warn('Sitemap DB query failed, serving static preview sitemap:', error);
    res.setHeader('Content-Type', 'application/xml');
    res.send(buildFallbackSitemapXml(baseUrl));
  }
});

// Public bootstrap data
app.get('/api/public/bootstrap', async (_req, res) => {
  const whatsappAdminPhone = (process.env.WHATSAPP_ADMIN_PHONE || '').trim();
  if (!isDatabaseConfigured(process.env)) {
    return res.json(buildStaticPreviewBootstrap({ whatsappAdminPhone }));
  }

  const now = Date.now();
  if (bootstrapCache && now < bootstrapCache.expiresAt) {
    return res.json(bootstrapCache.payload);
  }

  try {
    await ensureSeedData();
    const [
      settingsRows,
      activeServices,
      publishedLocations,
      rules,
      publishedReviews,
      integrations,
    ] = await Promise.all([
      db.select().from(businessSettings).limit(1),
      db
        .select()
        .from(services)
        .where(eq(services.isActive, true))
        .orderBy(asc(services.sortOrder), asc(services.title)),
      db
        .select()
        .from(serviceAreas)
        .where(eq(serviceAreas.isPublished, true))
        .orderBy(asc(serviceAreas.suburb)),
      db
        .select()
        .from(pricingRules)
        .where(eq(pricingRules.isActive, true)),
      db
        .select()
        .from(reviews)
        .where(eq(reviews.isPublished, true))
        .orderBy(desc(reviews.createdAt)),
      db.select().from(integrationSettings),
    ]);

    const settings = settingsRows[0];
    const publicIntegrations: Record<string, { isEnabled: boolean; publicConfig: Record<string, string> }> = {};
    for (const item of integrations) {
      publicIntegrations[item.providerKey] = {
        isEnabled: item.isEnabled,
        publicConfig: item.publicConfig || {},
      };
    }

    const payload = {
      storageMode: 'postgres',
      businessSettings: settings || null,
      whatsappAdminPhone,
      services: activeServices,
      locations: publishedLocations,
      pricingRules: rules,
      reviews: publishedReviews,
      integrations: publicIntegrations,
    };
    bootstrapCache = { payload, expiresAt: Date.now() + BOOTSTRAP_CACHE_TTL_MS };
    res.json(payload);
  } catch (error) {
    console.warn('Public bootstrap DB unavailable, serving read-only preview fallback:', error);
    res.json(buildStaticPreviewBootstrap({ whatsappAdminPhone }));
  }
});

// Suburb / postcode validation helper endpoint
app.get('/api/public/suburb-check', async (req, res) => {
  const postcode = String(req.query.postcode || '').trim();
  const validation = validateMelbournePostcode(postcode);
  if (!validation.valid) {
    return res.status(400).json({ valid: false, message: validation.message, matchedAreas: [] });
  }

  if (!isDatabaseConfigured(process.env)) {
    const fallback = buildFallbackSuburbCheck(postcode);
    return res.status(fallback.status).json(fallback.body);
  }

  try {
    await ensureSeedData();
    const matched = await db
      .select({
        id: serviceAreas.id,
        slug: serviceAreas.slug,
        suburb: serviceAreas.suburb,
        postcode: serviceAreas.postcode,
        region: serviceAreas.region,
      })
      .from(serviceAreas)
      .where(eq(serviceAreas.postcode, postcode));

    res.json({
      valid: true,
      isMelbourneMetro: Number(postcode) >= 3000 && Number(postcode) <= 3207,
      matchedAreas: matched,
    });
  } catch (error) {
    console.warn('Suburb check DB unavailable, using static Melbourne area list:', error);
    const fallback = buildFallbackSuburbCheck(postcode);
    res.status(fallback.status).json(fallback.body);
  }
});

// Public quote / booking enquiry submission
app.post('/api/enquiries', rateLimitPublicSubmissions, async (req, res) => {
  if (!isDatabaseConfigured(process.env)) {
    return res.status(503).json({
      error:
        'Quote submission storage requires PostgreSQL database configuration (SQL_HOST, SQL_USER, SQL_DB_NAME).',
    });
  }
  try {
    await ensureSeedData();
    const body = req.body || {};

    // Honeypot spam trap
    if (body.websiteUrl && String(body.websiteUrl).trim().length > 0) {
      return res.status(400).json({ error: 'Invalid submission.' });
    }

    const fullName = String(body.fullName || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();
    const postcode = String(body.postcode || '').trim();
    const suburb = String(body.suburb || '').trim();
    const streetAddress = String(body.streetAddress || '').trim();
    const propertyCategory = String(body.propertyCategory || 'residential').trim();
    const propertyType = String(body.propertyType || 'house').trim();
    const bedrooms = Math.max(0, Math.min(30, Number(body.bedrooms || 0)));
    const bathrooms = Math.max(0, Math.min(30, Number(body.bathrooms || 0)));
    const approxSizeSqm =
      body.approxSizeSqm !== undefined && body.approxSizeSqm !== '' && body.approxSizeSqm !== null
        ? Math.max(10, Math.min(50000, Number(body.approxSizeSqm)))
        : null;
    const preferredDate = String(body.preferredDate || '').trim();
    const preferredTime = String(body.preferredTime || '').trim();
    const frequency = String(body.frequency || 'one-time').trim();
    const instructions = String(body.instructions || '').trim();
    const sourceChannel = String(body.sourceChannel || 'web_quote').trim();
    const selectedServices = Array.isArray(body.selectedServices)
      ? body.selectedServices.map((s: unknown) => String(s).trim()).filter(Boolean)
      : [];
    const additionalRequirements = Array.isArray(body.additionalRequirements)
      ? body.additionalRequirements.map((r: unknown) => String(r).trim()).filter(Boolean)
      : [];

    if (!fullName || fullName.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name.' });
    }
    const emailCheck = validateEmail(email);
    if (!emailCheck.valid) {
      return res.status(400).json({ error: emailCheck.message });
    }
    const phoneCheck = validateAustralianPhone(phone);
    if (!phoneCheck.valid) {
      return res.status(400).json({ error: phoneCheck.message });
    }
    const postcodeCheck = validateMelbournePostcode(postcode);
    if (!postcodeCheck.valid) {
      return res.status(400).json({ error: postcodeCheck.message });
    }
    if (!suburb) {
      return res.status(400).json({ error: 'Please specify your Melbourne suburb.' });
    }
    if (selectedServices.length === 0) {
      return res.status(400).json({ error: 'Please select at least one cleaning service.' });
    }
    if (!preferredDate || !preferredTime) {
      return res.status(400).json({ error: 'Please select a preferred date and time window.' });
    }

    // Find or create customer record
    const existingCustomers = await db
      .select()
      .from(customers)
      .where(eq(customers.email, email))
      .limit(1);

    let customerId: string;
    if (existingCustomers.length > 0) {
      customerId = existingCustomers[0].id;
      await db
        .update(customers)
        .set({
          fullName,
          phone,
          customerType: propertyCategory,
          defaultSuburb: suburb,
          defaultPostcode: postcode,
          defaultStreetAddress: streetAddress || existingCustomers[0].defaultStreetAddress,
          servicePreferences: Array.from(
            new Set([...(existingCustomers[0].servicePreferences || []), ...selectedServices])
          ),
          updatedAt: new Date(),
        })
        .where(eq(customers.id, customerId));
    } else {
      const [insertedCustomer] = await db
        .insert(customers)
        .values({
          fullName,
          email,
          phone,
          customerType: propertyCategory,
          defaultStreetAddress: streetAddress,
          defaultSuburb: suburb,
          defaultPostcode: postcode,
          servicePreferences: selectedServices,
          communicationStatus: 'active',
        })
        .returning();
      customerId = insertedCustomer.id;
    }

    const referenceCode = generateEnquiryReference();

    const [createdEnquiry] = await db
      .insert(enquiries)
      .values({
        referenceCode,
        customerId,
        selectedServices,
        propertyCategory,
        propertyType,
        bedrooms,
        bathrooms,
        approxSizeSqm,
        additionalRequirements,
        postcode,
        suburb,
        streetAddress,
        preferredDate,
        preferredTime,
        frequency,
        instructions,
        status: 'pending',
        sourceChannel,
      })
      .returning();

    // Dispatch notifications honestly (logs not_configured if provider env vars aren't set)
    const [settings] = await db.select().from(businessSettings).limit(1);
    const adminEmail =
      process.env.ADMIN_NOTIFICATION_EMAIL || settings?.businessEmail || '';

    const enquiryEmailPayload = {
      referenceCode,
      customerName: fullName,
      customerEmail: email,
      customerPhone: phone,
      selectedServices,
      propertyCategory,
      propertyType,
      bedrooms,
      bathrooms,
      approxSizeSqm,
      suburb,
      postcode,
      streetAddress,
      preferredDate,
      preferredTime,
      frequency,
      additionalRequirements,
      instructions,
      sourceChannel,
    };

    const customerEmailResult = await sendCustomerEnquiryConfirmation(
      email,
      enquiryEmailPayload,
      { relatedEnquiryId: createdEnquiry.id }
    );

    const adminEmailResult = await sendNewEnquiryNotification(
      adminEmail,
      enquiryEmailPayload,
      { relatedEnquiryId: createdEnquiry.id }
    );

    const whatsappResult = await dispatchWhatsAppAdminNotification({
      eventType: 'new_enquiry',
      summaryText: `New ShineCraft Quote ${referenceCode}: ${fullName} in ${suburb} ${postcode} for ${selectedServices.join(', ')}.`,
      templateParams: [referenceCode, fullName, `${suburb} ${postcode}`, selectedServices.join(', ')],
      relatedEnquiryId: createdEnquiry.id,
    });

    res.status(201).json({
      id: createdEnquiry.id,
      referenceCode: createdEnquiry.referenceCode,
      status: createdEnquiry.status,
      notifications: {
        customerEmail: customerEmailResult.status,
        adminEmail: adminEmailResult.status,
        adminWhatsApp: whatsappResult.status,
      },
    });
  } catch (error) {
    console.error('Failed to submit enquiry:', error);
    res.status(500).json({ error: 'Unable to submit your quotation request right now. Please try again.' });
  }
});

// Public customer review submission (pending admin verification)
app.post('/api/reviews/submit', rateLimitPublicSubmissions, async (req, res) => {
  if (!isDatabaseConfigured(process.env)) {
    return res.status(503).json({
      error:
        'Review submission storage requires PostgreSQL database configuration (SQL_HOST, SQL_USER, SQL_DB_NAME).',
    });
  }
  try {
    await ensureSeedData();
    const body = req.body || {};
    const customerName = String(body.customerName || '').trim();
    const customerRoleOrContext = String(body.customerRoleOrContext || 'Melbourne Customer').trim();
    const suburb = String(body.suburb || '').trim();
    const serviceSlug = String(body.serviceSlug || '').trim();
    const rating = Math.max(1, Math.min(5, Number(body.rating || 5)));
    const quoteText = String(body.quoteText || '').trim();

    if (!customerName || !suburb || quoteText.length < 15) {
      return res.status(400).json({
        error: 'Please provide your name, Melbourne suburb, and a brief review (at least 15 characters).',
      });
    }

    const [created] = await db
      .insert(reviews)
      .values({
        customerName,
        customerRoleOrContext,
        suburb,
        serviceSlug,
        rating,
        quoteText,
        isVerified: false,
        isPublished: false,
      })
      .returning();

    res.status(201).json({
      id: created.id,
      message: 'Thank you. Your review has been submitted for verification before publishing.',
    });
  } catch (error) {
    console.error('Failed to submit review:', error);
    res.status(500).json({ error: 'Unable to submit review.' });
  }
});

// -------------------- ADMIN ROUTES (Firebase Auth + DB Admin Check) --------------------

app.get('/api/admin/me', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const admins = await db.select().from(adminUsers).orderBy(asc(adminUsers.createdAt));
    res.json({
      email: req.user?.email,
      uid: req.user?.uid,
      displayName: req.user?.name || req.user?.email,
      admins,
    });
  } catch (error) {
    console.error('Admin me failed:', error);
    res.status(500).json({ error: 'Failed to load admin profile' });
  }
});

app.get('/api/admin/overview', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    await ensureSeedData();
    const allEnquiries = await db
      .select()
      .from(enquiries)
      .orderBy(desc(enquiries.createdAt));
    const allBookings = await db.select().from(bookings);
    const allCustomers = await db.select().from(customers);
    const recentNotifications = await db
      .select()
      .from(notifications)
      .orderBy(desc(notifications.createdAt))
      .limit(12);

    const customerMap = new Map(allCustomers.map((c) => [c.id, c]));

    const statusCounts: Record<string, number> = {};
    const servicePopularity: Record<string, number> = {};
    const monthlyTrends: Record<string, number> = {};

    for (const e of allEnquiries) {
      statusCounts[e.status] = (statusCounts[e.status] || 0) + 1;
      for (const s of e.selectedServices || []) {
        servicePopularity[s] = (servicePopularity[s] || 0) + 1;
      }
      const monthKey = e.createdAt.toISOString().slice(0, 7);
      monthlyTrends[monthKey] = (monthlyTrends[monthKey] || 0) + 1;
    }

    const recentEnquiries = allEnquiries.slice(0, 8).map((e) => ({
      ...e,
      customer: customerMap.get(e.customerId) || null,
    }));

    res.json({
      totals: {
        totalEnquiries: allEnquiries.length,
        pendingQuotations: allEnquiries.filter((e) => e.status === 'pending' || e.status === 'contacted').length,
        quotedEnquiries: allEnquiries.filter((e) => e.status === 'quoted').length,
        confirmedBookings: allBookings.filter((b) => b.status === 'confirmed' || b.status === 'in_progress').length,
        completedJobs: allBookings.filter((b) => b.status === 'completed').length,
        totalCustomers: allCustomers.length,
      },
      statusCounts,
      servicePopularity: Object.entries(servicePopularity)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count),
      monthlyTrends: Object.entries(monthlyTrends)
        .map(([month, count]) => ({ month, count }))
        .sort((a, b) => a.month.localeCompare(b.month)),
      recentEnquiries,
      recentNotifications,
    });
  } catch (error) {
    console.error('Admin overview failed:', error);
    res.status(500).json({ error: 'Failed to load admin overview' });
  }
});

app.get('/api/admin/enquiries', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const allEnquiries = await db
      .select()
      .from(enquiries)
      .orderBy(desc(enquiries.createdAt));
    const allCustomers = await db.select().from(customers);
    const allNotes = await db
      .select()
      .from(internalNotes)
      .where(eq(internalNotes.entityType, 'enquiry'))
      .orderBy(desc(internalNotes.createdAt));

    const customerMap = new Map(allCustomers.map((c) => [c.id, c]));
    const notesByEnquiry = new Map<string, typeof allNotes>();
    for (const note of allNotes) {
      const list = notesByEnquiry.get(note.entityId) || [];
      list.push(note);
      notesByEnquiry.set(note.entityId, list);
    }

    res.json(
      allEnquiries.map((e) => ({
        ...e,
        customer: customerMap.get(e.customerId) || null,
        notes: notesByEnquiry.get(e.id) || [],
      }))
    );
  } catch (error) {
    console.error('Fetch admin enquiries failed:', error);
    res.status(500).json({ error: 'Failed to load enquiries' });
  }
});

app.patch('/api/admin/enquiries/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    const [existing] = await db.select().from(enquiries).where(eq(enquiries.id, id));
    if (!existing) {
      return res.status(404).json({ error: 'Enquiry not found' });
    }

    const nextStatus = body.status ? String(body.status) : existing.status;
    if (!isValidEnquiryStatus(nextStatus)) {
      return res.status(400).json({ error: 'Invalid enquiry status' });
    }

    const quotedAmountAud =
      body.quotedAmountAud !== undefined && body.quotedAmountAud !== '' && body.quotedAmountAud !== null
        ? String(Number(body.quotedAmountAud).toFixed(2))
        : existing.quotedAmountAud;
    const quoteNotes = body.quoteNotes !== undefined ? String(body.quoteNotes) : existing.quoteNotes;

    const [updated] = await db
      .update(enquiries)
      .set({
        status: nextStatus,
        quotedAmountAud,
        quoteNotes,
        updatedAt: new Date(),
      })
      .where(eq(enquiries.id, id))
      .returning();

    const [customer] = await db
      .select()
      .from(customers)
      .where(eq(customers.id, existing.customerId));

    // Optionally dispatch quotation response email
    let quoteEmailStatus: string | null = null;
    if (body.sendQuoteEmail && customer) {
      const emailRes = await sendQuotationResponseEmail(
        customer.email,
        {
          enquiryReference: existing.referenceCode,
          customerName: customer.fullName,
          quotedAmountAud,
          selectedServices: existing.selectedServices || [],
          quoteNotes,
          preferredDate: existing.preferredDate,
          preferredTime: existing.preferredTime,
        },
        { relatedEnquiryId: existing.id }
      );
      quoteEmailStatus = emailRes.status;
    }

    // Optionally convert approved enquiry into a confirmed booking
    let createdBooking = null;
    if (body.convertToBooking && customer) {
      const existingBookings = await db
        .select()
        .from(bookings)
        .where(eq(bookings.enquiryId, existing.id));

      if (existingBookings.length === 0) {
        const bookingRef = generateEnquiryReference(new Date(), `BK${Math.floor(10 + Math.random() * 89)}`);
        const [newBooking] = await db
          .insert(bookings)
          .values({
            referenceCode: bookingRef,
            enquiryId: existing.id,
            customerId: existing.customerId,
            postcode: existing.postcode,
            suburb: existing.suburb,
            streetAddress: existing.streetAddress || `${existing.suburb} VIC ${existing.postcode}`,
            scheduledDate: existing.preferredDate,
            scheduledTime: existing.preferredTime,
            frequency: existing.frequency,
            status: 'confirmed',
            quotedAmountAud: quotedAmountAud,
            assignedNotes: quoteNotes || '',
          })
          .returning();

        for (const svcTitle of existing.selectedServices || []) {
          await db.insert(bookingServices).values({
            bookingId: newBooking.id,
            serviceTitle: svcTitle,
          });
        }

        await db
          .update(enquiries)
          .set({ status: 'confirmed', updatedAt: new Date() })
          .where(eq(enquiries.id, existing.id));

        await sendBookingConfirmationEmail(
          customer.email,
          {
            bookingReference: bookingRef,
            enquiryReference: existing.referenceCode,
            customerName: customer.fullName,
            scheduledDate: existing.preferredDate,
            scheduledTime: existing.preferredTime,
            frequency: existing.frequency,
            suburb: existing.suburb,
            postcode: existing.postcode,
            streetAddress:
              existing.streetAddress || `${existing.suburb} VIC ${existing.postcode}`,
            selectedServices: existing.selectedServices || [],
            quotedAmountAud,
            assignedNotes: quoteNotes || '',
          },
          { relatedEnquiryId: existing.id }
        );

        createdBooking = newBooking;
      } else {
        createdBooking = existingBookings[0];
      }
    }

    res.json({ enquiry: updated, quoteEmailStatus, createdBooking });
  } catch (error) {
    console.error('Update enquiry failed:', error);
    res.status(500).json({ error: 'Failed to update enquiry' });
  }
});

app.post('/api/admin/notes', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const body = req.body || {};
    const entityType = String(body.entityType || 'enquiry');
    const entityId = String(body.entityId || '');
    const noteText = String(body.noteText || '').trim();
    if (!entityId || !noteText) {
      return res.status(400).json({ error: 'Entity ID and note text are required' });
    }
    const [note] = await db
      .insert(internalNotes)
      .values({
        entityType,
        entityId,
        authorEmail: req.user?.email || 'admin',
        noteText,
      })
      .returning();
    res.status(201).json(note);
  } catch (error) {
    console.error('Add internal note failed:', error);
    res.status(500).json({ error: 'Failed to save internal note' });
  }
});

app.get('/api/admin/bookings', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const allBookings = await db
      .select()
      .from(bookings)
      .orderBy(desc(bookings.createdAt));
    const allCustomers = await db.select().from(customers);
    const allItems = await db.select().from(bookingServices);
    const customerMap = new Map(allCustomers.map((c) => [c.id, c]));
    const servicesByBooking = new Map<string, typeof allItems>();
    for (const item of allItems) {
      const list = servicesByBooking.get(item.bookingId) || [];
      list.push(item);
      servicesByBooking.set(item.bookingId, list);
    }

    res.json(
      allBookings.map((b) => ({
        ...b,
        customer: customerMap.get(b.customerId) || null,
        services: servicesByBooking.get(b.id) || [],
      }))
    );
  } catch (error) {
    console.error('Fetch admin bookings failed:', error);
    res.status(500).json({ error: 'Failed to load bookings' });
  }
});

app.patch('/api/admin/bookings/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};
    const [existing] = await db.select().from(bookings).where(eq(bookings.id, id));
    if (!existing) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const nextStatus = body.status ? String(body.status) : existing.status;
    const [updated] = await db
      .update(bookings)
      .set({
        status: nextStatus,
        scheduledDate: body.scheduledDate ? String(body.scheduledDate) : existing.scheduledDate,
        scheduledTime: body.scheduledTime ? String(body.scheduledTime) : existing.scheduledTime,
        assignedNotes:
          body.assignedNotes !== undefined ? String(body.assignedNotes) : existing.assignedNotes,
        updatedAt: new Date(),
      })
      .where(eq(bookings.id, id))
      .returning();

    if (existing.enquiryId && isValidEnquiryStatus(nextStatus)) {
      await db
        .update(enquiries)
        .set({ status: nextStatus, updatedAt: new Date() })
        .where(eq(enquiries.id, existing.enquiryId));
    }

    if (body.sendReminderEmail || body.status !== existing.status) {
      const [customer] = await db
        .select()
        .from(customers)
        .where(eq(customers.id, existing.customerId));
      if (customer) {
        await sendBookingUpdateEmail(
          customer.email,
          {
            bookingReference: existing.referenceCode,
            customerName: customer.fullName,
            status: nextStatus,
            scheduledDate: updated.scheduledDate,
            scheduledTime: updated.scheduledTime,
            streetAddress: updated.streetAddress,
            isReminder: Boolean(body.sendReminderEmail),
          },
          { relatedEnquiryId: existing.enquiryId || undefined }
        );
      }
    }

    res.json(updated);
  } catch (error) {
    console.error('Update booking failed:', error);
    res.status(500).json({ error: 'Failed to update booking' });
  }
});

app.get('/api/admin/customers', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const allCustomers = await db
      .select()
      .from(customers)
      .orderBy(desc(customers.createdAt));
    const allEnquiries = await db.select().from(enquiries);
    const allBookings = await db.select().from(bookings);
    const allNotes = await db
      .select()
      .from(internalNotes)
      .where(eq(internalNotes.entityType, 'customer'))
      .orderBy(desc(internalNotes.createdAt));

    res.json(
      allCustomers.map((c) => ({
        ...c,
        enquiryCount: allEnquiries.filter((e) => e.customerId === c.id).length,
        bookingCount: allBookings.filter((b) => b.customerId === c.id).length,
        notes: allNotes.filter((n) => n.entityId === c.id),
      }))
    );
  } catch (error) {
    console.error('Fetch customers failed:', error);
    res.status(500).json({ error: 'Failed to load customers' });
  }
});

app.patch('/api/admin/customers/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};
    const [updated] = await db
      .update(customers)
      .set({
        communicationStatus: body.communicationStatus
          ? String(body.communicationStatus)
          : undefined,
        updatedAt: new Date(),
      })
      .where(eq(customers.id, id))
      .returning();
    res.json(updated);
  } catch (error) {
    console.error('Update customer failed:', error);
    res.status(500).json({ error: 'Failed to update customer' });
  }
});

app.get('/api/admin/services', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const rows = await db
      .select()
      .from(services)
      .orderBy(asc(services.sortOrder), asc(services.title));
    res.json(rows);
  } catch (error) {
    console.error('Admin services fetch failed:', error);
    res.status(500).json({ error: 'Failed to load services' });
  }
});

app.post('/api/admin/services', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const body = req.body || {};
    const title = String(body.title || '').trim();
    const shortTitle = String(body.shortTitle || title).trim();
    const slug = String(body.slug || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-');
    if (!title || !slug) {
      return res.status(400).json({ error: 'Service title and slug are required' });
    }
    const [created] = await db
      .insert(services)
      .values({
        slug,
        title,
        shortTitle,
        category: String(body.category || 'residential'),
        shortDescription: String(body.shortDescription || ''),
        fullDescription: String(body.fullDescription || body.shortDescription || ''),
        benefits: Array.isArray(body.benefits) ? body.benefits : [],
        inclusions: Array.isArray(body.inclusions) ? body.inclusions : [],
        faqs: Array.isArray(body.faqs) ? body.faqs : [],
        imageUrl: String(
          body.imageUrl || '/src/assets/images/hero_melbourne_interior_1795539583510.jpg'
        ),
        sortOrder: Number(body.sortOrder || 99),
        isActive: body.isActive !== false,
        isFeatured: Boolean(body.isFeatured),
        seoTitle: String(body.seoTitle || `${title} | ShineCraft`),
        seoDescription: String(body.seoDescription || body.shortDescription || title),
      })
      .returning();
    res.status(201).json(created);
  } catch (error) {
    console.error('Create service failed:', error);
    res.status(500).json({ error: 'Failed to create service' });
  }
});

app.patch('/api/admin/services/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};
    const [existing] = await db.select().from(services).where(eq(services.id, id));
    if (!existing) return res.status(404).json({ error: 'Service not found' });

    const [updated] = await db
      .update(services)
      .set({
        title: body.title !== undefined ? String(body.title) : existing.title,
        shortTitle: body.shortTitle !== undefined ? String(body.shortTitle) : existing.shortTitle,
        category: body.category !== undefined ? String(body.category) : existing.category,
        shortDescription:
          body.shortDescription !== undefined
            ? String(body.shortDescription)
            : existing.shortDescription,
        sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : existing.sortOrder,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : existing.isActive,
        isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : existing.isFeatured,
        updatedAt: new Date(),
      })
      .where(eq(services.id, id))
      .returning();
    res.json(updated);
  } catch (error) {
    console.error('Update service failed:', error);
    res.status(500).json({ error: 'Failed to update service' });
  }
});

app.get('/api/admin/locations', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const rows = await db.select().from(serviceAreas).orderBy(asc(serviceAreas.suburb));
    res.json(rows);
  } catch (error) {
    console.error('Admin locations fetch failed:', error);
    res.status(500).json({ error: 'Failed to load locations' });
  }
});

app.post('/api/admin/locations', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const body = req.body || {};
    const suburb = String(body.suburb || '').trim();
    const postcode = String(body.postcode || '').trim();
    const slug = String(body.slug || suburb.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
    if (!suburb || !validateMelbournePostcode(postcode).valid) {
      return res.status(400).json({ error: 'Valid Melbourne suburb and 4-digit postcode required' });
    }
    const [created] = await db
      .insert(serviceAreas)
      .values({
        slug,
        suburb,
        postcode,
        region: String(body.region || 'Melbourne Metro'),
        introText: String(
          body.introText ||
            `ShineCraft provides tailored residential and commercial cleaning across ${suburb} (${postcode}).`
        ),
        propertyConsiderations: String(
          body.propertyConsiderations ||
            `Services in ${suburb} are quoted based on property size, access, and requested inclusions.`
        ),
        recommendedServiceSlugs: Array.isArray(body.recommendedServiceSlugs)
          ? body.recommendedServiceSlugs
          : ['house-cleaning-melbourne', 'carpet-cleaning-melbourne', 'end-of-lease-cleaning-melbourne'],
        faqs: Array.isArray(body.faqs) ? body.faqs : [],
        isPublished: body.isPublished !== false,
        seoTitle: String(body.seoTitle || `Cleaning Services ${suburb} (${postcode}) | ShineCraft`),
        seoDescription: String(
          body.seoDescription ||
            `Professional residential and commercial cleaning in ${suburb} ${postcode}. Request a quote from ShineCraft.`
        ),
      })
      .returning();
    res.status(201).json(created);
  } catch (error) {
    console.error('Create location failed:', error);
    res.status(500).json({ error: 'Failed to create location' });
  }
});

app.patch('/api/admin/locations/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};
    const [existing] = await db.select().from(serviceAreas).where(eq(serviceAreas.id, id));
    if (!existing) return res.status(404).json({ error: 'Location not found' });

    const [updated] = await db
      .update(serviceAreas)
      .set({
        isPublished:
          body.isPublished !== undefined ? Boolean(body.isPublished) : existing.isPublished,
        introText: body.introText !== undefined ? String(body.introText) : existing.introText,
        propertyConsiderations:
          body.propertyConsiderations !== undefined
            ? String(body.propertyConsiderations)
            : existing.propertyConsiderations,
        updatedAt: new Date(),
      })
      .where(eq(serviceAreas.id, id))
      .returning();
    res.json(updated);
  } catch (error) {
    console.error('Update location failed:', error);
    res.status(500).json({ error: 'Failed to update location' });
  }
});

app.get('/api/admin/pricing', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const rows = await db.select().from(pricingRules).orderBy(asc(pricingRules.ruleName));
    res.json(rows);
  } catch (error) {
    console.error('Admin pricing fetch failed:', error);
    res.status(500).json({ error: 'Failed to load pricing rules' });
  }
});

app.patch('/api/admin/pricing/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};
    const [existing] = await db.select().from(pricingRules).where(eq(pricingRules.id, id));
    if (!existing) return res.status(404).json({ error: 'Pricing rule not found' });

    const [updated] = await db
      .update(pricingRules)
      .set({
        ruleName: body.ruleName !== undefined ? String(body.ruleName) : existing.ruleName,
        unitType: body.unitType !== undefined ? String(body.unitType) : existing.unitType,
        pricingNote: body.pricingNote !== undefined ? String(body.pricingNote) : existing.pricingNote,
        guideFromAud:
          body.guideFromAud !== undefined
            ? body.guideFromAud === '' || body.guideFromAud === null
              ? null
              : String(Number(body.guideFromAud).toFixed(2))
            : existing.guideFromAud,
        guideToAud:
          body.guideToAud !== undefined
            ? body.guideToAud === '' || body.guideToAud === null
              ? null
              : String(Number(body.guideToAud).toFixed(2))
            : existing.guideToAud,
        recurringDiscountNote:
          body.recurringDiscountNote !== undefined
            ? String(body.recurringDiscountNote)
            : existing.recurringDiscountNote,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : existing.isActive,
        updatedAt: new Date(),
      })
      .where(eq(pricingRules.id, id))
      .returning();
    res.json(updated);
  } catch (error) {
    console.error('Update pricing rule failed:', error);
    res.status(500).json({ error: 'Failed to update pricing rule' });
  }
});

app.get('/api/admin/reviews', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const rows = await db.select().from(reviews).orderBy(desc(reviews.createdAt));
    res.json(rows);
  } catch (error) {
    console.error('Admin reviews fetch failed:', error);
    res.status(500).json({ error: 'Failed to load reviews' });
  }
});

app.patch('/api/admin/reviews/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};
    const [updated] = await db
      .update(reviews)
      .set({
        isVerified: body.isVerified !== undefined ? Boolean(body.isVerified) : undefined,
        isPublished: body.isPublished !== undefined ? Boolean(body.isPublished) : undefined,
      })
      .where(eq(reviews.id, id))
      .returning();
    res.json(updated);
  } catch (error) {
    console.error('Update review failed:', error);
    res.status(500).json({ error: 'Failed to update review' });
  }
});

app.delete('/api/admin/reviews/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    await db.delete(reviews).where(eq(reviews.id, req.params.id));
    res.json({ deleted: true });
  } catch (error) {
    console.error('Delete review failed:', error);
    res.status(500).json({ error: 'Failed to delete review' });
  }
});

app.get('/api/admin/settings', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    await ensureSeedData();
    const [settings] = await db.select().from(businessSettings).limit(1);
    res.json(settings || null);
  } catch (error) {
    console.error('Admin settings fetch failed:', error);
    res.status(500).json({ error: 'Failed to load business settings' });
  }
});

app.patch('/api/admin/settings', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const body = req.body || {};
    const [existing] = await db.select().from(businessSettings).limit(1);
    if (!existing) return res.status(404).json({ error: 'Settings not initialized' });

    const [updated] = await db
      .update(businessSettings)
      .set({
        registeredBusinessName:
          body.registeredBusinessName !== undefined
            ? String(body.registeredBusinessName)
            : existing.registeredBusinessName,
        abn: body.abn !== undefined ? String(body.abn) : existing.abn,
        officialPhone:
          body.officialPhone !== undefined ? String(body.officialPhone) : existing.officialPhone,
        businessEmail:
          body.businessEmail !== undefined ? String(body.businessEmail) : existing.businessEmail,
        businessAddress:
          body.businessAddress !== undefined
            ? String(body.businessAddress)
            : existing.businessAddress,
        insuranceDetails:
          body.insuranceDetails !== undefined
            ? String(body.insuranceDetails)
            : existing.insuranceDetails,
        cancellationPolicySummary:
          body.cancellationPolicySummary !== undefined
            ? String(body.cancellationPolicySummary)
            : existing.cancellationPolicySummary,
        openingHours: body.openingHours || existing.openingHours,
        paymentMethods: Array.isArray(body.paymentMethods)
          ? body.paymentMethods
          : existing.paymentMethods,
        socialLinks: body.socialLinks || existing.socialLinks,
        revealAnimationEnabled:
          body.revealAnimationEnabled !== undefined
            ? Boolean(body.revealAnimationEnabled)
            : existing.revealAnimationEnabled,
        updatedAt: new Date(),
      })
      .where(eq(businessSettings.id, existing.id))
      .returning();

    res.json(updated);
  } catch (error) {
    console.error('Update business settings failed:', error);
    res.status(500).json({ error: 'Failed to update business settings' });
  }
});

app.get('/api/admin/integrations', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const rows = await db.select().from(integrationSettings);
    const byKey = new Map(rows.map((r) => [r.providerKey, r]));
    const envStatus = {
      whatsapp_cloud: Boolean(
        process.env.WHATSAPP_ACCESS_TOKEN &&
          process.env.WHATSAPP_PHONE_NUMBER_ID &&
          process.env.WHATSAPP_ADMIN_PHONE
      ),
      transactional_email: Boolean(
        process.env.RESEND_API_KEY && process.env.TRANSACTIONAL_EMAIL_FROM
      ),
      ga4: Boolean(
        process.env.VITE_GA4_MEASUREMENT_ID ||
          byKey.get('ga4')?.publicConfig?.measurementId?.trim()
      ),
      google_ads: Boolean(
        process.env.VITE_GOOGLE_ADS_ID ||
          byKey.get('google_ads')?.publicConfig?.conversionId?.trim()
      ),
      search_console: Boolean(
        byKey.get('search_console')?.publicConfig?.verificationMeta?.trim()
      ),
      google_maps: true,
      theme_customizer: true,
    };
    res.json({ integrations: rows, envStatus });
  } catch (error) {
    console.error('Admin integrations fetch failed:', error);
    res.status(500).json({ error: 'Failed to load integrations' });
  }
});

app.patch('/api/admin/integrations/:providerKey', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { providerKey } = req.params;
    const body = req.body || {};
    let [existing] = await db
      .select()
      .from(integrationSettings)
      .where(eq(integrationSettings.providerKey, providerKey));

    if (!existing && providerKey === THEME_CUSTOMIZER_PROVIDER_KEY) {
      const [created] = await db
        .insert(integrationSettings)
        .values({
          providerKey: THEME_CUSTOMIZER_PROVIDER_KEY,
          displayName: 'Brand Theme Customizer',
          isEnabled: false,
          publicConfig: {
            primaryColor: DEFAULT_PRIMARY_BRAND_COLOR,
            presetName: 'Original Deep Navy',
          },
        })
        .returning();
      existing = created;
    }

    if (!existing) return res.status(404).json({ error: 'Integration not found' });

    let nextPublicConfig = body.publicConfig
      ? { ...(existing.publicConfig || {}), ...body.publicConfig }
      : existing.publicConfig;

    if (providerKey === THEME_CUSTOMIZER_PROVIDER_KEY && body.publicConfig?.primaryColor !== undefined) {
      const normalized = normalizeHexColor(body.publicConfig.primaryColor);
      if (!normalized) {
        return res.status(400).json({ error: 'Invalid hex color. Use #RRGGBB format (e.g. #101D32).' });
      }
      nextPublicConfig = {
        ...nextPublicConfig,
        primaryColor: normalized,
        presetName:
          typeof body.publicConfig.presetName === 'string' && body.publicConfig.presetName.trim()
            ? body.publicConfig.presetName.trim()
            : getPresetNameForHex(normalized),
      };
    }

    const [updated] = await db
      .update(integrationSettings)
      .set({
        isEnabled: body.isEnabled !== undefined ? Boolean(body.isEnabled) : existing.isEnabled,
        publicConfig: nextPublicConfig,
        updatedAt: new Date(),
      })
      .where(eq(integrationSettings.providerKey, providerKey))
      .returning();
    res.json(updated);
  } catch (error) {
    console.error('Update integration failed:', error);
    res.status(500).json({ error: 'Failed to update integration' });
  }
});

async function startServer() {
  const httpServer = http.createServer(app);
  const voiceWss = new WebSocketServer({ noServer: true });

  httpServer.on('upgrade', (req, socket, head) => {
    const pathname = req.url?.split('?')[0];
    if (pathname === '/api/voice-agent/ws') {
      voiceWss.handleUpgrade(req, socket, head, (ws) => {
        handleVoiceAgentConnection(ws);
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '1d',
        setHeaders(res, filePath) {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else if (
            filePath.includes(`${path.sep}assets${path.sep}`) &&
            (filePath.endsWith('.js') || filePath.endsWith('.css'))
          ) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (/\.(?:webp|png|jpg|jpeg|svg|ico)$/i.test(filePath)) {
            res.setHeader('Cache-Control', 'public, max-age=86400');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`ShineCraft server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
