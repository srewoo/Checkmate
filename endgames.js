// Endgame drills against full-strength Stockfish: convert a won ending or hold a drawn one. Pure data + scoring.
export const DRILLS = [
  { id: 'kq-k', name: 'Queen mate', goal: 'win', fen: '8/8/8/4k3/8/8/8/4K2Q w - - 0 1', tip: 'Box the king in with the queen a knight\'s move away, then bring your king up.' },
  { id: 'krr-k', name: 'Two-rook ladder mate', goal: 'win', fen: '8/8/3k4/8/8/8/8/RR2K3 w - - 0 1', tip: 'The rooks take turns cutting off one rank at a time.' },
  { id: 'kr-k', name: 'Rook mate', goal: 'win', fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1', tip: 'Cut the king off with the rook, take the opposition with your king, then check.' },
  { id: 'kp-k', name: 'King and pawn: win', goal: 'win', fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', tip: 'King on the sixth in front of the pawn wins: keep the opposition and avoid stalemate.' },
  { id: 'kp-k-hold', name: 'King and pawn: hold the draw', goal: 'hold', fen: '8/8/8/4k3/8/8/4P3/4K3 b - - 0 1', tip: 'Stay in front of the pawn and take the opposition when the white king steps up.' },
  { id: 'lucena', name: 'Lucena position', goal: 'win', fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', tip: 'Check the king away, then build a bridge with your rook on the fourth rank.' },
  { id: 'philidor', name: 'Philidor position: hold', goal: 'hold', fen: '4k3/1R6/r7/4PK2/8/8/8/8 b - - 0 1', tip: 'Keep your rook on the sixth rank until the pawn advances, then check from behind.' },
];
export const HOLD_MOVES = 25; // a "hold" drill passes after this many of your moves without losing

export const drillById = (id) => DRILLS.find((d) => d.id === id) ?? DRILLS[0];
export const playerColor = (drill) => drill.fen.split(' ')[1];

/** Did the player pass? `r` is the game result ({winner}), `me` the player's colour. */
export function drillPassed(drill, r, me) {
  return drill.goal === 'win' ? r.winner === me : r.winner !== (me === 'w' ? 'b' : 'w');
}
