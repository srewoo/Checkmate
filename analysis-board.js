// Analysis board: move both sides freely and see Stockfish's top three lines for the position on screen. Click a
// line to play its first move; click an earlier move in the list and move a piece to explore a side line.
import { Chess } from './vendor/chess.js';
import { analyseLines } from './engines.js';
import { commit } from './play.js';
import { update, shown } from './hud.js';
import { g, $, on, saveSettings } from './state.js';

const LINES = 3;
const PLIES = 10; // moves shown per line
const box = $('lines');
let asked = null; // fen of the last request, so re-renders don't re-ask
let timer = null;

const fromUci = (u) => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
const evalText = (white) => (Math.abs(white) >= 100000 ? `${white > 0 ? '+' : '−'}Mate` : `${white >= 0 ? '+' : '−'}${Math.abs(white / 100).toFixed(2)}`);

/** "12. Nf3 Nc6 13. Bb5" (or "12… Nc6 13. Bb5" when Black is to move) from a UCI principal variation. */
function sanLine(fen, pv) {
  const c = new Chess(fen);
  const parts = [];
  for (const u of pv.slice(0, PLIES)) {
    const n = c.moveNumber();
    const white = c.turn() === 'w';
    let m;
    try { m = c.move(fromUci(u)); } catch { break; }
    if (white) parts.push(`${n}. ${m.san}`);
    else parts.push(parts.length ? m.san : `${n}… ${m.san}`);
  }
  return parts.join(' ');
}

function playLine(fen, uci) {
  if (shown().fen() !== fen) return;
  while (g.review !== null && g.chess.history().length > g.review) g.chess.undo(); // branch from the reviewed move
  g.review = null;
  commit(fromUci(uci));
}

function render(fen, lines) {
  const white = fen.split(' ')[1] === 'w' ? 1 : -1;
  box.replaceChildren(...lines.map((l) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    const score = document.createElement('b');
    score.textContent = evalText(white * l.score);
    btn.append(score, ` ${sanLine(fen, l.pv ?? [l.uci])}`);
    btn.onclick = () => playLine(fen, l.uci);
    li.append(btn);
    return li;
  }));
}

on('update', () => {
  box.hidden = g.settings.mode !== 'analysis';
  if (box.hidden) { asked = null; return; }
  const pos = shown();
  const fen = pos.fen();
  if (fen === asked) return;
  asked = fen;
  clearTimeout(timer);
  if (pos.isGameOver()) { box.textContent = ''; return; }
  box.textContent = 'Stockfish is thinking…';
  timer = setTimeout(async () => { // short wait: arrowing through the move list shouldn't queue a search per step
    const lines = await analyseLines(fen, LINES, 900);
    if (asked !== fen || g.settings.mode !== 'analysis') return;
    if (!lines?.length) { box.textContent = 'Stockfish is unavailable here.'; return; }
    render(fen, lines);
  }, 250);
});

/** Result card → Analyse: keep the moves, drop the clock and the opponent, and explore. */
$('analyseBtn').onclick = () => {
  $('result').close();
  Object.assign(g, { clock: null, myColor: null, ended: null, drawOffer: null, thinking: false });
  g.settings.mode = 'analysis';
  saveSettings();
  update();
};

on('gameover', () => { $('analyseBtn').hidden = !g.chess.history().length || g.settings.mode === 'online'; });
