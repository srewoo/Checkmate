import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from '../vendor/chess.js';
import { OPENINGS, TRAINABLE, openingName, bookStatus, openingById } from '../openings.js';
import { DRILLS, drillPassed, playerColor } from '../endgames.js';

test('openings: every book line is legal, ids are unique, trainable lines are long enough', () => {
  assert.equal(new Set(OPENINGS.map((o) => o.id)).size, OPENINGS.length);
  for (const o of OPENINGS) {
    const c = new Chess();
    for (const san of o.line) assert.doesNotThrow(() => c.move(san), `${o.id}: ${san}`);
    // the written SAN matches chess.js exactly, check marks included, so the trainer can show it as-is
    assert.deepEqual(c.history(), o.line, o.id);
  }
  for (const o of TRAINABLE) assert.ok(o.line.length >= 9 && ['w', 'b'].includes(o.side), o.id);
});

test('openings: names the longest line followed', () => {
  assert.equal(openingName([]), '');
  assert.equal(openingName(['e4']), "King's Pawn Opening");
  assert.equal(openingName(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6']), 'Ruy López');
  assert.equal(openingName(['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6', 'h3']), 'Sicilian Defence');
  assert.equal(openingName(['a3']), '');
});

test('openings: trainer follows and flags deviations', () => {
  const line = openingById('ruy-closed').line;
  assert.deepEqual(bookStatus(line, []), { ok: true, done: false, next: 'e4' });
  assert.deepEqual(bookStatus(line, ['e4', 'e5']), { ok: true, done: false, next: 'Nf3' });
  assert.deepEqual(bookStatus(line, ['e4', 'e5', 'Bc4']), { ok: false, ply: 2, expected: 'Nf3' });
  assert.equal(bookStatus(line, line).done, true);
  assert.equal(openingById('nope').id, TRAINABLE[0].id);
});

test('endgames: drills are legal positions with the player to move', () => {
  for (const d of DRILLS) {
    const c = new Chess(d.fen);
    assert.ok(!c.isGameOver(), d.id);
    assert.equal(c.turn(), playerColor(d));
  }
  const win = DRILLS.find((d) => d.goal === 'win');
  const hold = DRILLS.find((d) => d.goal === 'hold');
  assert.equal(drillPassed(win, { winner: 'w' }, 'w'), true);
  assert.equal(drillPassed(win, { winner: null }, 'w'), false);
  assert.equal(drillPassed(hold, { winner: null }, 'b'), true);
  assert.equal(drillPassed(hold, { winner: 'w' }, 'b'), false);
});
