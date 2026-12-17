// Endgame drills: a set position against full-strength Stockfish. "Win" drills pass on a win; "hold" drills pass
// on a draw or after HOLD_MOVES of your moves without losing.
import { DRILLS, drillById, playerColor, drillPassed, HOLD_MOVES } from './endgames.js';
import { endGame } from './play.js';
import { toast } from './toast.js';
import { g, $, heard, on, modes, isOver } from './state.js';

const active = () => g.settings.mode === 'drill';
const drill = () => drillById(g.settings.drill);

$('drillSel').replaceChildren(...DRILLS.map((d) => new Option(`${d.name} · ${d.goal === 'win' ? 'win it' : 'hold it'}`, d.id)));
modes.drill = { setup: () => ({ fen: drill().fen, myColor: playerColor(drill()) }) };

on('newgame', () => {
  if (!active()) return;
  const d = drill();
  g.opponent = 'Stockfish';
  heard(`${d.name}: ${d.goal === 'win' ? 'win against full-strength Stockfish' : `hold for ${HOLD_MOVES} moves without losing`}. ${d.tip}`);
});

on('move', ({ m }) => {
  if (!active() || isOver() || drill().goal !== 'hold' || m.color !== g.myColor) return;
  const mine = Math.ceil(g.chess.history().length / 2); // the player moves first in every drill
  if (mine >= HOLD_MOVES) endGame({ winner: null, reason: `Held for ${HOLD_MOVES} moves` });
});

on('gameover', ({ r }) => {
  if (!active()) return;
  const passed = drillPassed(drill(), r, g.myColor);
  $('resultExtra').textContent = passed ? 'Drill passed!' : `Not this time. ${drill().tip}`;
  toast(passed ? 'Drill passed!' : 'Drill failed: try again', passed ? 'great' : 'mistake');
});
