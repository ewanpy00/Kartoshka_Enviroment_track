# Demo tour script

Press **Demo** (top right) → the app drives itself: it changes page, scrolls,
runs the 3D tour and plays the rig recording, with the subtitle pinned to the
bottom of the screen.

Total ≈ 2 min 10 s of narration. Fits a 3-minute pitch with time to spare.

**Presenter keys** — `→` next line · `←` previous · `space` pause · `esc` end.
The same controls are in the subtitle bar; they fade until you hover it.

**Voice-over is recorded** — ElevenLabs, voice *Nora – Calm & Friendly*
(`BWiRT7pEaLTCxqijpSKv`), model `eleven_v4`. One file per line in `assets/vo/`,
named by cue id. A line ends when its audio ends, so re-recording a line
automatically retimes the demo; only `VO_SECONDS` in `src/demo/demoScript.js`
needs re-measuring, and that table only sizes the camera holds.

The speaker button in the subtitle bar mutes the voice without changing the
timing, for a room where you would rather narrate live.

Scene 2 takes its timing from the 3D camera — each subtitle changes as the
camera lands on that stage, so the words can never drift from the picture. The
camera's hold on each stage is sized to the line being spoken, so it neither
cuts the narration off nor sits in silence. If the canvas stalls on a slow
machine, the narration carries on by itself rather than waiting.

Editing: `src/demo/demoScript.js` is the source of truth. Keep this file in
step with it.

---

## Scene 1 — At Scale  (≈38 s)

The page is already open on the plant integration diagram.

| # | Subtitle | Audio |
|---|---|---|
| 1 | This is how salt is taken out of water today. | `1.mp3` |
| 2 | Only about forty percent comes out as clean water. | `2.mp3` |
| 3 | The other sixty percent is brine — so salty that it is cheaper to throw away than to clean. | `3.mp3` |
| 4 | So it gets dumped, and it damages the land and the sea around it. | `4.mp3` |
| 5 | Liwa Farms starts exactly there, at the pipe nobody uses. | `5.mp3` |
| 6 | We take that brine and feed it to living things that actually want salt. | `6.mp3` |
| 7 | Every stage grows something we can sell. The salt itself becomes the last product. | `7.mp3` |

*Action:* scroll down to the Al Dhafra figures on line 4, then to the scale
numbers on line 7.

---

## Scene 2 — Simulation  (≈44 s)

*Action:* navigate to Simulation and start the tour. Camera moves take 1.9 s;
each hold is set from the length of its line.

| # | Subtitle | Audio |
|---|---|---|
| 8 | Here is the loop running. | `8.mp3` |
| 9 | It starts at the well. This water is already too salty for most crops. | `9.mp3` |
| 10 | The cleanest water goes first, to the date palms — the farm that is already there. | `10.mp3` |
| 11 | What the palms leave behind is saltier. That goes to Salicornia, a sea vegetable that thrives in it. | `11.mp3` |
| 12 | Saltier still, and it becomes a home for brine shrimp — Artemia, sold as fish feed. | `12.mp3` |
| 13 | What is left is almost pure brine. The sun finishes the job, and we harvest salt. | `13.mp3` |
| 14 | Nothing reaches the soil. The salt leaves as product instead of staying in the ground. | `14.mp3` |

---

## Scene 3 — Hardware  (≈25 s)

*Action:* navigate to Hardware, mode = **Connection diagram**.

| # | Subtitle | Audio |
|---|---|---|
| 15 | We did not want to stop at a simulation, so we built it. | `15.mp3` |
| 16 | This is the wiring — sensors read the salinity, the controller decides, the pumps move the water. | `16.mp3` |
| 17 | The same logic you just saw, running on real hardware. | `17.mp3` |

*Action:* switch to **Recording** and play the video.

| # | Subtitle | Audio |
|---|---|---|
| 18 | And this is the rig itself, working. | `18.mp3` |
| 19 | A small scale, but the same decisions, taken automatically. | `19.mp3` |

---

## Scene 4 — Data  (≈12 s)

*Action:* navigate to Data.

| # | Subtitle | Audio |
|---|---|---|
| 20 | Every reading is logged — salinity at each stage, what each pump did, and why. | `20.mp3` |
| 21 | That is what lets a farmer trust it, and what lets us prove it works. | `21.mp3` |

---

## Closing  (≈11 s)

| # | Subtitle | Audio |
|---|---|---|
| 22 | Brine is not waste. It is a crop we have not harvested yet. | `22.mp3` |
| 23 | Liwa Farms. Monitor. Control. Grow — sustainably. | `23.mp3` |
