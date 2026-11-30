import test from 'node:test';
import assert from 'node:assert/strict';
import { computeBrushSweepPose } from './revealTrajectory.ts';

test('computeBrushSweepPose starts off left edge in upper pass and finishes off left edge in lower pass', () => {
  const start = computeBrushSweepPose(0);
  assert.ok(start.normX < 0);
  assert.ok(start.normY > 0.2 && start.normY < 0.45);
  assert.equal(start.progress, 0);

  const midTurn = computeBrushSweepPose(0.48);
  assert.ok(midTurn.normX > 1.0);
  assert.ok(midTurn.normY > 0.32 && midTurn.normY < 0.68);

  const end = computeBrushSweepPose(1);
  assert.ok(end.normX < 0);
  assert.ok(end.normY > 0.55 && end.normY < 0.8);
  assert.equal(end.progress, 1);
});

test('computeBrushSweepPose keeps transitions continuous across phase boundaries', () => {
  const beforeTurn = computeBrushSweepPose(0.4199);
  const atTurn = computeBrushSweepPose(0.42);
  assert.ok(Math.abs(beforeTurn.normX - atTurn.normX) < 0.02);
  assert.ok(Math.abs(beforeTurn.normY - atTurn.normY) < 0.02);

  const beforePass2 = computeBrushSweepPose(0.5399);
  const atPass2 = computeBrushSweepPose(0.54);
  assert.ok(Math.abs(beforePass2.normX - atPass2.normX) < 0.02);
  assert.ok(Math.abs(beforePass2.normY - atPass2.normY) < 0.02);
});

test('computeBrushSweepPose clamps invalid or out-of-range inputs cleanly', () => {
  assert.equal(computeBrushSweepPose(-2).progress, 0);
  assert.equal(computeBrushSweepPose(5).progress, 1);
  assert.equal(computeBrushSweepPose(Number.NaN).progress, 0);
});
