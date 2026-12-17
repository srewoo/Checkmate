// Home screen: every way to play as one-click cards, each with the player's own standing on it (next ladder opponent,
// daily puzzle, best Rush, weak spot), plus the day streak. Opens after the intro and from the Menu button.
import { ladderNext } from './ladder-ui.js';
import { puzzleStats } from './puzzle-mode.js';
import { focusSkill } from './trainer.js';
import { openingById } from './openings.js';
import { drillById } from './endgames.js';
import { loadStreak, saveStreak, bumpStreak, liveStreak, dayKey } from './streak.js';
import { store } from './cloud.js';
import { toast } from './toast.js';
import { g, $, on } from './state.js';

let streak = loadStreak(store);

const CARDS = [
  {
    title: 'Play the computer', big: true, patch: () => ({ mode: 'ai', level: 'ladder' }),
    sub: () => { const l = ladderNext(); return `Next on the ladder: ${l.name} (${l.rating}) · your rating ${l.mine} · ${l.beaten}/${l.total} beaten`; },
  },
  {
    title: 'Daily puzzle', patch: () => ({ mode: 'puzzle', pz: 'daily' }),
    sub: () => { const p = puzzleStats(); return p.dailyDate === dayKey() ? `Solved today · streak ${p.dailyStreak}` : 'Today\'s is waiting'; },
  },
  {
    title: 'Puzzle Rush', patch: () => ({ mode: 'puzzle', pz: 'rush' }),
    sub: () => (puzzleStats().bestRush ? `3 minutes · your best ${puzzleStats().bestRush}` : '3 minutes, 3 strikes'),
  },
  {
    title: 'Weak spots', patch: () => ({ mode: 'puzzle', pz: focusSkill() ? 'focus' : 'practice' }),
    sub: () => (focusSkill() ? `Puzzles on ${focusSkill().label.toLowerCase()}` : `Rated puzzles · your rating ${puzzleStats().rating}`),
  },
  { title: 'Opening trainer', patch: () => ({ mode: 'opening' }), sub: () => openingById(g.settings.opening).name },
  { title: 'Endgame drills', patch: () => ({ mode: 'drill' }), sub: () => drillById(g.settings.drill).name },
  { title: 'Two players', patch: () => ({ mode: 'local' }), sub: () => 'Pass and play on this device' },
  { title: 'Play a friend online', online: true, sub: () => 'Swap an invite code, no account' },
  { title: 'Analysis board', patch: () => ({ mode: 'analysis' }), sub: () => 'Explore any position with Stockfish' },
];

function played() {
  const before = streak.days;
  streak = bumpStreak(streak, dayKey());
  saveStreak(store, streak);
  if (streak.days > 1 && streak.days !== before) toast(`${streak.days}-day streak`, 'trophy');
}
on('gameover', () => { if (g.chess.history().length >= 2) played(); });
on('puzzle-solved', played);
on('rush-over', played);

/** `start(patch)` applies settings and begins a new game. Returns {open()}. */
export function setupLobby({ start }) {
  const dialog = $('lobby');
  function openOnline() { // the code exchange lives in settings: open it on the Online tab
    $('settingsBtn').click();
    const radio = $('settingsForm').querySelector('input[name="mode"][value="online"]');
    radio.checked = true;
    radio.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function open() {
    const live = liveStreak(streak, dayKey());
    $('lobbyStreak').textContent = live ? `${live}-day streak · best ${streak.best}` : 'Finish a game or a puzzle today to start a streak.';
    $('lobbyGrid').replaceChildren(...CARDS.map((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = c.big ? 'card big' : 'card';
      const title = document.createElement('b');
      title.textContent = c.title;
      const sub = document.createElement('span');
      sub.textContent = c.sub();
      btn.append(title, sub);
      btn.onclick = () => { dialog.close(); if (c.online) openOnline(); else start(c.patch()); };
      return btn;
    }));
    if (!dialog.open) dialog.showModal();
  }
  $('menuBtn').onclick = open;
  $('lobbyClose').onclick = () => dialog.close();
  return { open };
}
