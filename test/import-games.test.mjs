import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseLichess, parseChessCom, validUsername } from '../import-games.js';

test('import: usernames are validated before they reach a URL', () => {
  assert.ok(validUsername('DrNykterstein'));
  assert.ok(validUsername('hikaru_nakamura-2'));
  assert.ok(!validUsername('a'));
  assert.ok(!validUsername('../etc'));
  assert.ok(!validUsername('name?x=1'));
  assert.ok(!validUsername(''));
});

test('import: Lichess NDJSON keeps standard games and finds your colour', () => {
  const lines = [
    { variant: 'standard', createdAt: Date.UTC(2026, 0, 2), winner: 'black', players: { white: { user: { name: 'Alice' } }, black: { user: { name: 'Bob' } } }, pgn: '1. e4 e5 *' },
    { variant: 'chess960', createdAt: 0, players: {}, pgn: '1. e4 *' },
    { variant: 'standard', createdAt: Date.UTC(2026, 0, 1), players: { white: { aiLevel: 3 }, black: { user: { name: 'alice' } } }, pgn: '1. d4 *' },
  ].map((o) => JSON.stringify(o)).join('\n') + '\nnot json\n';
  const games = parseLichess(lines, 'ALICE');
  assert.equal(games.length, 2);
  assert.deepEqual(games[0], { pgn: '1. e4 e5 *', white: 'Alice', black: 'Bob', result: '0-1', date: '2026-01-02', side: 'w' });
  assert.equal(games[1].white, 'Stockfish level 3');
  assert.equal(games[1].side, 'b');
  assert.equal(games[1].result, '½-½');
});

test('import: Chess.com archive keeps standard games from the start, newest first', () => {
  const archive = { games: [
    { rules: 'chess', end_time: 100, pgn: '[Event "a"]\n1. e4 *', white: { username: 'me', result: 'win' }, black: { username: 'x', result: 'checkmated' } },
    { rules: 'chess960', end_time: 300, pgn: '1. e4 *', white: { username: 'me' }, black: { username: 'y' } },
    { rules: 'chess', end_time: 200, pgn: '[SetUp "1"]\n[FEN "8/8"]\n*', white: { username: 'me' }, black: { username: 'z' } },
    { rules: 'chess', end_time: 250, pgn: '1. d4 *', white: { username: 'q', result: 'agreed' }, black: { username: 'Me', result: 'agreed' } },
  ] };
  const games = parseChessCom(archive, 'me');
  assert.deepEqual(games.map((x) => x.pgn), ['1. d4 *', '[Event "a"]\n1. e4 *']);
  assert.equal(games[0].side, 'b');
  assert.equal(games[0].result, '½-½');
  assert.equal(games[1].result, '1-0');
  assert.deepEqual(parseChessCom(null, 'me'), []);
});
