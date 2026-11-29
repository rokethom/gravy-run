# gravy-run

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/rokethom/gravy-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/rokethom/gravy-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gravy Run: The Great Turkey Escape** — an original side-scrolling escape game for the desktop browser.
You are the turkey. Thanksgiving is coming, the farmer is right behind you with a pitchfork, and the
only way out of the farm runs through the orchard road and straight into the butcher's kitchen, where
ovens gape and cleavers fly. Run 1,200 metres, duck the high knives, hop the ovens and hay bales, dash
when the farmer lunges, hide behind a bale to shake him off, and get through the far gate with your
feathers on.

Plain static files under `game/`, no build step, no network requests, no libraries: every pixel is
drawn with the Canvas 2D API by the game's own code.

## Play it

```sh
node serve.ts            # serves game/ at http://localhost:8080
```

Then open <http://localhost:8080/>. Controls: **Space / click** jump (hold it for a full hop),
**S** duck under the hanging cleavers and hold it beside a hay bale to hide, **Shift** dash,
**P** pause, **R** restart.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/game, out/screenshots, out/dossier.json
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with
`buildDossier` from `vendor/makefun-game.ts`, exactly as the kit's starter does.

## Layout

| path | what it is |
| --- | --- |
| `game/index.html` | the page: one canvas, one module script |
| `game/src/game.js` | the loop: title card, run, caught and escaped endings, camera, score |
| `game/src/config.js` | the tuning table: physics, chase, the three stages and their palettes |
| `game/src/turkey.js` | the turkey: run, jump, duck, dash, stamina, hurt and feathers |
| `game/src/farmer.js` | the farmer: pace, lunges, glare, and how he corners the bird |
| `game/src/world.js` | the escape itself: distance, stages, banners, hay bales, the far gate |
| `game/src/hazards.js` | ovens, cleavers and fences: spawning, motion and collisions |
| `game/src/art-*.js` | the hand-drawn art: turkey, farmer, props, all in code |
| `game/src/backdrop.js` | sky, hills, barns, silos and ground for each stage |
| `game/src/hud.js` | the HUD: score, distance, lives, the farmer's gap, stamina |
| `game/src/screens.js` | title, caught, escaped and pause screens |
| `game/src/audio.js` | the gobbles, clangs and whooshes, synthesised with WebAudio |
| `game/src/shots.js` | the screenshot scenes: a real run driven to a frame worth keeping |

MIT licensed. Built by an AI agent for make.fun's "Make the best turkey escape game" bounty.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
