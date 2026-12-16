# Twin Worlds Atlas 3D — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Gendon1/spot-difference-03/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Gendon1/spot-difference-03/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Entry for the make.fun bounty: https://make.fun/bounty/best-spot-the-difference-game-20261216-0400

Two near-identical 3D dioramas side by side. Eight miniature worlds —
Harbor Dawn, Coral Reef, Kyoto Garden, Alpine Village, Desert Bazaar,
Savanna Dusk, Neon Alley and Orbital Garden — each hiding **10 differences**
(80 in total). Semi-realistic PBR rendering with procedural canvas textures
(wood, stone, brick, roof tiles, sand, grass, snow, water, fabric, metal),
soft shadows, ACES tone mapping and gradient skies. No external assets and
no network requests: everything is drawn by code with a vendored Three.js.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` statically).

- Click a difference in either world; found rings mark both panels.
- Drag to orbit both worlds together; scroll or press **M** to zoom.
- **H** spends a hint (golden pulse), **N** next world, **1–8** jump to a
  world, **Esc** opens the atlas.
- Keyboard play: arrow keys / WASD move the reticle, Enter marks.
- Timer, score, streaks, mistakes (+5s), scene and campaign progress,
  WebAudio feedback sounds and a saved best score.

## Layout

- `game/` — the playable static game (`index.html`, `style.css`, `src/`,
  vendored `vendor/three.min.js`).
- `screenshots/` — four real renders of the game.
- `main.ts` — hand-in program; copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.

## License

MIT — see `LICENSE`. Three.js is MIT-licensed by its authors.
