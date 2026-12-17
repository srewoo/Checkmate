// Blindfold play: the Peek button and the spoken questions ("where is my queen?", "what's on e4?"). The pieces
// themselves are hidden by hud.js; answers are spoken whether or not "Read moves aloud" is on, since they were asked.
import { describeWhere, describeSquare, resolveSide } from './blindfold.js';
import { speak } from './voice.js';
import { update, shown } from './hud.js';
import { g, $, heard } from './state.js';

const PEEK_MS = 3000;
const say = (text) => { heard(text); speak(text); };

export function peek() {
  g.peekUntil = Date.now() + PEEK_MS;
  update();
  setTimeout(update, PEEK_MS + 50);
}

/** Voice commands, merged into play.js's runCmd by game.js. */
export const blindCmds = {
  where: ({ piece, side }) => say(describeWhere(shown(), { piece, color: resolveSide(side, g.myColor, shown().turn()) })),
  what: ({ square }) => say(describeSquare(shown(), square)),
  peek,
};

$('peek').onclick = peek;
