import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

// 1. Linked Firebase Auth users
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  role: text('role').notNull().default('customer'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 2. Customer / staff profiles
export const profiles = pgTable('profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  fullName: text('full_name'),
  phone: text('phone'),
  suburb: text('suburb'),
  postcode: text('postcode'),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 3. Authorised admin accounts
export const adminUsers = pgTable('admin_users', {
  id: uuid('id').defaultRandom().primaryKey(),
  uid: text('uid').unique(),
  email: text('email').notNull().unique(),
  role: text('role').notNull().default('admin'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 4. Business configuration (singleton row)
export const businessSettings = pgTable('business_settings', {
  id: uuid('id').defaultRandom().primaryKey(),
  businessName: text('business_name').notNull().default('ShineCraft'),
  tagline: text('tagline').notNull().default('A Cleaner Space. A Brighter Life.'),
  registeredBusinessName: text('registered_business_name').default(''),
  abn: text('abn').default(''),
  country: text('country').notNull().default('Australia'),
  state: text('state').notNull().default('Victoria'),
  city: text('city').notNull().default('Melbourne'),
  currency: text('currency').notNull().default('AUD'),
  language: text('language').notNull().default('en-AU'),
  timezone: text('timezone').notNull().default('Australia/Melbourne'),
  officialPhone: text('official_phone').default(''),
  businessEmail: text('business_email').default(''),
  businessAddress: text('business_address').default(''),
  openingHours: jsonb('opening_hours')
    .$type<Record<string, string>>()
    .notNull()
    .default({
      monday: '07:30 - 18:30',
      tuesday: '07:30 - 18:30',
      wednesday: '07:30 - 18:30',
      thursday: '07:30 - 18:30',
      friday: '07:30 - 18:30',
      saturday: '08:00 - 17:00',
      sunday: 'By appointment',
    }),
  insuranceDetails: text('insurance_details').default(''),
  paymentMethods: jsonb('payment_methods')
    .$type<string[]>()
    .notNull()
    .default(['Bank Transfer (EFT)', 'Invoice (Commercial)', 'Card on Completion']),
  cancellationPolicySummary: text('cancellation_policy_summary').default(
    'Please provide at least 24 hours notice to reschedule or cancel an appointment without a late-change fee.'
  ),
  socialLinks: jsonb('social_links')
    .$type<Record<string, string>>()
    .notNull()
    .default({ instagram: '', facebook: '', linkedin: '' }),
  revealAnimationEnabled: boolean('reveal_animation_enabled').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 5. Services catalogue
export const services = pgTable(
  'services',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    shortTitle: text('short_title').notNull(),
    category: text('category').notNull(), // residential | commercial | specialist
    shortDescription: text('short_description').notNull(),
    fullDescription: text('full_description').notNull(),
    benefits: jsonb('benefits').$type<string[]>().notNull().default([]),
    inclusions: jsonb('inclusions').$type<string[]>().notNull().default([]),
    faqs: jsonb('faqs').$type<Array<{ q: string; a: string }>>().notNull().default([]),
    imageUrl: text('image_url').notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
    isActive: boolean('is_active').notNull().default(true),
    isFeatured: boolean('is_featured').notNull().default(true),
    seoTitle: text('seo_title').notNull(),
    seoDescription: text('seo_description').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('services_slug_idx').on(table.slug)]
);

// 6. Melbourne service areas / location pages
export const serviceAreas = pgTable(
  'service_areas',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull().unique(),
    suburb: text('suburb').notNull(),
    postcode: text('postcode').notNull(),
    region: text('region').notNull(), // Inner City | Inner East | Inner North | Inner South | West
    introText: text('intro_text').notNull(),
    propertyConsiderations: text('property_considerations').notNull(),
    recommendedServiceSlugs: jsonb('recommended_service_slugs')
      .$type<string[]>()
      .notNull()
      .default([]),
    faqs: jsonb('faqs').$type<Array<{ q: string; a: string }>>().notNull().default([]),
    isPublished: boolean('is_published').notNull().default(true),
    seoTitle: text('seo_title').notNull(),
    seoDescription: text('seo_description').notNull(),
    lat: numeric('lat', { precision: 9, scale: 6 }),
    lng: numeric('lng', { precision: 9, scale: 6 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('service_areas_postcode_idx').on(table.postcode),
    index('service_areas_slug_idx').on(table.slug),
  ]
);

// 7. CRM Customers
export const customers = pgTable(
  'customers',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    fullName: text('full_name').notNull(),
    email: text('email').notNull(),
    phone: text('phone').notNull(),
    customerType: text('customer_type').notNull().default('residential'),
    defaultStreetAddress: text('default_street_address').default(''),
    defaultSuburb: text('default_suburb').default(''),
    defaultPostcode: text('default_postcode').default(''),
    servicePreferences: jsonb('service_preferences').$type<string[]>().notNull().default([]),
    communicationStatus: text('communication_status').notNull().default('active'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('customers_email_idx').on(table.email)]
);

// 8. Quotation enquiries
export const enquiries = pgTable(
  'enquiries',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    referenceCode: text('reference_code').notNull().unique(),
    customerId: uuid('customer_id')
      .references(() => customers.id, { onDelete: 'cascade' })
      .notNull(),
    selectedServices: jsonb('selected_services').$type<string[]>().notNull().default([]),
    propertyCategory: text('property_category').notNull(), // residential | commercial
    propertyType: text('property_type').notNull(), // house | apartment | office | retail | airbnb | other
    bedrooms: integer('bedrooms').notNull().default(0),
    bathrooms: integer('bathrooms').notNull().default(0),
    approxSizeSqm: integer('approx_size_sqm'),
    additionalRequirements: jsonb('additional_requirements').$type<string[]>().notNull().default([]),
    postcode: text('postcode').notNull(),
    suburb: text('suburb').notNull(),
    streetAddress: text('street_address').default(''),
    preferredDate: text('preferred_date').notNull(),
    preferredTime: text('preferred_time').notNull(),
    frequency: text('frequency').notNull().default('one-time'), // one-time | weekly | fortnightly | monthly
    instructions: text('instructions').default(''),
    status: text('status').notNull().default('pending'), // pending | contacted | quoted | confirmed | in_progress | completed | cancelled
    quotedAmountAud: numeric('quoted_amount_aud', { precision: 10, scale: 2 }),
    quoteNotes: text('quote_notes').default(''),
    sourceChannel: text('source_channel').notNull().default('web_quote'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('enquiries_status_idx').on(table.status),
    index('enquiries_suburb_idx').on(table.suburb),
    index('enquiries_created_idx').on(table.createdAt),
  ]
);

// 9. Confirmed & scheduled bookings
export const bookings = pgTable(
  'bookings',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    referenceCode: text('reference_code').notNull().unique(),
    enquiryId: uuid('enquiry_id').references(() => enquiries.id, { onDelete: 'set null' }),
    customerId: uuid('customer_id')
      .references(() => customers.id, { onDelete: 'cascade' })
      .notNull(),
    postcode: text('postcode').notNull(),
    suburb: text('suburb').notNull(),
    streetAddress: text('street_address').notNull(),
    scheduledDate: text('scheduled_date').notNull(),
    scheduledTime: text('scheduled_time').notNull(),
    frequency: text('frequency').notNull().default('one-time'),
    status: text('status').notNull().default('confirmed'), // confirmed | in_progress | completed | cancelled
    quotedAmountAud: numeric('quoted_amount_aud', { precision: 10, scale: 2 }),
    assignedNotes: text('assigned_notes').default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('bookings_status_idx').on(table.status)]
);

// 10. Booking services line items
export const bookingServices = pgTable('booking_services', {
  id: uuid('id').defaultRandom().primaryKey(),
  bookingId: uuid('booking_id')
    .references(() => bookings.id, { onDelete: 'cascade' })
    .notNull(),
  serviceId: uuid('service_id').references(() => services.id, { onDelete: 'set null' }),
  serviceTitle: text('service_title').notNull(),
  notes: text('notes').default(''),
});

// 11. Configurable pricing rules
export const pricingRules = pgTable('pricing_rules', {
  id: uuid('id').defaultRandom().primaryKey(),
  serviceId: uuid('service_id').references(() => services.id, { onDelete: 'cascade' }),
  ruleName: text('rule_name').notNull(),
  unitType: text('unit_type').notNull().default('quotation'), // quotation | per_room | per_seat | per_sqm | package
  pricingNote: text('pricing_note').notNull(),
  guideFromAud: numeric('guide_from_aud', { precision: 10, scale: 2 }),
  guideToAud: numeric('guide_to_aud', { precision: 10, scale: 2 }),
  recurringDiscountNote: text('recurring_discount_note').default(''),
  isActive: boolean('is_active').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 12. Genuine customer testimonials / reviews
export const reviews = pgTable('reviews', {
  id: uuid('id').defaultRandom().primaryKey(),
  customerName: text('customer_name').notNull(),
  customerRoleOrContext: text('customer_role_or_context').default('Melbourne Customer'),
  suburb: text('suburb').notNull(),
  serviceSlug: text('service_slug').default(''),
  rating: integer('rating').notNull().default(5),
  quoteText: text('quote_text').notNull(),
  isVerified: boolean('is_verified').notNull().default(false),
  isPublished: boolean('is_published').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 13. Notification delivery log (email & WhatsApp)
export const notifications = pgTable('notifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  recipientType: text('recipient_type').notNull(), // customer | admin
  channel: text('channel').notNull(), // email | whatsapp
  recipientAddress: text('recipient_address').notNull(),
  eventType: text('event_type').notNull(), // new_enquiry | enquiry_confirmation | quotation_response | booking_confirmation | booking_update | reminder
  subject: text('subject').notNull(),
  bodyPreview: text('body_preview').notNull(),
  deliveryStatus: text('delivery_status').notNull().default('not_configured'), // sent | skipped_unconfigured | failed | not_configured
  errorReason: text('error_reason').default(''),
  relatedEnquiryId: uuid('related_enquiry_id').references(() => enquiries.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 14. Admin internal CRM notes
export const internalNotes = pgTable('internal_notes', {
  id: uuid('id').defaultRandom().primaryKey(),
  entityType: text('entity_type').notNull(), // enquiry | booking | customer
  entityId: uuid('entity_id').notNull(),
  authorEmail: text('author_email').notNull(),
  noteText: text('note_text').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 15. Integration settings & status
export const integrationSettings = pgTable('integration_settings', {
  id: uuid('id').defaultRandom().primaryKey(),
  providerKey: text('provider_key').notNull().unique(), // whatsapp_cloud | transactional_email | ga4 | google_ads | search_console | google_maps
  displayName: text('display_name').notNull(),
  isEnabled: boolean('is_enabled').notNull().default(false),
  publicConfig: jsonb('public_config').$type<Record<string, string>>().notNull().default({}),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ one }) => ({
  profile: one(profiles, {
    fields: [users.id],
    references: [profiles.userId],
  }),
}));

export const customersRelations = relations(customers, ({ many }) => ({
  enquiries: many(enquiries),
  bookings: many(bookings),
}));

export const enquiriesRelations = relations(enquiries, ({ one, many }) => ({
  customer: one(customers, {
    fields: [enquiries.customerId],
    references: [customers.id],
  }),
  notifications: many(notifications),
}));

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  customer: one(customers, {
    fields: [bookings.customerId],
    references: [customers.id],
  }),
  enquiry: one(enquiries, {
    fields: [bookings.enquiryId],
    references: [enquiries.id],
  }),
  services: many(bookingServices),
}));

export const bookingServicesRelations = relations(bookingServices, ({ one }) => ({
  booking: one(bookings, {
    fields: [bookingServices.bookingId],
    references: [bookings.id],
  }),
  service: one(services, {
    fields: [bookingServices.serviceId],
    references: [services.id],
  }),
}));

export const pricingRulesRelations = relations(pricingRules, ({ one }) => ({
  service: one(services, {
    fields: [pricingRules.serviceId],
    references: [services.id],
  }),
}));
