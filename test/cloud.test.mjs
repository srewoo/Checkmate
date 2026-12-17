import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, pullSynced, newerRemote, SYNCED } from '../cloud.js';

const memory = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m };
};
const fakeArea = (data = {}) => ({ data, sets: 0, async get(keys) { return Object.fromEntries(keys.filter((k) => k in data).map((k) => [k, data[k]])); }, async set(o) { this.sets++; Object.assign(data, o); } });

test('sync: only newer remote copies of synced keys are pulled', () => {
  const remote = { 'checkmate.ladder': { v: '{"a":1}', at: 50 }, 'checkmate.skills': { v: '{}', at: 10 }, 'checkmate.game': { v: 'x', at: 99 } };
  assert.deepEqual(newerRemote(remote, { 'checkmate.skills': 20 }), [['checkmate.ladder', '{"a":1}', 50]]);
});

test('sync: pull writes newer values locally and remembers their stamps', async () => {
  const local = memory({ 'checkmate.ladder': 'old' });
  const area = fakeArea({ 'checkmate.ladder': { v: 'new', at: 5 } });
  assert.deepEqual(await pullSynced(local, area), ['checkmate.ladder']);
  assert.equal(local.getItem('checkmate.ladder'), 'new');
  assert.deepEqual(await pullSynced(local, area), []); // second pull: already up to date
  assert.deepEqual(await pullSynced(local, undefined), []); // no chrome.storage (tests, plain pages): no-op
});

test('sync: writes to synced keys go up in one batch; others stay local', async () => {
  const local = memory();
  const area = fakeArea();
  let t = 1000;
  const store = createStore(local, area, { delay: 60000, now: () => t });
  store.setItem('checkmate.ladder', '{"rating":900}');
  store.setItem('checkmate.skills', '{}');
  store.setItem('checkmate.game', '{"pgn":""}');
  await store.flush();
  assert.equal(area.sets, 1);
  assert.deepEqual(Object.keys(area.data).sort(), ['checkmate.ladder', 'checkmate.skills']);
  assert.equal(area.data['checkmate.ladder'].at, 1000);
  assert.equal(local.getItem('checkmate.game'), '{"pgn":""}');
  // a later pull on this device doesn't re-download what it just pushed
  t = 2000;
  assert.deepEqual(await pullSynced(local, area), []);
});

test('sync: values over the per-item quota stay local', async () => {
  const area = fakeArea();
  const store = createStore(memory(), area, { delay: 60000 });
  store.setItem(SYNCED[0], 'x'.repeat(9000));
  await store.flush();
  assert.equal(area.sets, 0);
});
