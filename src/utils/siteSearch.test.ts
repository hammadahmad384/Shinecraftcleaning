import test from 'node:test';
import assert from 'node:assert/strict';
import { searchSiteIndex, STATIC_HELP_PAGES } from './siteSearch.ts';
import { ServiceItem, ServiceAreaItem } from '../types/shinecraft';

const mockServices: ServiceItem[] = [
  {
    id: 's1',
    slug: 'carpet-cleaning-melbourne',
    title: 'Carpet Cleaning Melbourne',
    shortTitle: 'Carpet Cleaning',
    category: 'specialist',
    shortDescription: 'Deep hot-water extraction for carpets.',
    fullDescription: 'Full desc',
    benefits: [],
    inclusions: [],
    faqs: [],
    imageUrl: '/img.jpg',
    sortOrder: 1,
    isActive: true,
    isFeatured: true,
    seoTitle: 'Carpet Cleaning',
    seoDescription: 'Desc',
  },
];

const mockLocations: ServiceAreaItem[] = [
  {
    id: 'l1',
    slug: 'southbank-3006',
    suburb: 'Southbank',
    postcode: '3006',
    region: 'Inner Melbourne',
    introText: 'Intro',
    propertyConsiderations: 'Considerations',
    recommendedServiceSlugs: [],
    faqs: [],
    isPublished: true,
    seoTitle: 'Southbank Cleaners',
    seoDescription: 'Desc',
    lat: null,
    lng: null,
  },
];

test('searchSiteIndex returns default suggestions when query is blank', () => {
  const results = searchSiteIndex('', mockServices, mockLocations);
  assert.ok(results.length > 0);
  assert.equal(results.length, 8);
});

test('searchSiteIndex filters services correctly', () => {
  const results = searchSiteIndex('carpet', mockServices, mockLocations);
  assert.ok(results.some((r) => r.title.includes('Carpet Cleaning')));
});

test('searchSiteIndex filters locations correctly', () => {
  const results = searchSiteIndex('southbank', mockServices, mockLocations);
  assert.ok(results.some((r) => r.title.includes('Southbank')));
});

test('searchSiteIndex filters help pages correctly', () => {
  const results = searchSiteIndex('quote', mockServices, mockLocations);
  assert.ok(results.some((r) => r.to === '/request-a-quote'));
});
