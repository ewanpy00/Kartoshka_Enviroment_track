# Demo tour script

Press **Demo** at the top right. The app follows this script, changes page, scrolls, runs the 3D tour at **1.6× travel speed**, and plays the rig recording with subtitles pinned to the bottom.

The 23 English voice clips are generated and attached. No music is used. Normal runtime is approximately 2 minutes 35 seconds; narration and actual camera arrival determine the timing.

**Presenter keys:** → next line · ← previous line · Space pause/resume · Esc end. The same controls are in the subtitle bar and become fully visible on hover or keyboard focus. Pausing freezes narration, camera travel and the recording together.

`src/demo/demoScript.js` is the source of truth. IDs remain stable and map to `assets/vo/<id>.mp3`. Keep this document in step with script changes.

Simulation subtitles and narration start only after the camera reaches the matching stop. The camera waits for each line to finish before moving on. Other lines advance after narration, with minimum viewing time for the recording, data and closing.

## At Scale

Open on the plant integration diagram. Scroll to the Al Dhafra figures on line 4 and the scale numbers on line 7.

| # | Subtitle | Audio file |
|---|---|---|
| 1 | This is how salt is taken out of water today. | `assets/vo/01.mp3` |
| 2 | Only about forty percent comes out as clean water. | `assets/vo/02.mp3` |
| 3 | The other sixty percent is brine — so salty that it is cheaper to throw away than to clean. | `assets/vo/03.mp3` |
| 4 | So it gets dumped, and it damages the land and the sea around it. | `assets/vo/04.mp3` |
| 5 | Liwa Farms starts exactly there, at the pipe nobody uses. | `assets/vo/05.mp3` |
| 6 | We take that brine and feed it to living things that actually want salt. | `assets/vo/06.mp3` |
| 7 | Every stage grows something we can sell. The salt itself becomes the last product. | `assets/vo/07.mp3` |

## Simulation

Navigate to Simulation. Visit overview, well, palms, Salicornia, shrimp, salt and soil. Camera travel is 1.6×; the presenter settings are not changed.

| # | Subtitle | Audio file |
|---|---|---|
| 8 | Here is the loop running. | `assets/vo/08.mp3` |
| 9 | It starts at the well. This water is already too salty for most crops. | `assets/vo/09.mp3` |
| 10 | The cleanest water goes first, to the date palms — the farm that is already there. | `assets/vo/10.mp3` |
| 11 | What the palms leave behind is saltier. That goes to Salicornia, a sea vegetable that thrives in it. | `assets/vo/11.mp3` |
| 12 | Saltier still, and it becomes a home for brine shrimp — Artemia, sold as fish feed. | `assets/vo/12.mp3` |
| 13 | What is left is almost pure brine. The sun finishes the job, and we harvest salt. | `assets/vo/13.mp3` |
| 14 | Nothing reaches the soil. The salt leaves as product instead of staying in the ground. | `assets/vo/14.mp3` |

## Hardware

Navigate to Hardware → Connection for lines 15–17. Switch to Recording and play the physical pumps/LCD excerpt (from 12.3 seconds) for lines 18–19. Mute its existing voiceover during the tour to avoid overlapping narration.

| # | Subtitle | Audio file |
|---|---|---|
| 15 | We did not want to stop at a simulation, so we built it. | `assets/vo/15.mp3` |
| 16 | This is the wiring — sensors read the salinity, the controller decides, the pumps move the water. | `assets/vo/16.mp3` |
| 17 | The same logic you just saw, running on real hardware. | `assets/vo/17.mp3` |
| 18 | And this is the rig itself, working. | `assets/vo/18.mp3` |
| 19 | A small scale, but the same decisions, taken automatically. | `assets/vo/19.mp3` |

## Data

Navigate to Data. Focus the graph and log on line 20, then the impact figures on line 21.

| # | Subtitle | Audio file |
|---|---|---|
| 20 | Every reading is logged — salinity at each stage, what each pump did, and why. | `assets/vo/20.mp3` |
| 21 | That is what lets a farmer trust it, and what lets us prove it works. | `assets/vo/21.mp3` |

## Closing

Keep Data visible for the closing lines. When the demo finishes, open the Simulation page so the visitor is on the website. Pause holds the demo in place.

| # | Subtitle | Audio file |
|---|---|---|
| 22 | Brine is not waste. It is a crop we have not harvested yet. | `assets/vo/22.mp3` |
| 23 | That's the loop. The website is open from here — have a look around. | subtitle only, until a new recording replaces `assets/vo/23.mp3` |
