// Entry point: builds the board, wires buttons, voice, online play and settings, then starts or resumes a game.
// Game state lives in state.js, rendering in hud.js, moves and commands in play.js; feature modules subscribe to events.
import { createBoard3D } from './board3d.js';
import { setupSettings } from './settings-ui.js';
import { setupVoice } from './voice-ui.js';
import { setupOnline } from './online.js';
import { setAmbient } from './ambient.js';
import { loadGame } from './persist.js';
import { gpuRecovery } from './gpu-recovery.js';
import { playIntro } from './intro.js';
import { setupLobby } from './lobby.js';
import { update } from './hud.js';
import { commit, onSquare, hint, newGame, resign, offerDraw, onPeerMessage, runCmd } from './play.js';
import { renderLadderInfo } from './ladder-ui.js';
import { renderAchievements } from './achievements-ui.js';
import { renderSkills } from './trainer.js';
import './coach.js';
import './puzzle-mode.js';
import './replay.js';
import './pgn-review.js';
import './emotes.js';
import './analysis-board.js';
import './opening-mode.js';
import './drill-mode.js';
import { blindCmds } from './blindfold-ui.js';
import { onlineOpened, onlineClosed } from './online-game.js';
import { g, $, heard, canHumanMove, saveSettings } from './state.js';

const { settings } = g;

g.online = setupOnline({ onOpen: onlineOpened, onClose: onlineClosed, onMessage: onPeerMessage });
Object.assign(runCmd, blindCmds); // "where is my queen", "what's on e4", "peek"

let audioUnlocked = false; // autoplay policy: sound may only start after a user gesture
const GPU_RELOAD_KEY = 'checkmate.gpuReloadAt';
let gpuFailed = false; // 3D gave up for this page: stay on the 2D board without touching the saved setting
function onContextLost() {
  const lastReloadAt = Number(sessionStorage.getItem(GPU_RELOAD_KEY) ?? NaN);
  const action = gpuRecovery({ mode: settings.mode, lastReloadAt, now: Date.now() });
  console.warn(`[checkmate] WebGL context lost; recovering with: ${action}`);
  if (action === 'reload') {
    sessionStorage.setItem(GPU_RELOAD_KEY, String(Date.now()));
    location.reload(); // the unfinished game is in localStorage (hud.js) and resumes on load
    return;
  }
  gpuFailed = true;
  heard('The graphics driver reset twice, so this window switched to the 2D board. Reopen the window to try 3D again.');
  g.board3d?.stop();
  g.board3d = null;
  applyLook();
  update();
}
function applyLook() {
  document.body.dataset.scene = settings.scene;
  if (settings.tilt && !g.board3d && !gpuFailed) {
    try { g.board3d = createBoard3D($('board3d'), onSquare, () => { $('hint').hidden = true; }, onContextLost); } catch (err) {
      // not saved: right after a GPU crash WebGL can be briefly unavailable, and turning 3D off for good would
      // leave every later window on the 2D board. The next window tries 3D again.
      console.warn('[checkmate] WebGL unavailable, using the 2D board:', err);
      gpuFailed = true;
      heard('3D graphics are unavailable right now, so this window uses the 2D board. Reopen the window to try 3D again.');
    }
  }
  g.board3d?.setScene(settings.scene);
  g.board3d?.setTheme(settings.theme);
  document.body.dataset.theme = settings.theme;
  document.body.classList.toggle('three', Boolean(g.board3d && settings.tilt));
  $('board3d').hidden = !(g.board3d && settings.tilt);
  if (audioUnlocked) setAmbient(settings.scene, settings.ambient);
}
document.addEventListener('pointerdown', () => { audioUnlocked = true; applyLook(); }, { once: true });

$('board').addEventListener('click', (e) => onSquare(e.target.closest('[data-sq]')?.dataset.sq));
// ponytail: 64 tab stops on the 2D fallback board; a roving tabindex if anyone finds it tedious
$('board').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSquare(e.target.dataset.sq); } });
$('hintBtn').onclick = hint;
$('undo').onclick = runCmd.undo;
$('flip').onclick = runCmd.flip;
$('newGame').onclick = runCmd.new;
$('resign').onclick = resign;
$('draw').onclick = offerDraw;

function setPanelMin(min) {
  settings.panelMin = min;
  $('panel').classList.toggle('min', min);
  const label = min ? 'Show controls' : 'Minimise controls';
  $('panelToggle').title = label;
  $('panelToggle').setAttribute('aria-label', label);
  $('panelToggle').setAttribute('aria-expanded', String(!min));
}
$('panelToggle').onclick = () => { setPanelMin(!settings.panelMin); saveSettings(); };
setPanelMin(settings.panelMin);

setupVoice({ chess: g.chess, commit, canHumanMove, runCmd, heard });

setupSettings(settings, {
  onOpen() { renderLadderInfo(); renderAchievements(); renderSkills(); },
  onLive() { applyLook(); saveSettings(); },
  onStart() {
    if (settings.mode !== 'online') g.online.disconnect();
    saveSettings();
    applyLook();
    newGame();
  },
});

if (settings.mode === 'online') settings.mode = 'local'; // a reopened window has no live connection
if (settings.engine !== 'chrome') settings.engine = 'stockfish'; // pre-Stockfish saves said 'classic'
applyLook();
const resumed = loadGame(localStorage, settings);
newGame(true, resumed);
if (resumed) heard('Welcome back. Your last game is restored.');
const lobby = setupLobby({
  start(patch) {
    Object.assign(settings, patch);
    g.online.disconnect();
    saveSettings();
    applyLook();
    newGame();
  },
});
playIntro(settings.tilt ? g.board3d : null, () => { if (!resumed) lobby.open(); }); // a restored game goes straight back to its board
