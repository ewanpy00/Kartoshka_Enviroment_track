# Liwa Farms — Closed-Loop Salinity Solution

Desalination keeps about forty percent of the water. The other sixty percent leaves as brine, salty enough that it is cheaper to throw away than to clean. That brine is dumped, and the salt stays in the land and the sea around it.

Desalination already works, and farms already use it. What is unfinished is the salty water left over: it is thrown away, and the salt stays in the land. Liwa Farms closes that gap. The leftover water goes to the date palms already on the farm, then to Salicornia, brine shrimp, and salt. The salt leaves as something that can be sold.

Deployed site: [https://kartoshka-enviroment-track.vercel.app](https://kartoshka-enviroment-track.vercel.app)

Judges: open the deployed site, then read [JUDGES.md](JUDGES.md). That file is the five-minute path through the demo, the Al Dhafra figures, the bench rig, and the sources.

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

## How the work is organised

The decision logic is written once. The pages, the film, and the bench sketches only use it. Numbers and sources stay in documents, not buried in the pitch.

```
JUDGES.md                 the five-minute path for the panel
src/core                  the one control engine: salinity, pumps, revenue
src/phases                Simulation, Hardware, and At Scale
src/visualization         the 3D farm
src/demo                  the film: timeline, scenes, captions
src/hardware              the wire format shared with the Arduino
arduino/                  numbered sketches, one job each, in build order
docs/                     sources, economics, the hardware build, the partnership
public/demo               the voice and film files the site plays
```
