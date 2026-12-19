# Liwa Farms — Closed-Loop Salinity Solution

Desalination keeps about forty percent of the water. The other sixty percent leaves as brine, salty enough that it is cheaper to throw away than to clean. That brine is dumped, and the salt stays in the land and the sea around it.

Liwa Farms takes that unused water and runs it through a longer loop that pays its way back. The freshest water goes to the date palms already on the farm. What they leave behind grows Salicornia. Saltier water raises brine shrimp, sold as fish feed. The sun finishes what is left, and the salt is harvested. None of it goes back into the soil.

Live site: https://kartoshka-enviroment-track.vercel.app

## Partnership

Halocycle and [Tech Maze](<docs/partnership/Halocycle_and_Techmaze(MoU).pdf>) are working together on a machine that takes high-salinity reject water and grades the salt for farming, aquaculture, feed, and industrial use. Halocycle brings the process and the grading logic. Tech Maze designs, builds, and installs the prototype. The memorandum runs from 16 December 2026 to 16 December 2027. No money changes hands under it; each side covers its own costs.

## What the site shows

The same loop is shown four ways, in the order of the pitch.

**Simulation.** A 3D farm you can walk through. Sliders change well salinity, sun hours, and how many farms share the loop. The dashboard shows salinity at each stage, which pump should run, salt removed, and daily and annual revenue.

**Hardware.** The same decisions on a bench rig: a sensor reads the water, the controller chooses, and the pumps move it. The page includes the wiring diagram and a recording of the rig.

**At Scale.** The loop set against farms that already exist in Al Dhafra: about 8,000 along the Mirfa–Liwa route, most of them pumping water too salty for ordinary crops. The page scales the result from one farm, to a cluster of fifty, to the whole region. Sources are in [docs/AL-DHAFRA.md](docs/AL-DHAFRA.md).

**Data.** Every reading is logged — salinity at each stage, what each pump did, and why — so the result can be checked against the numbers.

**Demo.** A six-scene, two-minute interactive film opens with a welcome screen. Press Play for Kore narration, synchronized captions, the proposed loop, recorded bench hardware and an illustrative economic model. Pause, jump chapters, mute, toggle captions or inspect Sources & calculation. The ending holds until you enter the site or replay. The header's Demo button reopens it. The specification is in [docs/DEMO_PROMPT_FINAL.md](docs/DEMO_PROMPT_FINAL.md).

## Run it locally

Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173. If that port is already in use, Vite prints the one it chose.

```bash
npm run build    # production build in dist/
npm run preview  # serve the build locally
npm run demo     # play the guided demo in a browser
```

`make dev` and `make build` do the same as the npm scripts.

## Where the numbers come from

Stage salinities, yields, and prices are documented in [docs/MODEL-DATA.md](docs/MODEL-DATA.md). The bench build, including which wires go where, is in [docs/HARDWARE-BUILD.md](docs/HARDWARE-BUILD.md).

## Interactive film development

`src/demo/film.json` is the 120-second timeline and caption source. `DemoFilm.jsx` drives audio, visuals and captions from one clock; `FilmScenes.jsx` uses the existing control engine for its labeled simulation view. The full economic source register is downloadable inside the player.

Kore narration and the silent prototype excerpt ship in `public/demo/`. Voice provenance and script hashes are in `public/demo/voice.json`. To regenerate narration with an OpenRouter credential (sent only as an authentication header):

```bash
python3 scripts/generate-film-voice.py --env /path/to/.env
```

This uses paid OpenRouter speech generation and requires Python 3, ffmpeg and ffprobe. Unchanged verified clips are reused. The prototype excerpt comes from seconds 3–15 of `video-demo/assets/prototype-landscape.mp4`.

With the development server running, `node scripts/test-film.mjs` checks playback, chapter boundaries, pause, replay, focus, mobile layout and audio fallback using installed Chrome. Review screenshots are written to `/tmp/liwa-film-review/`. `npm run demo` plays the film end to end.
