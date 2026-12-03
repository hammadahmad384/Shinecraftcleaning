import { ServiceItem, ServiceAreaItem } from '../types/shinecraft';

export interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Service' | 'Location' | 'Page' | 'FAQ';
  to: string;
}

export const STATIC_HELP_PAGES: SearchResultItem[] = [
  { id: 'page-quote', title: 'Request a Free Cleaning Quote', subtitle: 'Get a tailored AUD quotation in minutes', category: 'Page', to: '/request-a-quote' },
  { id: 'page-book', title: 'Book a Cleaning Appointment', subtitle: 'Schedule preferred Melbourne date and time window', category: 'Page', to: '/book-a-cleaning' },
  { id: 'page-pricing', title: 'Pricing & Service Packages', subtitle: 'Transparent AUD quotation structure and guide rates', category: 'Page', to: '/pricing' },
  { id: 'page-faq', title: 'Frequently Asked Questions', subtitle: 'Common questions about quotations, prep, and policies', category: 'FAQ', to: '/faq' },
  { id: 'page-about', title: 'About ShineCraft', subtitle: 'Melbourne cleaning standards, surface care, and written quotes', category: 'Page', to: '/about' },
  { id: 'page-contact', title: 'Contact Coordination Desk', subtitle: 'Get in touch with our Melbourne team', category: 'Page', to: '/contact' },
  { id: 'page-privacy', title: 'Privacy Policy', subtitle: 'How we manage customer and enquiry records securely', category: 'Page', to: '/privacy-policy' },
  { id: 'page-terms', title: 'Terms and Conditions', subtitle: 'Quotation terms and property access guidelines', category: 'Page', to: '/terms-and-conditions' },
  { id: 'page-cancel', title: 'Cancellation Policy', subtitle: '24-hour notice and rescheduling guidelines', category: 'Page', to: '/cancellation-policy' },
];

export function searchSiteIndex(
  query: string,
  services: ServiceItem[],
  locations: ServiceAreaItem[]
): SearchResultItem[] {
  const q = query.trim().toLowerCase();
  const serviceResults: SearchResultItem[] = services.map((s) => ({
    id: `svc-${s.id}`,
    title: s.title,
    subtitle: s.shortDescription,
    category: 'Service' as const,
    to: `/services/${s.slug}`,
  }));

  const locationResults: SearchResultItem[] = locations.map((l) => ({
    id: `loc-${l.slug}`,
    title: `${l.suburb} (${l.postcode})`,
    subtitle: `${l.region} Melbourne service coverage`,
    category: 'Location' as const,
    to: `/locations/${l.slug}`,
  }));

  const pool = [...serviceResults, ...locationResults, ...STATIC_HELP_PAGES];

  if (!q) {
    return pool.slice(0, 8);
  }

  const results: SearchResultItem[] = [];
  for (const item of pool) {
    const matchText = `${item.title} ${item.subtitle} ${item.category}`.toLowerCase();
    if (matchText.includes(q)) {
      results.push(item);
    }
  }

  return results.slice(0, 16);
}
