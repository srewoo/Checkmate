import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bumpStreak, liveStreak, loadStreak, dayKey } from '../streak.js';

test('streak: grows on consecutive days, holds the same day, resets after a gap', () => {
  let s = { days: 0, best: 0, last: null };
  s = bumpStreak(s, '2026-12-30');
  assert.deepEqual(s, { days: 1, best: 1, last: '2026-12-30' });
  assert.equal(bumpStreak(s, '2026-12-30'), s);
  s = bumpStreak(s, '2026-12-31');
  s = bumpStreak(s, '2027-01-01'); // across a month and a year
  assert.deepEqual(s, { days: 3, best: 3, last: '2027-01-01' });
  s = bumpStreak(s, '2027-01-04');
  assert.deepEqual(s, { days: 1, best: 3, last: '2027-01-04' });
});

test('streak: alive today and yesterday, gone after that; bad storage starts fresh', () => {
  const s = { days: 4, best: 6, last: '2026-03-10' };
  assert.equal(liveStreak(s, '2026-03-10'), 4);
  assert.equal(liveStreak(s, '2026-03-11'), 4);
  assert.equal(liveStreak(s, '2026-03-12'), 0);
  assert.deepEqual(loadStreak({ getItem: () => '{"days":"x"}' }), { days: 0, best: 0, last: null });
  assert.deepEqual(loadStreak({ getItem: () => { throw new Error('off'); } }), { days: 0, best: 0, last: null });
  assert.match(dayKey(new Date(2026, 0, 5)), /^2026-01-05$/);
});
