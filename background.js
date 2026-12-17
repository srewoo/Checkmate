// Opens the game in a popup window rather than the action popup: an action popup closes on blur,
// which would drop the mic and any online connection, and it can't show the mic permission prompt.
// The window reopens at the size and place the player last left it.
const URL = chrome.runtime.getURL('game.html');
const BOUNDS = 'windowBounds'; // storage.local: {width, height, left, top}
const DEFAULT = { width: 560, height: 860 };
const MIN = { width: 360, height: 520 };

/** Saved bounds, sanity-checked: a corrupt or tiny entry falls back to the default size. */
export function windowOptions(saved) {
  const ok = (n) => Number.isInteger(n);
  if (!saved || !ok(saved.width) || !ok(saved.height)) return { ...DEFAULT };
  const size = { width: Math.max(MIN.width, saved.width), height: Math.max(MIN.height, saved.height) };
  return ok(saved.left) && ok(saved.top) ? { ...size, left: saved.left, top: saved.top } : size;
}

chrome.action.onClicked.addListener(async () => {
  const [open] = await chrome.runtime.getContexts({ contextTypes: ['TAB'], documentUrls: [URL] });
  if (open) return chrome.windows.update(open.windowId, { focused: true });
  const { [BOUNDS]: saved } = await chrome.storage.local.get(BOUNDS);
  const win = await chrome.windows.create({ url: URL, type: 'popup', ...windowOptions(saved) });
  await chrome.storage.session.set({ gameWindow: win.id }); // the service worker may sleep; session storage survives that
});

chrome.windows.onBoundsChanged.addListener(async (win) => {
  const { gameWindow } = await chrome.storage.session.get('gameWindow');
  if (win.id !== gameWindow) return;
  const { width, height, left, top } = win;
  await chrome.storage.local.set({ [BOUNDS]: { width, height, left, top } });
});
