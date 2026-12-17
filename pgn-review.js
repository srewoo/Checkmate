// Review your own game: paste a PGN in settings, pick the side you played, and it loads on a local board with the
// result card's accuracy summary, coach card and skill-profile update, like a game played here.
import { parsePgn } from './pgn.js';
import { SITES, validUsername, fetchGames } from './import-games.js';
import { newGame } from './play.js';
import { analyse } from './replay.js';
import { showResult } from './dialogs.js';
import { update } from './hud.js';
import { g, $, heard, isOver, emit, saveSettings, sideName } from './state.js';

function review() {
  const r = parsePgn($('pgnIn').value);
  if (r.error) { $('pgnStatus').textContent = r.error; return; }
  const side = $('settingsForm').pgnSide.value === 'b' ? 'b' : 'w';
  $('pgnStatus').textContent = '';
  $('settings').close();
  g.settings.mode = 'local'; // a reviewed game sits on a 2-player board: no computer, no clock
  saveSettings();
  newGame(false);
  g.clock = null;
  g.chess.loadPgn(r.pgn);
  g.reviewSide = side;
  g.view.flipped = side === 'b';
  g.view.last = g.chess.history({ verbose: true }).at(-1);
  const over = isOver();
  update(); // a finished game is announced here, which also starts the analysis
  const h = r.headers;
  const result = h.Result && h.Result !== '*' ? ` · ${h.Result}` : '';
  showResult('Game review', `${h.White ?? 'White'} vs ${h.Black ?? 'Black'}${result} · you played ${sideName(side)}`, r.pgn, () => emit('rematch'));
  $('replayBtn').hidden = false;
  if (!over) analyse();
  heard(`Reviewing your game as ${sideName(side)}. Click any move to see it.`);
}

$('pgnReview').onclick = review;

// ---- fetch recent games: the site's host permission is asked for on the click, only for that site ----
const USER_KEY = 'checkmate.importUser'; // device-only convenience, not synced
try { $('importUser').value = localStorage.getItem(USER_KEY) ?? ''; } catch { /* storage disabled */ }

function listGames(games) {
  $('importList').replaceChildren(...games.map((gm) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = `${gm.date} · ${gm.white} vs ${gm.black} · ${gm.result}`; // textContent: names come from the site
    btn.onclick = () => {
      $('pgnIn').value = gm.pgn;
      $('settingsForm').pgnSide.value = gm.side;
      review();
    };
    li.append(btn);
    return li;
  }));
}

$('importBtn').onclick = async () => {
  const site = SITES[$('importSite').value] ? $('importSite').value : 'lichess';
  const user = $('importUser').value.trim();
  const status = (t) => { $('pgnStatus').textContent = t; };
  if (!validUsername(user)) return status('Enter your username (letters, digits, _ or -).');
  // must be the first await: the permission prompt needs the click's user activation
  const granted = await chrome.permissions?.request({ origins: [SITES[site].origin] }).catch(() => false);
  if (!granted) return status(`Checkmate needs permission to read your games from ${SITES[site].label}.`);
  try { localStorage.setItem(USER_KEY, user); } catch { /* not persisted */ }
  $('importBtn').disabled = true;
  status(`Fetching your games from ${SITES[site].label}…`);
  try {
    const games = await fetchGames(site, user);
    listGames(games);
    status(games.length ? 'Pick a game to review.' : 'No standard games found.');
  } catch (err) {
    listGames([]);
    status(err instanceof TypeError ? 'Couldn\'t reach the site. Check your connection.' : err.message);
  } finally { $('importBtn').disabled = false; }
};
