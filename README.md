# Checkmate · Voice Chess (Chrome extension)

3D chess you play by voice or mouse. No backend, no build step.

## Install
1. `chrome://extensions` → enable **Developer mode** → **Load unpacked** → pick this folder.
2. Click the toolbar icon. The game opens in its own popup window. On first **Speak**, allow the microphone.

## Modes (⚙ settings)
- **2 players · this device**: take turns by clicking or speaking.
- **vs Computer**: Easy / Medium / Hard / Master. Engine **Stockfish 17.1** (WASM, runs offline; Easy = skill 0,
  Medium ≈ 1500 Elo, Hard ≈ 2100 Elo, Master = full strength) or **Chrome built-in AI** (Gemini Nano via the Prompt API,
  Chrome 138+). Nano picks from a small built-in search's top moves for the chosen level and explains its choice; it
  falls back to Stockfish if the model is unavailable. If Stockfish can't load, the built-in search plays.
- **Opponent ladder** (Difficulty → Opponent ladder): eight named computer opponents from Pip the Pawn-pusher (~700) to
  The Grandmaster (full Stockfish). Beat the next one to unlock the one above; your local rating moves with each result,
  and each opponent greets you, gloats over captures and reacts to the result (spoken when "Read moves aloud" is on).
- **Puzzles**: 1,200 puzzles from the Lichess database bundled offline. **Puzzle Rush** (3 minutes, 3 strikes, gets harder),
  **Practice** (rated, picks puzzles near your puzzle rating), **Weak spots** (rated practice limited to the puzzle themes
  of your weakest skill) and **Daily puzzle** (same for everyone that day, with a streak).
  Any checkmate solves a mate puzzle. Hints show the solution but the puzzle then doesn't count for score or rating.
- **Weakness trainer**: when a game against the computer ends (or a pasted game is reviewed), every mistake and blunder
  is tagged with a likely cause from the board: a loose piece, an ignored threat, a fork, a pin, king safety,
  development, an endgame slip or a missed mate. A **coach card** on the result screen shows your worst moment (with
  **Show** to jump to it), something that went well, and one skill to work on. Chrome AI adds one sentence in its own words
  when it's available, using only those facts. Live move reactions say why too ("?? Blunder · Your knight on d5 can be
  taken"). Each skill keeps a 0-100 score (settings → Your skills) that moves with game mistakes and puzzle results,
  weighted towards recent play. The causes come from simple rules, so treat them as hints, not proof.
- **Opponent style** (vs Computer → Style): Balanced, Aggressive, Defensive, Tactical or Positional. Stockfish plays at the
  chosen strength and returns its top 4 candidate moves; the style then picks among those scored within 0.4 pawns of the
  engine's own choice, so strength barely changes. Ladder opponents each have a fixed style (the Tactician plays tactically).
- **Review your own game** (settings → Review your own game): paste a PGN from Lichess, Chess.com or a typed-up scoresheet and
  pick your colour, or type your username and **Fetch games** to pick one of your last 10 (Chrome asks once for access
  to that site). It loads on the board with the accuracy summary and coach card, and counts towards your skills.
  Only games from the normal starting position.
- **Online · 2 extension users**: peer-to-peer WebRTC. Host → send invite code → friend pastes it and sends back a
  reply code → host pastes it → play. Host is White and picks the clock, which both players share (each move carries
  the mover's own time). Mid-game, **New game** is an offer the opponent must accept. If the connection drops, the same
  player hosts again and you swap new codes: the game and clocks resume. Only Google's public STUN server is contacted
  (NAT discovery); for very strict networks add your own TURN relay (Online → "Strict network?"), kept on this device.
- **Analysis board**: move both sides freely and see Stockfish's top three lines with evaluations; click a line to play
  it, or click an earlier move in the list and move a piece to explore a side line. Also from the result card (**Analyse**).
- **Opening trainer**: 28 book lines (Ruy López, Sicilian Najdorf, Queen's Gambit, King's Indian…), as White or Black.
  The computer answers from the book, a wrong move is taken back with the book move shown, and Stockfish plays on when
  the line ends. In every game the opening name shows under the material count.
- **Endgame drills**: queen, rook and two-rook mates, king and pawn (win and hold), Lucena and Philidor, against
  full-strength Stockfish. "Win it" needs checkmate; "hold it" passes on a draw or 25 moves without losing.
- **Blindfold** (Options): the pieces disappear. Ask "where is my queen?", "where are their knights?", "what's on e4?"
  (answers are spoken), say "peek" or press **Peek** to see the board for 3 seconds.

Chess clock (⚙ settings): Off, 3+2, 5 min, 10 min (default), 15+10, for local and vs-computer games. Time starts after White's
first move, increment is added after each move, undo restores both clocks, and running out of time loses. No clock in online games.

During a game: pawn promotion asks which piece (queen, rook, bishop, knight), a material count shows who is ahead,
**Offer draw** / **Resign** (press twice to confirm; online they go to your opponent, and the computer accepts a draw only when
Stockfish rates its own position as worse, or as level late in the game), and an end-of-game card with the result, **Rematch** and
**Copy PGN** (Rematch vs the computer swaps colours). The result card adds a Stockfish accuracy summary per side
(blunders, mistakes, inaccuracies) and **Watch replay**, which plays the game back in 3D. Click any move in the list, or use
←/→ and Home/End, to review the game; click the board to return. Vs the computer, **move reactions** rate each of your moves
("Great move" sparkles, "Blunder" shakes the table) and an optional **evaluation bar** shows who is winning (settings).
15 **achievements** (settings → Achievements); apart from the first win, they only count games played without hints.
Online games have four **emotes** (👏 😮 🤔 😅) that float up on both screens. Checkmate gets a slow camera move to the king. **Hint** (vs Computer) highlights a strong move; the result card counts
hints used. **New game** mid-game takes two presses. An unfinished game is saved and restored when the window reopens
(not online games; the clock resumes paused until the next move). Move sounds (move, capture, castle, check, promotion, game end, low time) are generated in code and can be
turned off in settings. Pieces & board themes: Wood, Marble, Glass, Metal.

Backgrounds: Indoor courtyard, Park, Office, Swimming pool. In 3D each is a full room around the table (chairs, plants, chess
clock, vase) with a subtle synthesized ambient sound (toggle in settings). Captured pieces line up beside the board and the
turn is printed on the table. Drag to look around, scroll to zoom, double-click to reset the view. Keyboard: focus the board, arrow keys move
the cursor, Enter picks and drops, Escape cancels.

Your settings, ladder, skills, puzzle rating and achievements sync between your Chrome browsers (`chrome.storage.sync`,
when Chrome sync is on). The window reopens at the size and place you left it.

**Home screen**: after the intro (and from **Menu**) every mode is one click away, each card showing where you stand:
your next ladder opponent, today's puzzle, your best Rush, your weak spot. A **day streak** counts days in a row with a
finished game or solved puzzle.

**Look**: the board is a walnut chest board (raised rim, maple stringing, drawer and brass pull) standing on the table.
The window opens with a short intro: the camera sweeps in and the white knight leaps in a glowing swirl. Checkmate cuts to
a low, letterboxed close-up past the mating piece to the fallen king before the result card. Both are skipped with any
click or key, and when the system asks for reduced motion.

## Voice
"e4", "e2 to e4", "knight to f3", "night f three", "e takes d5", "castle kingside", "castles long",
"a8 promote to knight", "undo", "flip", "new game". NATO letters (alpha, bravo…) work too. Blindfold questions:
"where is my queen", "where are the white rooks", "what's on e4", "peek". Recognition runs in US English whatever the
browser language, because the move words are English.
Ambiguous phrases ask which piece; unrecognised ones go to Chrome AI when it's available.

## Files
`game.js` entry point · `state.js` shared state + event bus · `hud.js` rendering · `play.js` moves and commands ·
`ladder.js` + `ladder-ui.js` opponent ladder · `coach.js` + `analysis.js` move reactions, eval bar, accuracy ·
`puzzles.js` + `puzzle-mode.js` + `puzzles-data.js` puzzles · `replay.js` review, replay, summary ·
`achievements.js` + `achievements-ui.js` · `emotes.js` · `toast.js` · `renderer3d.js` · `board3d.js` + `pieces3d.js` WebGL board and procedural pieces · `input3d.js` hover, drag-and-drop,
keyboard · `motion3d.js` + `fx3d.js` move animation, capture dust, confetti · `squares3d.js` · `clock3d.js` 3D chess clock ·
`themes3d.js` Wood/Marble/Glass/Metal · `camera3d.js` framing · `scene3d.js` + `textures3d.js` table and labels ·
`room-*.js` + `room-kit.js` + `textures-rooms.js` the four rooms · `board.js` 2D fallback ·
`cinema3d.js` intro and checkmate camera shots · `intro.js` title overlay · `lobby.js` home screen · `streak.js` day streak · `analysis-board.js` analysis board ·
`openings.js` + `opening-mode.js` book and trainer · `endgames.js` + `drill-mode.js` drills · `blindfold.js` +
`blindfold-ui.js` blindfold · `import-games.js` Lichess/Chess.com fetch · `online-game.js` online clock and resume ·
`cloud.js` + `boot.js` progress sync · `motifs.js` mistake causes · `skills.js` + `trainer.js` skill profile and Weak spots · `coachcard.js` + `report.js` coach card · `styles.js` opponent styles · `pgn.js` + `pgn-review.js` PGN review · `parse.js` speech→move · `engines.js` + `engine-stockfish.js` Stockfish (with fallback) · `clock.js` chess clock · `persist.js` saved game · `result.js` game result, material, move sounds · `sfx.js` sound effects · `dialogs.js` promotion + result card · `settings-ui.js` · `voice-ui.js` · `ai.js` + `engine-worker.js` built-in search and Chrome AI · `net.js` + `online.js` P2P · `voice.js` · `ambient.js` · `scenes.css`

## Tests and packaging
`npm test` (Node 22): voice parser and blindfold questions, built-in engine, the vendored Stockfish build, clock, saved
games, ladder, move analysis, puzzles, achievements, mistake causes, the skill profile and coach card, opponent styles,
PGN parsing, the opening book and drills, game import parsing, progress sync and window sizing.
`npm run lint` (ESLint). `npm run e2e` loads the real extension into Playwright's Chromium and plays: 2D and 3D boards,
blindfold, analysis, the opening trainer, drills, the settings dialog, a two-window online game (shared clock, new-game
consent, reconnect) and a check that a 3D game makes no network requests. First run: `npx playwright install chromium`.
CI (`.github/workflows/ci.yml`) runs lint, unit tests, end-to-end tests and the build on every push and pull request.
Privacy policy for the store listing: `PRIVACY.md`.
`npm run build` copies the extension files into `dist/`. `npm run zip` runs the tests, builds, and writes
`checkmate-<manifest version>.zip` for upload to the Chrome Web Store (needs the `zip` command, standard on macOS/Linux).

## Licenses
Checkmate is licensed under **GPL-3.0-or-later** (`LICENSE`).

Third-party code, with license files in `vendor/`:
- [Stockfish.js v17.1.0](https://github.com/nmrugg/stockfish.js/tree/v17.1.0) (lite single-threaded build of
  [Stockfish sf_17.1](https://github.com/official-stockfish/Stockfish/tree/sf_17.1)), GPL-3.0, `vendor/stockfish/LICENSE`, unmodified.
  It runs as a separate worker over UCI. The source links above meet the GPL's source-offer requirement; keep them in the
  store listing too. They also appear in the extension under ⚙ settings → Open-source licenses.
- [chess.js](https://github.com/jhlywa/chess.js), BSD-2-Clause.
- Puzzles: 1,200 from the [Lichess puzzle database](https://database.lichess.org/#puzzles), CC0 (`puzzles-data.js`).
- [three.js](https://threejs.org) r170 incl. OrbitControls and RoomEnvironment, MIT.

Everything else (3D pieces, wood textures, scenes, sounds, icons) is generated in code in this repo. Nothing was copied
from the reference repos, which publish no license file.
