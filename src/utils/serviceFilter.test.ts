import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_SERVICES } from '../data/melbourneSeed.ts';
import { filterServicesByQueryAndCategory } from './serviceFilter.ts';

test('filterServicesByQueryAndCategory returns all services when category is all and query is blank', () => {
  const result = filterServicesByQueryAndCategory(INITIAL_SERVICES, 'all', '   ');
  assert.equal(result.length, INITIAL_SERVICES.length);
  assert.ok(result.some((s) => s.slug === 'couch-cleaning-melbourne'));
  assert.ok(result.some((s) => s.slug === 'rug-cleaning-melbourne'));
  assert.equal(result.some((s) => s.slug === 'end-of-lease-cleaning-melbourne'), false);
  assert.equal(result.some((s) => s.slug === 'deep-cleaning-melbourne'), false);
  assert.equal(result.some((s) => s.slug === 'commercial-cleaning-melbourne'), false);
});

test('filterServicesByQueryAndCategory filters by multi-word keyword across descriptions and inclusions', () => {
  const carpetOnly = filterServicesByQueryAndCategory(INITIAL_SERVICES, 'all', 'hot-water wool');
  assert.ok(carpetOnly.some((s) => s.slug === 'carpet-cleaning-melbourne'));

  const specialistMattress = filterServicesByQueryAndCategory(
    INITIAL_SERVICES,
    'specialist',
    'mattress dust mites'
  );
  assert.equal(specialistMattress.length, 1);
  assert.equal(specialistMattress[0].slug, 'mattress-cleaning-melbourne');
});

test('filterServicesByQueryAndCategory finds newly added couch and rug services cleanly', () => {
  const couchResults = filterServicesByQueryAndCategory(INITIAL_SERVICES, 'all', 'COUCH sectional');
  assert.ok(couchResults.some((s) => s.slug === 'couch-cleaning-melbourne'));

  const rugResults = filterServicesByQueryAndCategory(INITIAL_SERVICES, 'all', 'RUG wool pile');
  assert.ok(rugResults.some((s) => s.slug === 'rug-cleaning-melbourne'));
});
