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
