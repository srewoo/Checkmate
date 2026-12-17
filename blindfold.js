// Blindfold mode: answers to "where is my queen?" and "what's on e4?" from the position. Pure, unit-tested.
const NAME = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };
const PLURAL = { k: 'kings', q: 'queens', r: 'rooks', b: 'bishops', n: 'knights', p: 'pawns' };
const ORDER = ['k', 'q', 'r', 'b', 'n', 'p'];
const SIDE = { w: 'White', b: 'Black' };

/** 'me' | 'them' | 'w' | 'b' -> a colour. `me` is the player's colour, or null on a shared board (side to move). */
export function resolveSide(side, me, turn) {
  if (side === 'w' || side === 'b') return side;
  const mine = me ?? turn;
  return side === 'them' ? (mine === 'w' ? 'b' : 'w') : mine;
}

/** "White knights: b1, g1" for one piece type, or every piece of `color` grouped by type when `piece` is unset. */
export function describeWhere(chess, { piece, color }) {
  const found = chess.board().flat().filter((p) => p && p.color === color && (!piece || p.type === piece));
  if (!found.length) return `${SIDE[color]} has no ${piece ? PLURAL[piece] : 'pieces'} left.`;
  const group = (t) => {
    const sqs = found.filter((p) => p.type === t).map((p) => p.square);
    return sqs.length ? `${sqs.length > 1 ? PLURAL[t] : NAME[t]} ${sqs.join(', ')}` : null;
  };
  if (piece) return `${SIDE[color]} ${group(piece)}.`;
  return `${SIDE[color]}: ${ORDER.map(group).filter(Boolean).join('; ')}.`;
}

/** "e4: white pawn" or "e4 is empty". */
export function describeSquare(chess, sq) {
  const p = chess.get(sq);
  return p ? `${sq}: ${SIDE[p.color].toLowerCase()} ${NAME[p.type]}.` : `${sq} is empty.`;
}
