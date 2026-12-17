// Opening trainer: play one side of a book line; the computer answers with book moves, a wrong move is taken back
// with the book move shown, and when the line ends Stockfish plays on. State is read off the move history, so undo
// and resumed positions need no bookkeeping.
import { TRAINABLE, openingById, bookStatus } from './openings.js';
import { commit, maybeAI } from './play.js';
import { update } from './hud.js';
import { toast } from './toast.js';
import { g, $, heard, on, modes, sideName } from './state.js';

const active = () => g.settings.mode === 'opening';
const opening = () => openingById(g.settings.opening);
const status = () => bookStatus(opening().line, g.chess.history());
const later = (ms, fn) => { const gid = g.gameId; setTimeout(() => { if (gid === g.gameId && active()) fn(); }, ms); };

$('openingSel').replaceChildren(...TRAINABLE.map((o) => new Option(`${o.name} · as ${sideName(o.side)}`, o.id)));
modes.opening = { setup: () => ({ myColor: opening().side }) };

function finish() {
  g.bookDone = true;
  g.hintMove = null; // hints come from Stockfish from here on
  g.opponent = 'Computer';
  toast(`Line complete: ${opening().name}`, 'great');
  heard(`That's the whole ${opening().name} line. Play on against the computer.`);
  update();
  maybeAI();
}

/** Plays the book reply when it's the computer's turn, or finishes when the line is done. */
function step() {
  if (!active() || g.bookDone) return;
  const st = status();
  if (!st.ok) return;
  if (st.done) return finish();
  if (g.chess.turn() === g.myColor) return;
  g.busy = true;
  update();
  later(450, () => { g.busy = false; commit(st.next, 'computer'); });
}

on('newgame', () => {
  if (!active()) return;
  g.bookDone = false;
  g.opponent = 'Book';
  g.hintMove = () => status().next;
  heard(`Opening trainer: ${opening().name}. You play ${sideName(g.myColor)}. Play the book moves.`);
  step();
});

on('move', ({ by }) => {
  if (!active() || g.bookDone) return;
  const st = status();
  if (st.ok) return step();
  if (by !== 'human') return;
  g.busy = true;
  heard(`Not the book move. The ${opening().name} plays ${st.expected} here.`);
  toast(`Book move: ${st.expected}`, 'mistake');
  later(1100, () => {
    g.chess.undo();
    g.busy = false;
    g.view.last = g.chess.history({ verbose: true }).at(-1);
    update();
  });
});

on('undo', () => {
  if (!active()) return;
  const st = status();
  g.bookDone = st.ok ? st.done : true;
  g.hintMove = g.bookDone ? null : () => status().next;
  step();
});
