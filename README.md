# Salt & Signal — run the last tram out of drowning Brinewick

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
night ends. **Three endings** — including a secret one: promise Noor the
bellfounder you will ring the great dawn bell, fish its brass clapper from
her quench trough, hang it, oil and wrench the seized floodgate wheel free,
learn her floodgate song, and ride the flood itself home. A side promise
runs alongside: Pip has lost his brass tide-glass in the pump-house sump —
fish it out, polish the silt off with your dry rag, and Yara the
signal-keeper will read the crystals and tell you whether the flood is
easing before dawn.

## What's inside

- **9 painted scenes** — night market, flooded tram depot, repair cart,
  canal ferry steps, signal tower, inside tram No.9, harbour platform,
  Pump House No.2, and the bellfounder's yard with its great dawn bell and
  floodgate — all drawn in canvas with layered silhouettes, lantern glow,
  reflections and rain.
- **68 named hotspots** with hover labels, verbs and examine lines
  (press **H** for smart labels: the five hotspots nearest Wren, named
  without burying the painted scene; labels de-overlap automatically).
- **6 NPCs with branching, state-aware dialogue** — Mama Ilo, Pip, Old Sef,
  Inspector Vale, Yara the harbour signal-keeper and Noor the bellfounder
  remember what you've done, down to a lost tide-glass and a weather
  forecast read from crystals.
- **18 inventory items** with use-on and combine logic, three chained
  puzzle arcs where each solution unlocks the next (the harbour points
  chain is required to wake the tram; the bell-and-floodgate chain is the
  secret third ending; Pip's tide-glass is a side promise), and a
  **journal** (J) tracking twelve objectives with a night-progress bar and
  the next objective lit like a lantern.
- **Hint system** (**X** or the 💡 button) — a contextual nudge first, the
  exact next step if you ask again, for every stage of the night including
  the secret arc.
- **Map & fast travel** (**N** or the 🗺 button) — a painted route map of
  all nine places; click anywhere you have found to walk there at once.
- **Achievements tracker** (**T** or the 🏆 button) — 16 achievements with
  unlock banners, from *The Bun Run* to *Read the Weather* and the secret
  *Ring Them Home*.
- Walk-to-click character animation, dialogue portraits, a smart cursor,
  and synthesised WebAudio ambience (rain, harbour pad, tram bells) — **M**
  mutes. No assets, no network: static files under `game/`.

## How to play

- **Mouse** — click to walk, click people and things to use them;
  right-click examines. Click an inventory item, then a person or thing,
  to use it on them. The Map / Hint / Trophies / Journal pills in the
  title bar are clickable too.
- **Keyboard** — WASD/arrows walk, **E** interacts with the nearest
  hotspot, **1–4** pick dialogue choices, Space advances dialogue,
  **H** hotspot labels, **J** journal, **N** map & fast travel,
  **X** hint, **T** achievements, **M** mute, Esc closes.

Open `game/index.html` in desktop Chrome (or serve `game/` statically).

## Source layout

- `game/src/paint.js` — the nine painted backgrounds
- `game/src/actors.js` — Wren, the six NPCs, dialogue portraits
- `game/src/story.js` — items, hotspots, dialogue trees, objectives,
  achievements, contextual hints
- `game/src/engine.js` — walking, interaction, puzzles, endings, fast travel
- `game/src/ui.js` — inventory, dialogue box, journal, map, achievements,
  title/ending screens
- `game/src/audio.js` — synthesised ambience and effects
- `game/src/main.js` — boot, input, frame loop, screenshot poses
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json`

MIT licensed. All art, writing and sound are original and generated in code.
