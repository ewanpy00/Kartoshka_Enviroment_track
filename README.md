# Hello Cycle — Closed-Loop Salinity Solution

![Hello Cycle simulation showing the well, date palms, Salicornia beds, shrimp basin, salt pans and soil plots](docs/halocycle-simulation.png)

Desalination keeps about forty percent of the water. The other sixty percent leaves as brine, salty enough that it is cheaper to throw away than to clean. That brine is dumped, and the salt stays in the land and the sea around it.

Hello Cycle takes that unused water and runs it through a longer loop that pays its way back. The freshest water goes to the date palms already on the farm. What they leave behind grows Salicornia. Saltier water raises brine shrimp, sold as fish feed. The sun finishes what is left, and the salt is harvested. None of it goes back into the soil.

Deployed site: [https://kartoshka-enviroment-track.vercel.app](https://kartoshka-enviroment-track.vercel.app)

Judges: open the deployed site, then read [JUDGES.md](JUDGES.md). That file is the five-minute path through the demo, the Al Dhafra figures, the bench rig, and the sources.

## Partnership

Hello Cycle and [Tech Maze](<docs/partnership/Halocycle_and_Techmaze(MoU).pdf>) are working together on a machine that takes high-salinity reject water and grades the salt for farming, aquaculture, feed, and industrial use. Hello Cycle brings the process and the grading logic. Tech Maze designs, builds, and installs the prototype. The memorandum runs from 16 December 2026 to 16 December 2027. No money changes hands under it; each side covers its own costs.

## What the site shows

The same loop is shown four ways, in the order of the pitch.

**Simulation.** A 3D farm you can walk through. Sliders change well salinity, sun hours, and how many farms share the loop. The dashboard shows salinity at each stage, which pump should run, salt removed, and daily and annual revenue.

**Hardware.** The same decisions on a bench rig: a sensor reads the water, the controller chooses, and the pumps move it. The page includes the wiring diagram and a recording of the rig.

**At Scale.** The loop set against farms that already exist in Al Dhafra: about 8,000 along the Mirfa–Liwa route, most of them pumping water too salty for ordinary crops. The page scales the result from one farm, to a cluster of fifty, to the whole region. Sources are in [docs/AL-DHAFRA.md](docs/AL-DHAFRA.md).

**Data.** Every reading is logged — salinity at each stage, what each pump did, and why — so the result can be checked against the numbers.

The welcome screen offers **Play the demo** and **Explore the platform**. The platform’s **Demo** button also starts the narrated film. Use the timeline to seek anywhere, the header segments to change chapters, or the six simulation steps to jump to a farm stage. Space plays or pauses, the arrow keys seek five seconds, M mutes, F toggles fullscreen and Esc opens the dashboard.

The player uses a single recorded narration track as its clock. The captions live in `src/film/script.json`. To regenerate the audio, run `python3 video-demo/film_voice.py --env /path/to/.env` with an OpenRouter key, then `python3 video-demo/mix_film.py` with FFmpeg installed. The generator reuses local WAV files under `video-demo/assets/film/` by zero-based chapter and line number. Remove changed clips from that cache before regenerating. The MP3 and clock file ship with the site. Playback needs no credentials.

The prototype chapter uses three shots of the pump test timed to the narration. The camera follows the tubing while the controller photos appear in a separate panel. The standalone film ends with a six-second replay of the upper tube. The render scripts require OpenCV, NumPy, Pillow and FFmpeg. After changing its narration, run `python3 video-demo/cut_prototype.py "/path/to/MicrosoftTeams-video (1).mp4"` to align the hardware footage to the five cues in `src/film/clock.json`. Both cuts use the three LCD photographs in `video-demo/assets/targets/`. The 250, 600 and 1,100 ppm settings are for the hardware demonstration only. After mixing, run `python3 video-demo/render_hardware.py "/path/to/MicrosoftTeams-video (1).mp4"` for the standalone recording. The route labels explain the tank sequence and are not a live telemetry feed.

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
