export interface BusinessSettings {
  id: string;
  businessName: string;
  tagline: string;
  registeredBusinessName: string | null;
  abn: string | null;
  country: string;
  state: string;
  city: string;
  currency: string;
  language: string;
  timezone: string;
  officialPhone: string | null;
  businessEmail: string | null;
  businessAddress: string | null;
  openingHours: Record<string, string>;
  insuranceDetails: string | null;
  paymentMethods: string[];
  cancellationPolicySummary: string | null;
  socialLinks: Record<string, string>;
  revealAnimationEnabled: boolean;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  category: 'residential' | 'commercial' | 'specialist' | string;
  shortDescription: string;
  fullDescription: string;
  benefits: string[];
  inclusions: string[];
  faqs: Array<{ q: string; a: string }>;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
  isFeatured: boolean;
  seoTitle: string;
  seoDescription: string;
}

export interface ServiceAreaItem {
  id: string;
  slug: string;
  suburb: string;
  postcode: string;
  region: string;
  introText: string;
  propertyConsiderations: string;
  recommendedServiceSlugs: string[];
  faqs: Array<{ q: string; a: string }>;
  isPublished: boolean;
  seoTitle: string;
  seoDescription: string;
  lat: string | null;
  lng: string | null;
}

export interface PricingRuleItem {
  id: string;
  serviceId: string | null;
  ruleName: string;
  unitType: string;
  pricingNote: string;
  guideFromAud: string | null;
  guideToAud: string | null;
  recurringDiscountNote: string | null;
  isActive: boolean;
}

export interface ReviewItem {
  id: string;
  customerName: string;
  customerRoleOrContext: string | null;
  suburb: string;
  serviceSlug: string | null;
  rating: number;
  quoteText: string;
  isVerified: boolean;
  isPublished: boolean;
  createdAt: string;
}

export interface CustomerItem {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  customerType: string;
  defaultStreetAddress: string | null;
  defaultSuburb: string | null;
  defaultPostcode: string | null;
  servicePreferences: string[];
  communicationStatus: string;
  createdAt: string;
  enquiryCount?: number;
  bookingCount?: number;
  notes?: InternalNoteItem[];
}

export interface InternalNoteItem {
  id: string;
  entityType: string;
  entityId: string;
  authorEmail: string;
  noteText: string;
  createdAt: string;
}

export interface EnquiryItem {
  id: string;
  referenceCode: string;
  customerId: string;
  selectedServices: string[];
  propertyCategory: string;
  propertyType: string;
  bedrooms: number;
  bathrooms: number;
  approxSizeSqm: number | null;
  additionalRequirements: string[];
  postcode: string;
  suburb: string;
  streetAddress: string | null;
  preferredDate: string;
  preferredTime: string;
  frequency: string;
  instructions: string | null;
  status: string;
  quotedAmountAud: string | null;
  quoteNotes: string | null;
  sourceChannel: string;
  createdAt: string;
  customer: CustomerItem | null;
  notes?: InternalNoteItem[];
}

export interface BookingItem {
  id: string;
  referenceCode: string;
  enquiryId: string | null;
  customerId: string;
  postcode: string;
  suburb: string;
  streetAddress: string;
  scheduledDate: string;
  scheduledTime: string;
  frequency: string;
  status: string;
  quotedAmountAud: string | null;
  assignedNotes: string | null;
  createdAt: string;
  customer: CustomerItem | null;
  services: Array<{ id: string; serviceTitle: string; notes: string | null }>;
}

export interface NotificationItem {
  id: string;
  recipientType: string;
  channel: string;
  recipientAddress: string;
  eventType: string;
  subject: string;
  bodyPreview: string;
  deliveryStatus: string;
  errorReason: string | null;
  createdAt: string;
}

export interface IntegrationItem {
  id: string;
  providerKey: string;
  displayName: string;
  isEnabled: boolean;
  publicConfig: Record<string, string>;
}
