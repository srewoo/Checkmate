// What to do when the browser drops the 3D board's WebGL context (GPU reset, driver error, sleep/wake).
// three.js restores the context, but the reflection map and canvas-drawn textures don't come back,
// so the board renders dark or black. A fresh page is the only clean state.

/** A second loss within this window after a GPU reload means the GPU keeps failing: stop reloading. */
export const RELOAD_COOLDOWN_MS = 30_000;

/** Modes whose game survives a reload (persist.js saves only these). */
const RESUMABLE = new Set(['local', 'ai']);

/**
 * 'reload' when the game is saved and we haven't just reloaded for the same reason; otherwise '2d'
 * (keep playing on the 2D board for the rest of this page's life).
 */
export function gpuRecovery({ mode, lastReloadAt, now }) {
  const recent = Number.isFinite(lastReloadAt) && now - lastReloadAt < RELOAD_COOLDOWN_MS;
  return RESUMABLE.has(mode) && !recent ? 'reload' : '2d';
}
