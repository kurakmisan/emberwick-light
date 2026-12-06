# Emberwick Light — 5 rooms, 14 puzzles, 19 items, 9 feats, 2 modes

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/kurakmisan/emberwick-light/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/kurakmisan/emberwick-light/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A complete, original point-and-click mystery game, built for the [make.fun "Make the best point and click game" bounty](https://make.fun/c/best-point-and-click-game-20261206-2000). It runs offline in a desktop browser from static files — no network requests, no build step.

## The story

The Great Lantern is dark, and the fog fleet sails at dawn. Mara, the keeper's apprentice, has one night to relight it — with a brass key, a hungry cat, a stopped clock, and a code the sea wrote down.

## What is inside

- **5 named rooms to explore**: Lantern Room, Lighthouse Stair, Keeper's Cottage, Tidepool Beach, Clockmaker's Workshop — each painted in its own palette, with its own focal point.
- **14 story puzzles**: every one solved from the story (a key for a cabinet, oil for a crank, a biscuit for a cat, a code from a logbook) — never by combining everything with everything.
- **19 collectable items** with their own drawn icons, in a paged inventory strip.
- **9 feats** (First Light, Cat Whisperer, Gear Master, Tide Scholar, Speed Keeper, No Hint Run, Collector, Sharp Eyes, Old Friend).
- **2 modes**: Story (untimed, hints allowed) and Fog Rush (timed to dawn, score ×2, no hints).
- **NPCs who remember**: Old Bram, Miso the cat and Wren the fisher-girl change what they say after you help them — and remember what you did.
- **Cause and effect, on screen**: every failed use is written into the Field Notes log with a running count ("Why it failed: the matches does not work on the Great Lens (1st wrong try here)"), and the results screen explains your run with a per-room bar graph.
- **Meta-progress**: a campaign map with stars per room, best times and feats, saved between sessions.
- **Feel**: a cursor that answers at once (gold ring = usable, green = talk, blue = walk), hover labels with the verb, keyboard play (Tab cycles hotspots, Enter uses, 1–8 picks an item, H hints), and generated WebAudio sounds (no audio files).

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static server). Click glowing hotspots to examine, talk and walk; click an inventory item, then a hotspot, to use it. Relight the Great Lantern before dawn.

## How to run the checks

```sh
# Full end-to-end playtest (real mouse clicks, all 14 puzzles, win screen)
PLAYWRIGHT_FROM=/path/to/node_modules node tools/playtest.mjs

# Screenshots (real renders of the game, 1280x480 JPEG)
PLAYWRIGHT_FROM=/path/to/node_modules node tools/take-shots.mjs

# Hand the entry in (Node 22, standard library only)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The playtest proves the game can be won from the title screen to the results screen with real clicks: 14/14 puzzles, 9/9 feats, 0 console errors, 0 external requests. Two runs of `main.ts` write byte-identical output.

## Layout

- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `game/index.html` + `game/src/` — the game, split into one file per job: `config`, `state`, `rooms`, `inventory`, `dialogue`, `puzzles`, `feats`, `hotspots`, `art`, `hud`, `render`, `input`, `audio`, `shots`, `main`.
- `vendor/makefun-game.ts` — the kit's copy, unchanged.
- `screenshots/` — 4 real renders: the lantern lit (cover), the title screen, the workshop clock, the results screen.
- `tools/` — development-only screenshot and playtest scripts (not part of the game).

## License

MIT. All art, story, names and sounds are original, drawn and written for this entry.
