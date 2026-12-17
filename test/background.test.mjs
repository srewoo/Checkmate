import { test } from 'node:test';
import assert from 'node:assert/strict';

test('window: saved bounds are reused, bad ones fall back to the default', async () => {
  globalThis.chrome = { runtime: { getURL: (p) => p }, action: { onClicked: { addListener() {} } }, windows: { onBoundsChanged: { addListener() {} } } };
  const { windowOptions } = await import('../background.js');
  assert.deepEqual(windowOptions(undefined), { width: 560, height: 860 });
  assert.deepEqual(windowOptions({ width: 'x', height: 3 }), { width: 560, height: 860 });
  assert.deepEqual(windowOptions({ width: 900, height: 1000, left: 10, top: 20 }), { width: 900, height: 1000, left: 10, top: 20 });
  assert.deepEqual(windowOptions({ width: 100, height: 100 }), { width: 360, height: 520 });
});
