# The Cartographer's Study

[![make.fun competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/menonpizzino538-cloud/makefun-best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/menonpizzino538-cloud/makefun-best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An escape room in a single frame, entered in make.fun's
[best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600)
bounty. The door clicked shut behind you and the key is gone: a lamplit
cartographer's study, a sleeping cat, and three locks between you and the
harbour.

## The room

One room, drawn as a single SVG scene — moonlit window, stopped grandfather
clock, a painting of the harbour, a wall safe, a bookshelf, a desk, and the
locked door. Everything clickable answers: flavour objects talk back, and
the locks chain in an order you can work out.

1. **The desk drawer** — locked, with a small hand-filed keyhole. Somewhere
   on the shelf a book is not what it seems.
2. **The wall safe** — a four-digit keypad. The code is hidden in plain
   sight, written where everyone can see it; a torn note tells you where
   to look.
3. **The study door** — a heavy iron key *and* three brass dials. The door
   remembers the sky: a chart fragment rings three bright stars, west to
   east.

Found items collect in the inventory bar; click one to read it closely.
A hint button always points at the next lock, and the HUD tracks your time,
moves and locks opened. Expect a few minutes if you read everything, longer
if you stop to pet the cat (you cannot pet the cat; the cat is asleep).

![The study at the start: window, clock, painting, safe, shelf, desk and the locked door](screenshots/1-room.jpg)
![The wall safe's keypad, two digits in, clues in the inventory](screenshots/2-keypad.jpg)
![Reading the chart fragment closely: three ringed stars, west to east](screenshots/3-clue.jpg)
![Out: the door open, with time, moves and hints counted](screenshots/4-out.jpg)

## Play it

Static files, no build step, no network. Serve `game/` with any static
server (or open `game/index.html` in desktop Chrome):

```sh
npx serve game        # or: python3 -m http.server -d game
```

Mouse to look and click, keyboard for the keypad (digits, Enter, Backspace),
`Esc` to step back from a close-up, `H` for a hint. All art is inline SVG
and CSS; every sound is synthesized with WebAudio — there are no external
assets at all. Deep links drop you into later moments of the story:
`index.html#keypad`, `#clue`, `#door`, `#win`.

## Layout

- `game/index.html` — the room scene and overlay panels
- `game/style.css` — lamplit teal, brass and oxblood
- `game/src/state.js` — items, locks, progress, hint ladder
- `game/src/puzzles.js` — hotspot interactions and the three locks
- `game/src/ui.js` — message bar, inventory, HUD, overlays
- `game/src/audio.js` — synthesized clicks, locks and chimes
- `game/src/main.js` — wiring, timer, keyboard, win screen
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the vendored
  `vendor/makefun-game.ts`

## Licence

MIT — see [LICENSE](LICENSE).
