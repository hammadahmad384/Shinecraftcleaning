import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_SERVICES } from '../data/melbourneSeed.ts';
import { filterServicesByQueryAndCategory } from './serviceFilter.ts';

test('filterServicesByQueryAndCategory returns all services when category is all and query is blank', () => {
  const result = filterServicesByQueryAndCategory(INITIAL_SERVICES, 'all', '   ');
  assert.equal(result.length, INITIAL_SERVICES.length);
});

test('filterServicesByQueryAndCategory filters by category and multi-word keyword across descriptions and inclusions', () => {
  const carpetOnly = filterServicesByQueryAndCategory(INITIAL_SERVICES, 'all', 'hot-water wool');
  assert.ok(carpetOnly.some((s) => s.slug === 'carpet-cleaning-melbourne'));

  const specialistMattress = filterServicesByQueryAndCategory(
    INITIAL_SERVICES,
    'specialist',
    'mattress'
  );
  assert.equal(specialistMattress.length, 1);
  assert.equal(specialistMattress[0].slug, 'mattress-cleaning-melbourne');

  const commercialMismatch = filterServicesByQueryAndCategory(
    INITIAL_SERVICES,
    'commercial',
    'mattress'
  );
  assert.equal(commercialMismatch.length, 0);
});

test('filterServicesByQueryAndCategory handles case-insensitive bond/vacate keyword searches', () => {
  const result = filterServicesByQueryAndCategory(INITIAL_SERVICES, 'all', 'VACATE');
  assert.ok(result.some((s) => s.slug === 'end-of-lease-cleaning-melbourne'));
});
