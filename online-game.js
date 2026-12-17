// Online session around the moves: on connect the host (White) shares its time control and, after a reconnect,
// the game so far and both clocks, so a dropped connection resumes instead of starting over.
import { Chess } from './vendor/chess.js';
import { CONTROLS, parseControl } from './clock.js';
import { newGame } from './play.js';
import { update } from './hud.js';
import { g, $, heard, sideName, isOver, on } from './state.js';

const MAX_PLIES = 600;
const inProgress = () => g.settings.mode === 'online' && g.chess.history().length > 0 && !isOver();
const ms = (x, fallback) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : fallback);

export function onlineOpened(color) {
  const resume = inProgress();
  g.settings.mode = 'online';
  Object.assign(g, { newOffer: null, drawOffer: null }); // offers made before a drop died with the old connection
  if (color === 'w') {
    if (!resume) { g.onlineClock = $('settingsForm').clock.value; newGame(false); } // the dialog's pick, unsaved
    const c = g.clock?.state();
    g.online.send({ t: 'hello', clock: g.onlineClock, moves: resume ? g.chess.history().join(' ') : '', w: c?.w, b: c?.b });
  } else if (!resume) newGame(false); // the host's hello brings the clock
  $('settings').close();
  heard(resume ? 'Reconnected. The game continues.' : `Connected. You play ${sideName(color)}.`);
}

export function onlineClosed() {
  g.clock?.stop(); // nobody's time runs while disconnected
  update();
  heard('Opponent disconnected. To resume, the same player hosts again and you swap new codes.');
}

/** Guest: take the host's clock and, on a reconnect, its moves. Every SAN is replayed through chess.js. */
function applyHello(msg) {
  g.onlineClock = CONTROLS.includes(msg.clock) ? msg.clock : 'off';
  const moves = typeof msg.moves === 'string' && msg.moves ? msg.moves.split(' ').slice(0, MAX_PLIES) : [];
  const c = new Chess();
  try { for (const san of moves) c.move(san); } catch {
    heard('Couldn\'t restore the host\'s game, so a new one starts.');
    return newGame(false);
  }
  const ctl = parseControl(g.onlineClock);
  const clock = ctl && { w: ms(msg.w, ctl.base), b: ms(msg.b, ctl.base), turn: c.turn() };
  newGame(false, moves.length ? { pgn: c.pgn(), clock } : null);
}

on('peer', (msg) => { if (msg.t === 'hello' && g.online.color === 'b') applyHello(msg); });
