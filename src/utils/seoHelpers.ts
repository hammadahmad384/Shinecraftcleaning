import type { ServiceAreaItem, ServiceItem } from '../types/shinecraft';

export const DEFAULT_OG_IMAGE_PATH =
  '/src/assets/images/hero_melbourne_interior_1795539583510.jpg';

export function resolveSeoOrigin(explicitOrigin?: string): string {
  if (explicitOrigin && /^https?:\/\//i.test(explicitOrigin.trim())) {
    return explicitOrigin.trim().replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '');
  }
  return '';
}

export function resolveSeoCanonicalUrl(pathname: string, origin?: string): string {
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const cleanPath = normalizedPath === '/' ? '/' : normalizedPath.replace(/\/+$/, '');
  const resolvedOrigin = resolveSeoOrigin(origin);
  return resolvedOrigin ? `${resolvedOrigin}${cleanPath}` : cleanPath;
}

export function resolveSeoImageUrl(imagePath?: string | null, origin?: string): string {
  const candidate = (imagePath || '').trim() || DEFAULT_OG_IMAGE_PATH;
  if (/^https?:\/\//i.test(candidate)) {
    return candidate;
  }
  const normalized = candidate.startsWith('/') ? candidate : `/${candidate}`;
  const resolvedOrigin = resolveSeoOrigin(origin);
  return resolvedOrigin ? `${resolvedOrigin}${normalized}` : normalized;
}

export function buildServiceKeywords(service: Pick<ServiceItem, 'title' | 'shortTitle' | 'category'>): string {
  const baseKeywords = [
    service.title,
    `${service.shortTitle} Melbourne`,
    `ShineCraft ${service.shortTitle}`,
    `${service.category} cleaning Melbourne`,
    'Melbourne cleaning services',
  ];
  return Array.from(new Set(baseKeywords.map((k) => k.trim()).filter(Boolean))).join(', ');
}

export function buildServiceSchemaData(
  service: Pick<
    ServiceItem,
    'slug' | 'title' | 'shortTitle' | 'category' | 'seoDescription' | 'imageUrl' | 'faqs'
  >,
  origin?: string
): Array<Record<string, unknown>> {
  const serviceUrl = resolveSeoCanonicalUrl(`/services/${service.slug}`, origin);
  const homeUrl = resolveSeoCanonicalUrl('/', origin);
  const servicesIndexUrl = resolveSeoCanonicalUrl('/services', origin);
  const imageUrl = resolveSeoImageUrl(service.imageUrl, origin);

  const schemas: Array<Record<string, unknown>> = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': `${serviceUrl}#service`,
      name: service.title,
      serviceType: service.shortTitle,
      category: `${service.category} cleaning`,
      description: service.seoDescription,
      url: serviceUrl,
      image: imageUrl,
      areaServed: {
        '@type': 'City',
        name: 'Melbourne',
        addressRegion: 'VIC',
        addressCountry: 'AU',
      },
      provider: {
        '@type': 'LocalBusiness',
        name: 'ShineCraft',
        url: homeUrl,
        areaServed: 'Melbourne, Victoria, Australia',
        priceRange: 'Quotation in AUD',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: homeUrl },
        { '@type': 'ListItem', position: 2, name: 'Services', item: servicesIndexUrl },
        { '@type': 'ListItem', position: 3, name: service.title, item: serviceUrl },
      ],
    },
  ];

  if (Array.isArray(service.faqs) && service.faqs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: service.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.a,
        },
      })),
    });
  }

  return schemas;
}

export function buildLocationKeywords(
  area: Pick<ServiceAreaItem, 'suburb' | 'postcode' | 'region'>
): string {
  return [
    `Cleaning services ${area.suburb}`,
    `${area.suburb} ${area.postcode} cleaning`,
    `ShineCraft ${area.suburb}`,
    `Couch cleaning ${area.suburb}`,
    `Rug cleaning ${area.suburb}`,
    `Carpet cleaning ${area.suburb}`,
    `${area.region} Melbourne cleaners`,
  ].join(', ');
}
