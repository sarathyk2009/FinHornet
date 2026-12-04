import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HERO_MORPH_INTERVAL_MS,
  HERO_MORPH_PHRASES,
  getNextMorphIndex,
  getWordMorphPhase,
} from './typewriter.ts';

test('HERO_MORPH_PHRASES contains all 4 required vertical morph phrases in order', () => {
  assert.equal(HERO_MORPH_INTERVAL_MS, 2800);
  assert.deepEqual(HERO_MORPH_PHRASES, [
    'with FinHornet AI',
    'Prometric CBT Timing',
    'Standard Costing & Variances',
    'Financial Planning & Analytics',
  ]);
});

test('getNextMorphIndex cycles sequentially and wraps back to 0', () => {
  assert.equal(getNextMorphIndex(0, 4), 1);
  assert.equal(getNextMorphIndex(1, 4), 2);
  assert.equal(getNextMorphIndex(2, 4), 3);
  assert.equal(getNextMorphIndex(3, 4), 0);
});

test('getWordMorphPhase assigns active, exiting, and waiting states cleanly', () => {
  assert.equal(getWordMorphPhase(0, 0, null), 'active');
  assert.equal(getWordMorphPhase(1, 0, null), 'waiting');

  assert.equal(getWordMorphPhase(1, 1, 0), 'active');
  assert.equal(getWordMorphPhase(0, 1, 0), 'exiting');
  assert.equal(getWordMorphPhase(2, 1, 0), 'waiting');
  assert.equal(getWordMorphPhase(3, 1, 0), 'waiting');
});
