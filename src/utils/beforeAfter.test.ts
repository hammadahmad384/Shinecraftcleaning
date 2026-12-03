import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BEFORE_AFTER_FOCUS_ZONES,
  clampSliderPosition,
  getFocusZonePreset,
  resolveComparisonMode,
} from './beforeAfter';

test('clampSliderPosition bounds numeric values cleanly between 0 and 100', () => {
  assert.equal(clampSliderPosition(-15), 0);
  assert.equal(clampSliderPosition(125), 100);
  assert.equal(clampSliderPosition(53.6), 54);
  assert.equal(clampSliderPosition(Number.NaN), 50);
});

test('resolveComparisonMode distinguishes full before, split, and full after states', () => {
  assert.equal(resolveComparisonMode(100), 'before');
  assert.equal(resolveComparisonMode(94), 'before');
  assert.equal(resolveComparisonMode(54), 'split');
  assert.equal(resolveComparisonMode(6), 'after');
  assert.equal(resolveComparisonMode(0), 'after');
});

test('getFocusZonePreset returns valid single-space presets with bounded scales', () => {
  assert.equal(BEFORE_AFTER_FOCUS_ZONES.length, 4);
  const couch = getFocusZonePreset('couch');
  assert.equal(couch.serviceSlug, 'couch-cleaning-melbourne');
  assert.ok(couch.scale > 1);
  const rug = getFocusZonePreset('rug');
  assert.equal(rug.serviceSlug, 'rug-cleaning-melbourne');
});
