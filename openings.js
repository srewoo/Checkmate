// Opening book: names for the position on the board, and main lines to drill in the opening trainer. Each line is
// SAN from the start; `side` marks lines worth training and which colour the player takes. Pure, unit-tested.
export const OPENINGS = [
  { id: 'kp', name: "King's Pawn Opening", moves: 'e4' },
  { id: 'qp', name: "Queen's Pawn Opening", moves: 'd4' },
  { id: 'english', name: 'English Opening', moves: 'c4' },
  { id: 'reti', name: 'Réti Opening', moves: 'Nf3' },
  { id: 'bird', name: "Bird's Opening", moves: 'f4' },
  { id: 'open', name: 'Open Game', moves: 'e4 e5' },
  { id: 'kk', name: "King's Knight Opening", moves: 'e4 e5 Nf3' },
  { id: 'philidor', name: 'Philidor Defence', moves: 'e4 e5 Nf3 d6' },
  { id: 'vienna', name: 'Vienna Game', moves: 'e4 e5 Nc3' },
  { id: 'kg', name: "King's Gambit", moves: 'e4 e5 f4' },
  { id: 'kga', name: "King's Gambit Accepted, Kieseritzky", side: 'w', moves: 'e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5' },
  { id: 'petrov', name: "Petrov's Defence", side: 'b', moves: 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3' },
  { id: 'ruy', name: 'Ruy López', moves: 'e4 e5 Nf3 Nc6 Bb5' },
  { id: 'ruy-closed', name: 'Ruy López, Closed', side: 'w', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O' },
  { id: 'ruy-exchange', name: 'Ruy López, Exchange', side: 'w', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O f6 d4' },
  { id: 'berlin', name: 'Ruy López, Berlin Defence', side: 'b', moves: 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8' },
  { id: 'italian', name: 'Italian Game', moves: 'e4 e5 Nf3 Nc6 Bc4' },
  { id: 'giuoco', name: 'Giuoco Pianissimo', side: 'w', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O' },
  { id: 'evans', name: 'Evans Gambit', side: 'w', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O' },
  { id: 'two-knights', name: 'Two Knights Defence', side: 'b', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5' },
  { id: 'scotch', name: 'Scotch Game', side: 'w', moves: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4' },
  { id: 'sicilian', name: 'Sicilian Defence', moves: 'e4 c5' },
  { id: 'najdorf', name: 'Sicilian, Najdorf (English Attack)', side: 'b', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O O-O-O Nbd7' },
  { id: 'dragon', name: 'Sicilian, Dragon (Yugoslav Attack)', side: 'b', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 Bd7 O-O-O' },
  { id: 'sveshnikov', name: 'Sicilian, Sveshnikov', side: 'b', moves: 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3 b5' },
  { id: 'alapin', name: 'Sicilian, Alapin', side: 'w', moves: 'e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6' },
  { id: 'french', name: 'French Defence', moves: 'e4 e6' },
  { id: 'french-advance', name: 'French, Advance', side: 'w', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3' },
  { id: 'winawer', name: 'French, Winawer', side: 'b', moves: 'e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4' },
  { id: 'caro', name: 'Caro-Kann Defence', moves: 'e4 c6' },
  { id: 'caro-classical', name: 'Caro-Kann, Classical', side: 'b', moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3' },
  { id: 'caro-advance', name: 'Caro-Kann, Advance', side: 'b', moves: 'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5' },
  { id: 'scandi', name: 'Scandinavian Defence', side: 'b', moves: 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5' },
  { id: 'pirc', name: 'Pirc Defence', moves: 'e4 d6 d4 Nf6 Nc3 g6' },
  { id: 'alekhine', name: "Alekhine's Defence", moves: 'e4 Nf6' },
  { id: 'qg', name: "Queen's Gambit", moves: 'd4 d5 c4' },
  { id: 'qgd', name: "Queen's Gambit Declined, Tartakower", side: 'b', moves: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6' },
  { id: 'qga', name: "Queen's Gambit Accepted", side: 'b', moves: 'd4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6' },
  { id: 'slav', name: 'Slav Defence', side: 'b', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O' },
  { id: 'london', name: 'London System', side: 'w', moves: 'd4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3' },
  { id: 'indian', name: 'Indian Defence', moves: 'd4 Nf6' },
  { id: 'kid', name: "King's Indian Defence", side: 'b', moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7' },
  { id: 'nimzo', name: 'Nimzo-Indian Defence', side: 'b', moves: 'd4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Bxc3+ Qxc3 b6' },
  { id: 'qid', name: "Queen's Indian Defence", side: 'b', moves: 'd4 Nf6 c4 e6 Nf3 b6 g3 Ba6 b3 Bb4+ Bd2 Be7' },
  { id: 'grunfeld', name: 'Grünfeld Defence', side: 'b', moves: 'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5 Rb1 O-O Be2' },
  { id: 'benoni', name: 'Modern Benoni', side: 'b', moves: 'd4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 Nf3 Bg7 Be2 O-O O-O' },
  { id: 'catalan', name: 'Catalan Opening', side: 'w', moves: 'd4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O dxc4 Qc2 a6 Qxc4 b5 Qc2 Bb7' },
  { id: 'dutch', name: 'Dutch Defence', moves: 'd4 f5' },
  { id: 'english-sym', name: 'English, Symmetrical', moves: 'c4 c5' },
].map((o) => ({ ...o, line: o.moves.split(' ') }));

const bare = (san) => san.replace(/[+#]/g, '');
export const TRAINABLE = OPENINGS.filter((o) => o.side);
export const openingById = (id) => TRAINABLE.find((o) => o.id === id) ?? TRAINABLE[0];

/** The longest book line the game follows, by name, or '' when it left the book at once (or no moves yet). */
export function openingName(history) {
  let best = null;
  for (const o of OPENINGS) {
    if (o.line.length > history.length || (best && o.line.length <= best.line.length)) continue;
    if (o.line.every((san, i) => bare(san) === bare(history[i]))) best = o;
  }
  return best?.name ?? '';
}

/** Trainer check: {ok, done, next} while the game follows `line`; {ok: false, ply, expected} at the first deviation. */
export function bookStatus(line, history) {
  for (let i = 0; i < Math.min(line.length, history.length); i++) {
    if (bare(line[i]) !== bare(history[i])) return { ok: false, ply: i, expected: line[i] };
  }
  return { ok: true, done: history.length >= line.length, next: line[history.length] };
}
