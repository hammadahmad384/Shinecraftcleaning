import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOOKING_WIZARD_STEPS,
  computeWizardProgress,
  getWizardStepsForMode,
  QUOTE_WIZARD_STEPS,
} from './wizardProgress.ts';

test('computeWizardProgress starts at step 1 with 0 track fill and only step 1 current', () => {
  const result = computeWizardProgress(1, false);
  assert.equal(result.currentStep, 1);
  assert.equal(result.totalSteps, 6);
  assert.equal(result.trackScaleX, 0);
  assert.equal(result.percentComplete, 0);
  assert.equal(result.stepsRemaining, 5);
  assert.equal(result.stepStates[0].status, 'current');
  assert.equal(result.stepStates[0].canNavigate, false);
  assert.equal(result.stepStates[1].status, 'upcoming');
});

test('computeWizardProgress marks earlier steps completed and navigable when on step 4', () => {
  const result = computeWizardProgress(4, false);
  assert.equal(result.currentStep, 4);
  assert.equal(Number(result.trackScaleX.toFixed(2)), 0.6);
  assert.equal(result.percentComplete, 50);
  assert.equal(result.stepsRemaining, 2);

  assert.deepEqual(
    result.stepStates.map((s) => s.status),
    ['completed', 'completed', 'completed', 'current', 'upcoming', 'upcoming']
  );
  assert.deepEqual(
    result.stepStates.map((s) => s.canNavigate),
    [true, true, true, false, false, false]
  );
});

test('computeWizardProgress preserves forward navigation for previously visited steps', () => {
  const result = computeWizardProgress(2, false, BOOKING_WIZARD_STEPS, 5);
  assert.equal(result.currentStep, 2);
  assert.equal(result.maxReachedStep, 5);
  assert.deepEqual(
    result.stepStates.map((s) => s.status),
    ['completed', 'current', 'upcoming', 'upcoming', 'upcoming', 'upcoming']
  );
  assert.deepEqual(
    result.stepStates.map((s) => s.isVisited),
    [true, false, true, true, true, false]
  );
  assert.deepEqual(
    result.stepStates.map((s) => s.canNavigate),
    [true, false, true, true, true, false]
  );
});

test('computeWizardProgress reaches full track on step 6 and marks all completed on submission', () => {
  const reviewStep = computeWizardProgress(6, false);
  assert.equal(reviewStep.trackScaleX, 1);
  assert.equal(reviewStep.stepsRemaining, 0);
  assert.equal(reviewStep.stepStates[5].status, 'current');

  const submitted = computeWizardProgress(6, true);
  assert.equal(submitted.trackScaleX, 1);
  assert.equal(submitted.percentComplete, 100);
  assert.equal(submitted.stepsRemaining, 0);
  assert.ok(submitted.stepStates.every((s) => s.status === 'completed'));
  assert.ok(submitted.stepStates.every((s) => s.canNavigate === false));
});

test('computeWizardProgress clamps out-of-range step values safely and resolves mode steps', () => {
  assert.equal(computeWizardProgress(0, false).currentStep, 1);
  assert.equal(computeWizardProgress(99, false).currentStep, QUOTE_WIZARD_STEPS.length);
  assert.equal(getWizardStepsForMode('booking')[3].label, 'Date & Time');
  assert.equal(getWizardStepsForMode('quote')[3].label, 'Schedule');
});
