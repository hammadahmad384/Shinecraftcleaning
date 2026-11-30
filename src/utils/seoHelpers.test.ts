import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_OG_IMAGE_PATH,
  buildLocationKeywords,
  buildServiceKeywords,
  buildServiceSchemaData,
  resolveSeoCanonicalUrl,
  resolveSeoImageUrl,
} from './seoHelpers.ts';

test('resolveSeoCanonicalUrl normalizes slashes and prepends origin when provided', () => {
  assert.equal(
    resolveSeoCanonicalUrl('/services/carpet-cleaning-melbourne/', 'https://shinecraft.com.au/'),
    'https://shinecraft.com.au/services/carpet-cleaning-melbourne'
  );
  assert.equal(resolveSeoCanonicalUrl('/', 'https://shinecraft.com.au'), 'https://shinecraft.com.au/');
  assert.equal(resolveSeoCanonicalUrl('pricing', ''), '/pricing');
});

test('resolveSeoImageUrl falls back to default hero image and resolves relative paths', () => {
  assert.equal(
    resolveSeoImageUrl('', 'https://shinecraft.com.au'),
    `https://shinecraft.com.au${DEFAULT_OG_IMAGE_PATH}`
  );
  assert.equal(
    resolveSeoImageUrl('https://cdn.example.com/custom.jpg', 'https://shinecraft.com.au'),
    'https://cdn.example.com/custom.jpg'
  );
  assert.equal(
    resolveSeoImageUrl('/src/assets/images/service_carpet.jpg', 'https://shinecraft.com.au'),
    'https://shinecraft.com.au/src/assets/images/service_carpet.jpg'
  );
});

test('buildServiceKeywords generates deduplicated Melbourne service keywords', () => {
  const keywords = buildServiceKeywords({
    title: 'Carpet Cleaning Melbourne',
    shortTitle: 'Carpet Cleaning',
    category: 'specialist',
  });
  assert.match(keywords, /Carpet Cleaning Melbourne/);
  assert.match(keywords, /ShineCraft Carpet Cleaning/);
  assert.match(keywords, /specialist cleaning Melbourne/);
});

test('buildServiceSchemaData includes Service, BreadcrumbList, and FAQPage JSON-LD', () => {
  const schemas = buildServiceSchemaData(
    {
      slug: 'carpet-cleaning-melbourne',
      title: 'Carpet Cleaning Melbourne',
      shortTitle: 'Carpet Cleaning',
      category: 'specialist',
      seoDescription: 'Deep carpet steam cleaning across Melbourne.',
      imageUrl: '/src/assets/images/service_carpet.jpg',
      faqs: [{ q: 'How long to dry?', a: 'Usually several hours with airflow.' }],
    },
    'https://shinecraft.com.au'
  );

  assert.equal(schemas.length, 3);
  assert.equal(schemas[0]['@type'], 'Service');
  assert.equal(
    schemas[0].image,
    'https://shinecraft.com.au/src/assets/images/service_carpet.jpg'
  );
  assert.equal(schemas[1]['@type'], 'BreadcrumbList');
  assert.equal(schemas[2]['@type'], 'FAQPage');
});

test('buildLocationKeywords formats suburb and postcode search keywords', () => {
  const kw = buildLocationKeywords({
    suburb: 'Southbank',
    postcode: '3006',
    region: 'Inner City',
  });
  assert.match(kw, /Southbank 3006 cleaning/);
  assert.match(kw, /ShineCraft Southbank/);
});
