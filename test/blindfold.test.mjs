import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from '../vendor/chess.js';
import { parseSpoken } from '../parse.js';
import { describeWhere, describeSquare, resolveSide } from '../blindfold.js';

test('voice: blindfold questions parse to query commands', () => {
  assert.deepEqual(parseSpoken('where is my queen'), { cmd: 'where', piece: 'q', side: 'me' });
  assert.deepEqual(parseSpoken("where are their knights?"), { cmd: 'where', piece: 'n', side: 'them' });
  assert.deepEqual(parseSpoken('where are the white rooks'), { cmd: 'where', piece: 'r', side: 'w' });
  assert.deepEqual(parseSpoken('where are my pieces'), { cmd: 'where', piece: undefined, side: 'me' });
  assert.deepEqual(parseSpoken("what's on e four"), { cmd: 'what', square: 'e4' });
  assert.deepEqual(parseSpoken('what is at delta five'), { cmd: 'what', square: 'd5' });
  assert.deepEqual(parseSpoken('peek'), { cmd: 'peek' });
  assert.deepEqual(parseSpoken('show me the board'), { cmd: 'peek' });
  assert.equal(parseSpoken('what is on'), null);
});

test('voice: moves still parse after adding queries', () => {
  assert.equal(parseSpoken('knight to f3').to, 'f3');
  assert.equal(parseSpoken('e takes d5').capture, true);
});

test('blindfold: describes pieces and squares', () => {
  const c = new Chess();
  assert.equal(describeWhere(c, { piece: 'n', color: 'w' }), 'White knights b1, g1.');
  assert.equal(describeWhere(c, { piece: 'q', color: 'b' }), 'Black queen d8.');
  assert.match(describeWhere(c, { color: 'w' }), /^White: king e1; queen d1; rooks a1, h1; bishops c1, f1; knights b1, g1; pawns a2/);
  assert.equal(describeWhere(new Chess('4k3/8/8/8/8/8/8/4K3 w - - 0 1'), { piece: 'q', color: 'w' }), 'White has no queens left.');
  assert.equal(describeSquare(c, 'e2'), 'e2: white pawn.');
  assert.equal(describeSquare(c, 'e4'), 'e4 is empty.');
});

test('blindfold: my / their resolve against the player or the side to move', () => {
  assert.equal(resolveSide('me', 'b', 'w'), 'b');
  assert.equal(resolveSide('them', 'b', 'w'), 'w');
  assert.equal(resolveSide('me', null, 'w'), 'w');
  assert.equal(resolveSide('them', null, 'w'), 'b');
  assert.equal(resolveSide('w', 'b', 'b'), 'w');
});
