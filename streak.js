// Day streak: how many days in a row the player finished a game or solved a puzzle. Pure, unit-tested; dates are
// local-time 'YYYY-MM-DD' strings so "a day" is the player's day, not UTC's.
const KEY = 'checkmate.streak';
const FRESH = { days: 0, best: 0, last: null };

export const dayKey = (d = new Date()) => d.toLocaleDateString('en-CA');
const dayBefore = (key) => { const d = new Date(`${key}T12:00:00`); d.setDate(d.getDate() - 1); return dayKey(d); };

export function loadStreak(storage) {
  try {
    const s = JSON.parse(storage.getItem(KEY));
    return s && Number.isInteger(s.days) && Number.isInteger(s.best) ? { ...FRESH, ...s } : { ...FRESH };
  } catch { return { ...FRESH }; }
}
export function saveStreak(storage, state) {
  try { storage.setItem(KEY, JSON.stringify(state)); } catch { /* storage disabled: the streak won't persist */ }
}

/** The state after playing on `today`: unchanged the same day, +1 the day after, back to 1 after a gap. */
export function bumpStreak(state, today) {
  if (state.last === today) return state;
  const days = state.last === dayBefore(today) ? state.days + 1 : 1;
  return { days, best: Math.max(state.best, days), last: today };
}

/** The streak still alive on `today` (played today or yesterday), else 0. */
export const liveStreak = (state, today) => (state.last === today || state.last === dayBefore(today) ? state.days : 0);
