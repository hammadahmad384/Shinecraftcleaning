import type { ServiceItem } from '../types/shinecraft';

export type ServiceCategoryFilter = 'all' | 'residential' | 'commercial' | 'specialist';

export function filterServicesByQueryAndCategory<
  T extends Pick<
    ServiceItem,
    'title' | 'shortTitle' | 'category' | 'shortDescription' | 'fullDescription' | 'benefits' | 'inclusions'
  >,
>(services: T[], category: ServiceCategoryFilter, rawQuery: string): T[] {
  const byCategory =
    category === 'all' ? services : services.filter((s) => s.category === category);

  const tokens = rawQuery
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  if (tokens.length === 0) {
    return byCategory;
  }

  return byCategory.filter((svc) => {
    const searchable = [
      svc.title,
      svc.shortTitle,
      svc.category,
      svc.shortDescription,
      svc.fullDescription,
      ...(svc.benefits || []),
      ...(svc.inclusions || []),
    ]
      .join(' ')
      .toLowerCase();

    return tokens.every((token) => searchable.includes(token));
  });
}
