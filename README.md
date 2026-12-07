# Salt & Signal — The Last Tram of Brinewick

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/lunar-dotcom/point-and-click-game-20261206/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/lunar-dotcom/point-and-click-game-20261206/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

An original point-and-click adventure built for the [make.fun best point and click game bounty](https://make.fun/c/best-point-and-click-game-20261206-2000).

The flood is rising, the harbour folk are stranded, and tram No.9 will not
start. You are **Wren**, apprentice conductor, with one rainy night to wake
the last tram of Brinewick: clean Mama Ilo's sooty lantern, trade a spiced
bun to Pip the mechanic for a fuse coil, fish a brass token from the fountain
for Old Sef's copper key, climb the signal tower, find the charter stub that
persuades Inspector Vale to return the crank — then set the harbour points
for Yara the signal-keeper (lost-property gloves, the pump-house steam
valve, an iron pin from the drained sump, and her green signal flag) before
you oil, wrench, lantern, flag and crank the tram awake and choose how the
night ends. **Two endings.**

## What's inside

- **8 painted scenes** — night market, flooded tram depot, repair cart,
  canal ferry steps, signal tower, inside tram No.9, harbour platform, and
  Pump House No.2 — all drawn in canvas with layered silhouettes, lantern
  glow, reflections and rain.
- **57 named hotspots** with hover labels, verbs and examine lines
  (press **H** to reveal them all).
- **5 NPCs with branching, state-aware dialogue** — Mama Ilo, Pip, Old Sef,
  Inspector Vale and Yara the harbour signal-keeper remember what you've done.
- **15 inventory items** with use-on and combine logic, two chained puzzle
  arcs where each solution unlocks the next (the harbour points chain is
  required to wake the tram), and a **journal** (J) tracking ten objectives.
- Walk-to-click character animation, dialogue portraits, a smart cursor,
  and synthesised WebAudio ambience (rain, harbour pad, tram bells) — **M**
  mutes. No assets, no network: static files under `game/`.

## How to play

- **Mouse** — click to walk, click people and things to use them;
  right-click examines. Click an inventory item, then a person or thing,
  to use it on them.
- **Keyboard** — WASD/arrows walk, **E** interacts with the nearest
  hotspot, **1–4** pick dialogue choices, Space advances dialogue,
  **H** hotspot labels, **J** journal, **M** mute, Esc closes.

Open `game/index.html` in desktop Chrome (or serve `game/` statically).

## Source layout

- `game/src/paint.js` — the eight painted backgrounds
- `game/src/actors.js` — Wren, the five NPCs, dialogue portraits
- `game/src/story.js` — items, hotspots, dialogue trees, objectives
- `game/src/engine.js` — walking, interaction, puzzles, endings
- `game/src/ui.js` — inventory, dialogue box, journal, title/ending screens
- `game/src/audio.js` — synthesised ambience and effects
- `game/src/main.js` — boot, input, frame loop, screenshot poses
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json`

MIT licensed. All art, writing and sound are original and generated in code.
