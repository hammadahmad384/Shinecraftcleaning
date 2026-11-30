import type { ReviewItem, ServiceItem } from '../types/shinecraft';

export interface ReviewAggregateSummary {
  hasReviews: boolean;
  count: number;
  averageRating: number | null;
}

export function clampReviewRating(rating: number): number {
  if (!Number.isFinite(rating)) return 5;
  return Math.max(1, Math.min(5, Math.round(rating)));
}

export function summarizeVerifiedReviews(reviews: ReviewItem[]): ReviewAggregateSummary {
  if (!Array.isArray(reviews) || reviews.length === 0) {
    return {
      hasReviews: false,
      count: 0,
      averageRating: null,
    };
  }

  const total = reviews.reduce((sum, rev) => sum + clampReviewRating(rev.rating), 0);
  const averageRating = Number((total / reviews.length).toFixed(1));

  return {
    hasReviews: true,
    count: reviews.length,
    averageRating,
  };
}

export function formatReviewerInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'SC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function resolveReviewServiceLabel(
  serviceSlug: string | null,
  services: ServiceItem[]
): string | null {
  if (!serviceSlug) return null;
  const match = services.find((svc) => svc.slug === serviceSlug);
  return match ? match.shortTitle : null;
}
