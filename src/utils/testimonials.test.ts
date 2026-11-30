import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampReviewRating,
  formatReviewerInitials,
  resolveReviewServiceLabel,
  summarizeVerifiedReviews,
} from './testimonials.ts';
import type { ReviewItem, ServiceItem } from '../types/shinecraft.ts';

const SAMPLE_REVIEWS: ReviewItem[] = [
  {
    id: '1',
    customerName: 'Claire Bennett',
    customerRoleOrContext: 'Homeowner',
    suburb: 'Southbank',
    serviceSlug: 'carpet-cleaning-melbourne',
    rating: 5,
    quoteText: 'Prompt arrival and spotless wool carpet results.',
    isVerified: true,
    isPublished: true,
    createdAt: '2026-10-12T10:00:00.000Z',
  },
  {
    id: '2',
    customerName: 'Marcus Chen',
    customerRoleOrContext: 'Property Manager',
    suburb: 'Richmond',
    serviceSlug: 'end-of-lease-cleaning-melbourne',
    rating: 4,
    quoteText: 'Passed final bond inspection with zero callbacks.',
    isVerified: true,
    isPublished: true,
    createdAt: '2026-10-15T10:00:00.000Z',
  },
];

test('summarizeVerifiedReviews returns null average when empty to avoid fabricated ratings', () => {
  assert.deepEqual(summarizeVerifiedReviews([]), {
    hasReviews: false,
    count: 0,
    averageRating: null,
  });
});

test('summarizeVerifiedReviews computes exact count and rounded average rating', () => {
  assert.deepEqual(summarizeVerifiedReviews(SAMPLE_REVIEWS), {
    hasReviews: true,
    count: 2,
    averageRating: 4.5,
  });
});

test('clampReviewRating constrains invalid or out-of-range ratings between 1 and 5', () => {
  assert.equal(clampReviewRating(0), 1);
  assert.equal(clampReviewRating(9), 5);
  assert.equal(clampReviewRating(Number.NaN), 5);
});

test('formatReviewerInitials and resolveReviewServiceLabel format clean card metadata', () => {
  assert.equal(formatReviewerInitials('Claire Bennett'), 'CB');
  assert.equal(formatReviewerInitials('Liam'), 'LI');
  assert.equal(formatReviewerInitials('   '), 'SC');

  const services = [
    {
      id: 's1',
      slug: 'carpet-cleaning-melbourne',
      shortTitle: 'Carpet Cleaning',
    } as ServiceItem,
  ];
  assert.equal(resolveReviewServiceLabel('carpet-cleaning-melbourne', services), 'Carpet Cleaning');
  assert.equal(resolveReviewServiceLabel('unknown-slug', services), null);
});
