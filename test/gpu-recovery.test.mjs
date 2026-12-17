import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gpuRecovery, RELOAD_COOLDOWN_MS } from '../gpu-recovery.js';

const NOW = 1_000_000;

test('a saved local or computer game reloads to get a fresh GPU context', () => {
  assert.equal(gpuRecovery({ mode: 'local', lastReloadAt: null, now: NOW }), 'reload');
  assert.equal(gpuRecovery({ mode: 'ai', lastReloadAt: null, now: NOW }), 'reload');
});

test('online and puzzle games fall back to 2D: a reload would drop the connection or the puzzle', () => {
  assert.equal(gpuRecovery({ mode: 'online', lastReloadAt: null, now: NOW }), '2d');
  assert.equal(gpuRecovery({ mode: 'puzzle', lastReloadAt: null, now: NOW }), '2d');
});

test('a second loss right after a GPU reload falls back to 2D instead of looping', () => {
  assert.equal(gpuRecovery({ mode: 'ai', lastReloadAt: NOW - 5_000, now: NOW }), '2d');
  assert.equal(gpuRecovery({ mode: 'ai', lastReloadAt: NOW - RELOAD_COOLDOWN_MS - 1, now: NOW }), 'reload');
});

test('a garbage timestamp from storage is treated as no previous reload', () => {
  assert.equal(gpuRecovery({ mode: 'local', lastReloadAt: Number('junk'), now: NOW }), 'reload');
});

test('pixel budget: big Retina windows render below their native density, small ones keep supersampling', async () => {
  const { pixelRatioFor, PIXEL_BUDGET } = await import('../renderer3d.js');
  assert.equal(pixelRatioFor(560, 860, 2), 2); // the default popup window
  const r = pixelRatioFor(1728, 1080, 2);
  assert.ok(r < 2 && 1728 * 1080 * r * r <= PIXEL_BUDGET + 1);
  assert.equal(pixelRatioFor(100000, 100000, 2), 0.75); // never below this floor
});
