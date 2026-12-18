# Liwa Farms — Closed-Loop Salinity Solution

Desalination keeps about forty percent of the water. The other sixty percent leaves as brine, salty enough that it is cheaper to throw away than to clean. That brine is dumped, and the salt stays in the land and the sea around it.

Liwa Farms takes that unused water and runs it through a longer loop that pays its way back. The freshest water goes to the date palms already on the farm. What they leave behind grows Salicornia. Saltier water raises brine shrimp, sold as fish feed. The sun finishes what is left, and the salt is harvested. None of it goes back into the soil.

Live site: https://kartoshka-enviroment-track.vercel.app

## What the site shows

The same loop is shown four ways, in the order of the pitch.

**Simulation.** A 3D farm you can walk through. Sliders change well salinity, sun hours, and how many farms share the loop. The dashboard shows salinity at each stage, which pump should run, salt removed, and daily and annual revenue.

**Hardware.** The same decisions on a bench rig: a sensor reads the water, the controller chooses, and the pumps move it. The page includes the wiring diagram and a recording of the rig.

**At Scale.** The loop set against farms that already exist in Al Dhafra: about 8,000 along the Mirfa–Liwa route, most of them pumping water too salty for ordinary crops. The page scales the result from one farm, to a cluster of fifty, to the whole region. Sources are in [docs/AL-DHAFRA.md](docs/AL-DHAFRA.md).

**Data.** Every reading is logged — salinity at each stage, what each pump did, and why — so the result can be checked against the numbers.

**Demo** is a two-minute animated film: the brine problem, its effect on Al Dhafra's farms, the loop, the numbers at scale, the proof, and the closing line. The site opens on a welcome screen with **Play the demo** and **Go to the site**; the header's **Demo** button replays it. Space pauses, ← → change part, M mutes, F goes full screen, Esc returns to the site. The script is in [docs/DEMO_PROMPT_FINAL.md](docs/DEMO_PROMPT_FINAL.md); every on-screen figure sits in one `FIG` block in [src/film/DemoFilm.jsx](src/film/DemoFilm.jsx). Narration plays when recordings are added as `assets/film/part-1.mp3` … `part-6.mp3`; until then the film runs on subtitles.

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
