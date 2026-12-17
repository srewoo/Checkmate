// Progress sync across the player's Chrome browsers via chrome.storage.sync. localStorage stays the working copy
// (every module reads it synchronously); `store` mirrors writes of the synced keys up, and `pullSynced` brings newer
// copies down once at startup, before the game modules load. Last write wins per key.
export const SYNCED = ['checkmate.settings', 'checkmate.ladder', 'checkmate.skills', 'checkmate.achievements', 'checkmate.puzzles', 'checkmate.streak'];
const STAMPS = 'checkmate.syncStamps'; // key -> when this device last wrote or pulled it
const ITEM_LIMIT = 8192; // chrome.storage.sync QUOTA_BYTES_PER_ITEM (value JSON + key length)

const readStamps = (local) => { try { return JSON.parse(local.getItem(STAMPS)) ?? {}; } catch { return {}; } };

/** Remote entries ({key: {v, at}}) newer than this device's copy: [[key, value, at]]. */
export function newerRemote(remote, stamps) {
  return SYNCED.filter((k) => typeof remote?.[k]?.v === 'string' && remote[k].at > (stamps[k] ?? 0)).map((k) => [k, remote[k].v, remote[k].at]);
}

/** Copies newer synced values into `local`. Resolves to the keys it updated; never throws. */
export async function pullSynced(local = globalThis.localStorage, area = globalThis.chrome?.storage?.sync) {
  if (!area || !local) return [];
  try {
    const stamps = readStamps(local);
    const fresh = newerRemote(await area.get(SYNCED), stamps);
    for (const [k, v, at] of fresh) { local.setItem(k, v); stamps[k] = at; }
    if (fresh.length) local.setItem(STAMPS, JSON.stringify(stamps));
    return fresh.map(([k]) => k);
  } catch (err) { console.warn('[checkmate] sync pull failed:', err); return []; }
}

/** A localStorage stand-in whose writes to synced keys are batched up to `area` after `delay` ms. */
export function createStore(local, area, { delay = 4000, now = Date.now } = {}) {
  const dirty = new Set();
  let timer = null;
  const flush = async () => {
    clearTimeout(timer);
    timer = null;
    if (!area || !dirty.size) return;
    const stamps = readStamps(local);
    const batch = {};
    for (const k of dirty) {
      const item = { v: local.getItem(k), at: now() };
      if (item.v === null || JSON.stringify(item).length + k.length > ITEM_LIMIT) continue; // too big: stays local
      batch[k] = item;
      stamps[k] = item.at;
    }
    dirty.clear();
    if (!Object.keys(batch).length) return;
    try { await area.set(batch); local.setItem(STAMPS, JSON.stringify(stamps)); } catch (err) { console.warn('[checkmate] sync push failed:', err); }
  };
  return {
    getItem: (k) => local.getItem(k),
    removeItem: (k) => local.removeItem(k),
    setItem(k, v) {
      local.setItem(k, v);
      if (!SYNCED.includes(k) || !area) return;
      dirty.add(k);
      timer ??= setTimeout(flush, delay); // one sync write per burst: well under 120 writes/min
    },
    flush,
  };
}

const browser = typeof window !== 'undefined' && typeof localStorage !== 'undefined';
/** The store every module saves through. */
export const store = browser ? createStore(localStorage, globalThis.chrome?.storage?.sync) : null;
if (browser) addEventListener('pagehide', () => { store.flush(); });
