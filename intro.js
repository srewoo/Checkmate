// The opening title over the board ("Checkmate" in gold) while the 3D camera sweeps in and the knight leaps. Once per
// browser session, skipped with any click or key, and it never blocks input: the overlay ignores the pointer.
import { calm } from './motion3d.js';

const KEY = 'checkmate.introShown';
const MS = 3200;

/** Plays once per browser session; `onDone` runs when the title has gone (or was skipped). */
export function playIntro(board3d, onDone) {
  try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, '1'); } catch { /* storage off: show it */ }
  const el = document.getElementById('intro');
  el.hidden = false;
  document.body.classList.add('intro-on');
  let done = false;
  const end = (skipped) => {
    if (done) return;
    done = true;
    el.hidden = true;
    document.body.classList.remove('intro-on');
    if (skipped) board3d?.skipShot();
    removeEventListener('pointerdown', skip, true);
    removeEventListener('keydown', skip, true);
    onDone?.();
  };
  // The skipping press only skips: it must not also pick up a piece or press a button under the title.
  const skip = (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (e.type === 'pointerdown') {
      const eat = (c) => { c.stopPropagation(); c.preventDefault(); };
      addEventListener('click', eat, { capture: true, once: true });
      setTimeout(() => removeEventListener('click', eat, true), 500);
    }
    end(true);
  };
  addEventListener('pointerdown', skip, true);
  addEventListener('keydown', skip, true);
  setTimeout(() => end(false), calm() ? 1200 : MS);
  board3d?.intro();
}
