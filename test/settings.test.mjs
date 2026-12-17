import { test } from 'node:test';
import assert from 'node:assert/strict';

test('settings: the 3D board comes back on once for older saves, then the choice sticks', async () => {
  globalThis.document ??= { getElementById: () => null }; // state.js reads nothing from the page at import
  const { migrateSettings } = await import('../state.js');
  assert.deepEqual(migrateSettings({ tilt: false, theme: 'marble' }), { tilt: true, theme: 'marble', v: 2 }); // saved off by the old fallback
  assert.deepEqual(migrateSettings({}), { tilt: true, v: 2 }); // fresh install
  assert.deepEqual(migrateSettings({ tilt: false, v: 2 }), { tilt: false, v: 2 }); // turned off on purpose later
});

test('settings: defaults for a new install', async () => {
  globalThis.document ??= { getElementById: () => null };
  const { DEFAULTS } = await import('../state.js');
  assert.deepEqual(
    { mode: DEFAULTS.mode, clock: DEFAULTS.clock, color: DEFAULTS.color, level: DEFAULTS.level, style: DEFAULTS.style, engine: DEFAULTS.engine, scene: DEFAULTS.scene, theme: DEFAULTS.theme },
    { mode: 'ai', clock: '10+0', color: 'w', level: 'easy', style: 'balanced', engine: 'chrome', scene: 'park', theme: 'marble' },
  );
  assert.deepEqual(
    { tilt: DEFAULTS.tilt, speak: DEFAULTS.speak, ambient: DEFAULTS.ambient, sfx: DEFAULTS.sfx, react: DEFAULTS.react, evalBar: DEFAULTS.evalBar, blind: DEFAULTS.blind },
    { tilt: true, speak: false, ambient: false, sfx: false, react: true, evalBar: true, blind: false },
  );
});
