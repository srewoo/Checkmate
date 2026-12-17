// Fetch your recent games from Lichess or Chess.com for review. Parsing is pure and unit-tested; fetching needs the
// optional host permission for that one site, asked for when the player clicks Fetch.
export const SITES = {
  lichess: { origin: 'https://lichess.org/*', label: 'Lichess' },
  chesscom: { origin: 'https://api.chess.com/*', label: 'Chess.com' },
};
const MAX = 10;

/** Lichess and Chess.com usernames: letters, digits, _ and -, 2-30 long. Anything else never reaches a URL. */
export const validUsername = (u) => /^[A-Za-z0-9][A-Za-z0-9_-]{1,29}$/.test(u);

const sideOf = (white, user) => (white.toLowerCase() === user.toLowerCase() ? 'w' : 'b');
const day = (ms) => new Date(ms).toISOString().slice(0, 10);

/** Lichess NDJSON (one game per line, with pgnInJson) -> [{pgn, white, black, result, date, side}], standard chess only. */
export function parseLichess(ndjson, user) {
  const out = [];
  for (const line of String(ndjson).split('\n')) {
    if (!line.trim()) continue;
    let gm;
    try { gm = JSON.parse(line); } catch { continue; }
    if (gm.variant !== 'standard' || typeof gm.pgn !== 'string') continue;
    const name = (p) => p?.user?.name ?? (p?.aiLevel ? `Stockfish level ${p.aiLevel}` : 'Anonymous');
    const white = name(gm.players?.white);
    const result = gm.winner === 'white' ? '1-0' : gm.winner === 'black' ? '0-1' : '½-½';
    out.push({ pgn: gm.pgn, white, black: name(gm.players?.black), result, date: day(gm.createdAt ?? 0), side: sideOf(white, user) });
  }
  return out.slice(0, MAX);
}

/** One Chess.com monthly archive ({games: [...]}) -> the same shape, newest first, standard chess from the start only. */
export function parseChessCom(archive, user) {
  return (archive?.games ?? [])
    .filter((gm) => gm.rules === 'chess' && typeof gm.pgn === 'string' && !/\[SetUp "1"\]/.test(gm.pgn))
    .sort((a, b) => (b.end_time ?? 0) - (a.end_time ?? 0))
    .slice(0, MAX)
    .map((gm) => {
      const white = gm.white?.username ?? 'White';
      const result = gm.white?.result === 'win' ? '1-0' : gm.black?.result === 'win' ? '0-1' : '½-½';
      return { pgn: gm.pgn, white, black: gm.black?.username ?? 'Black', result, date: day((gm.end_time ?? 0) * 1000), side: sideOf(white, user) };
    });
}

async function getOk(url, accept) {
  const res = await fetch(url, { headers: { Accept: accept } });
  if (res.status === 404) throw new Error('No such player.');
  if (res.status === 429) throw new Error('Too many requests. Wait a minute and try again.');
  if (!res.ok) throw new Error(`The site answered ${res.status}.`);
  return res;
}

/** Recent games for `user` on `site` ('lichess' | 'chesscom'), newest first. */
export async function fetchGames(site, user) {
  if (!validUsername(user)) throw new Error('That doesn\'t look like a username.');
  const u = encodeURIComponent(user);
  if (site === 'lichess') {
    const res = await getOk(`https://lichess.org/api/games/user/${u}?max=${MAX}&pgnInJson=true&clocks=false&evals=false&opening=false`, 'application/x-ndjson');
    return parseLichess(await res.text(), user);
  }
  const { archives = [] } = await (await getOk(`https://api.chess.com/pub/player/${u.toLowerCase()}/games/archives`, 'application/json')).json();
  let games = [];
  for (const url of archives.slice(-2).reverse()) { // this month, then last month if this one is thin
    if (!url.startsWith('https://api.chess.com/')) continue;
    games = games.concat(parseChessCom(await (await getOk(url, 'application/json')).json(), user));
    if (games.length >= MAX) break;
  }
  return games.slice(0, MAX);
}
