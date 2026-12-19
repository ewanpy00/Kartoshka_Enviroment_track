# Liwa Farms — interactive demo film specification

Production brief, revised 18 December 2026. Implementation added on trial-1 with Kore narration, as requested. See `src/demo/film.json`, `public/demo/voice.json` and the README for playback and regeneration. **Six scenes, exactly 120 seconds.** Deliver a full-screen React presentation with synchronized Nora narration, captions, animated diagrams, actual bench footage and an interactive ending. The original Nora recording direction below is retained as an optional future voice handoff; the implemented film uses Kore. Recorded hardware uses a silent excerpt from `video-demo/assets/prototype-landscape.mp4`.

## Creative direction and entry screen

Show the problem, explain the proposed farm system, then distinguish physical prototype evidence from modeled economic potential. Use the site's Inter/Outfit typography, sand backgrounds, deep blue water, amber salinity warnings and emerald product highlights. Keep labels legible on mobile. Motion should explain flow and scale; avoid decorative particle overload or alarming depictions of unverified local damage.

The welcome screen offers **Play the demo · 2:00** and **Go to the site**. Start narration only after a user gesture. The 120-second clock begins on Play; welcome and ending dwell time are outside it. Captions default on. Use Nora's voice with a calm, precise, conversational delivery; emphasize the value of testing the system rather than promising a commercial result.

## Master timing

| Scene | Absolute time | Duration | Purpose |
| --- | --- | ---: | --- |
| 1 — Water and waste | 00:00–00:20 | 20 s | Explain desalination and concentrated reject |
| 2 — Al Dhafra's farm constraint | 00:20–00:36 | 16 s | Connect saline irrigation to farm productivity |
| 3 — The proposed loop | 00:36–01:12 | 36 s | Explain stages, containment and hardware |
| 4 — Economic potential | 01:12–01:34 | 22 s | One farm → cluster → regional scenario |
| 5 — What we can show | 01:34–01:50 | 16 s | Bench footage and a clearly labeled dashboard |
| 6 — Invitation | 01:50–02:00 | 10 s | Closing line and controls |
| **Total** | **00:00–02:00** | **120 s** | |

All intervals include transitions. Use the scripts below as the sole recording transcript; text inside tone tags is direction and must not be spoken. Allow brief silence at the end of each scene rather than stretching the voice to fill every second.

## Scene 1 — Water and waste

**Time:** 00:00–00:20. **Tone:** `[calm, informative; measured pace; slight emphasis on “concentrated brine”]`

**Nora:**

> Desalination gives us fresh water. It also leaves concentrated brine. This example splits one hundred litres into forty litres of fresh water and sixty of brine. Managing that reject matters: poorly managed discharge can put coastal ecosystems at risk.

**Animation beats:**

- 00:00–00:04: Simple geographic outline locates Al Dhafra and the Arabian Gulf; transition to a generic desalination diagram. Label the map “Al Dhafra, Abu Dhabi”.
- 00:04–00:12: Animate 100 equal water units into the plant, then separate 40 into the product channel and 60 into the reject channel. Keep **Illustrative 40% recovery** visible; blue-to-amber color and salt-dot density communicate concentration.
- 00:12–00:20: Trace a discharge pipe toward the coast; show an amber halo labeled **Discharge needs management**. A schematic habitat icon indicates potential exposure, without depicting a documented local die-off.

**On screen:** “100 L intake = 40 L product + 60 L reject”; “Illustrative mass balance”; source chip D1.

**Evidence guardrail:** Recovery varies by plant and technology. Product capacity is not intake. Do not show the earlier 700,000–900,000 m³/day local brine claim or infer it by multiplying water-production capacity by 60%. For product flow P and recovery r, reject flow is P × (1−r)/r; actual recovery and operating flow are needed. Do not imply coastal outfalls cause all inland farm salinity.

## Scene 2 — Al Dhafra's farm constraint

**Time:** 00:20–00:36. **Tone:** `[grounded, empathetic; pause after “salt”; lift slightly on the final question]`

**Nora:**

> Inland, saline irrigation can leave farms struggling with salt. Across Abu Dhabi, more than eighty percent of irrigated land is affected to some degree. What could a better-managed water system make possible here in Al Dhafra?

**Animation beats:**

- 00:20–00:25: Pan inland to a stylized farm, with groundwater → irrigation → root-zone cross-section. Label **Saline irrigation** and **Salt accumulation**.
- 00:25–00:31: Reveal **More than 80%** with the complete qualifier **of irrigated land in Abu Dhabi Emirate affected by salinity to varying degrees**. Keep the qualifier equally readable.
- 00:31–00:36: Pull back to a farm outline and introduce the proposed loop. Farm dots are illustrative, not a census.

**Evidence:** EAD's soil salinity plan (D2). Do not turn an emirate-wide land statistic into “99% of Al Dhafra farms” or “only 1% can grow crops”.

## Scene 3 — The proposed loop

**Time:** 00:36–01:12. **Tone:** `[clear, explanatory; give each product a breath; warm but factual on the prototype]`

**Nora:**

> The proposed loop starts with the freshest suitable water for palms. A controlled saline stream supports Salicornia. Managed ponds then grow Artemia, a feed for aquaculture, with a separate algae supply. Evaporation concentrates the remaining water for salt recovery. Sensors guide pumps between stages. Lined containment and managed residues are part of the design. Our bench rig demonstrates the control idea. Field trials must establish the harvests.

**Animation beats:**

- 00:36–00:42: Well → treatment/splitting node → freshest suitable stream to palms. Draw a separate saline stream to the next stage. Captured drainage may join only through a monitored conditioning node.
- 00:42–00:49: Salicornia bed grows, labeled **Fresh vegetable shoots**. Show monitored water, nutrient supply and collected drainage; do not depict palms magically desalinating water.
- 00:49–00:57: Controlled transfer/concentration → Artemia pond; a visible side pond supplies algae. Show **Aquaculture feed**. Biological stages require different operating conditions, not an uninterrupted pipe at one salinity.
- 00:57–01:03: Evaporation arrows remove water vapor; remaining salt-dot density increases. Salt crystallizes in a lined pan. Draw a residual stream labeled **Managed residuals**; salt recovery does not eliminate all waste.
- 01:03–01:08: Five-second silent insert from `assets/hardware-demo.mp4`, showing the controller/pumps/LCD. Overlay **Bench prototype • recorded footage**. Select the exact in/out points after viewing the footage; do not fabricate readings or actions absent from the source.
- 01:08–01:12: Return to the complete diagram with sensor icons, containment outline and four product labels. Badge: **Proposed farm system • field validation required**.

**Evidence:** ICBA and FAO support component-level context (economic sources S3–S4). Their research does not validate this exact sequence or the whole Liwa Farms system. Salinity increases through controlled concentration; never animate a universal salinity decrease through every stage. Do not show “nothing goes to waste”, guaranteed clean soil or measured removal rates.

## Scene 4 — Economic potential

**Time:** 01:12–01:34. **Tone:** `[measured, factual; pause around the figures; keep the condition audible]`

**Nora:**

> Our illustrative model gives about two point three million dirhams in annual gross sales per farm. Fifty farms would mean roughly thirty-one million dollars. At five hundred comparable farms, the potential exceeds two hundred million dollars a year, if yields, buyers and prices hold. Costs still need to be assessed.

**Animation beats:**

- 01:12–01:19: Four product contributions stack into **~AED 2.3M/year**, secondary **~USD 630K**. Label **10-hectare production model • annual gross sales**.
- 01:19–01:25: One farm becomes a grid of 50; counter reaches **~USD 31.3M/year**.
- 01:25–01:31: Grid becomes an illustrative 500-farm regional cluster; hero label **USD 200M+ potential/year**, secondary **Moderate calculation: ~USD 313M/year**.
- 01:31–01:34: Hold the number and conditions together. Source/details button opens the calculation without losing playback position.

**Persistent qualifier:** “Illustrative gross sales • costs excluded • yields and sales unvalidated”. At the regional beat also show “500 farms = 25% of an assumed 2,000 eligible farms”. If space is constrained, use a separate readable panel rather than tiny footnotes.

**Single source of economic values:** [ECONOMIC_CALCULATION_WITH_SOURCES.md](ECONOMIC_CALCULATION_WITH_SOURCES.md). Moderate sales are exactly 2,302,110 AED per farm, divided by 3.6725 for USD. Do not calculate with rounded USD 630K. The 20–25% adoption range means 400–500 farms of that assumed pool; it is not a verified regional adoption rate. The calculation detail must expose conservative/moderate/ambitious assumptions and the Salicornia demand sensitivity. Do not imply changing the farm count verifies demand or treatment capacity.

## Scene 5 — What we can show

**Time:** 01:34–01:50. **Tone:** `[confident about what is visible; precise about the next validation step]`

**Nora:**

> Here is the bench hardware, and here is the simulation dashboard. It shows modeled salinity, pump decisions and revenue assumptions. The next step is measured farm performance: water balances, harvests, costs and buyer commitments.

**Animation beats:**

- 01:34–01:38: Actual bench clip or verified still, labeled **Recorded prototype**.
- 01:38–01:46: Show the existing Simulation and Data views with a small parameter change, keeping **Simulation • modeled values** visible. Highlight a stage salinity, pump decision and its reason. Do not relabel this stream as field telemetry.
- 01:46–01:50: Show four concise next-validation labels: **Water balance · Harvests · Costs · Buyers**.

**Dashboard handling:** `DataPage.jsx` currently derives values from `ScenarioContext`, including daily revenue extrapolated by 365. That is a different model from the annual hectare-based economic scenario. Frame its crop/revenue figures as **Existing simulator assumptions**, or crop the revenue area and show only salinity and control decisions. The film's economic card must use the companion document. Do not insert a fictitious 90-day log, a “live” sensor connection, or a graph that implies measured salinity falling through every stage.

## Scene 6 — Invitation

**Time:** 01:50–02:00. **Tone:** `[warm, deliberate; a short pause before the invitation]`

**Nora:**

> Brine can become a resource. Explore the loop, inspect the assumptions, and see what we are building.

**Animation beats:**

- 01:50–01:54: Fade to the Liwa Farms mark and **Brine can become a resource.**
- 01:54–02:00: Reveal **Explore the loop. Inspect the evidence.** and buttons **Go to the site** / **Watch again**. Add a secondary **Sources & calculation** link.
- At 02:00: Stop the timeline and audio; hold the ending card indefinitely. Go to the site closes the film and opens the Simulation view. Watch again resets to 00:00.

## Nora recording handoff

Record the six quoted passages above in order as one consistent session, exporting one dry WAV per scene (48 kHz preferred), plus a continuous reference take. Use the configured Nora voice in the team's ElevenLabs account; resolve its actual voice ID there rather than inventing an ID. No voice generation or paid recording is requested by this specification.

| Scene | Suggested spoken window | Pronunciation / direction |
| --- | --- | --- |
| 1 | 00:01–00:19 | “litres” naturally; land on “risk” |
| 2 | 00:20–00:35.5 | Confirm local pronunciation of Al Dhafra with the presenter |
| 3 | 00:37–01:11 | Salicornia: sal-ih-KOR-nee-uh; Artemia: ar-TEE-mee-uh |
| 4 | 01:12–01:33.5 | Speak dirhams/dollars in full; do not read currency abbreviations |
| 5 | 01:34–01:49.5 | “Modeled” is essential |
| 6 | 01:51–01:59 | Let the invitation breathe |

The script is 243 words, targeting a conversational 120–145 words/minute within spoken windows. Time the actual take before lock; adjust pauses or wording if a scene overruns rather than clipping words or silently extending the film. Tone tags, timestamps, labels and citations are not spoken. Generate sentence-level captions from the approved take, keeping displayed text faithful to the recording. Existing `assets/vo/` clips and the prototype video's audio are earlier material, not this approved transcript.

## React implementation contract

Use one declarative scene manifest with IDs, start/end milliseconds, narration asset, caption cues, animation cues and source IDs. Suggested entries:

```js
const scenes = [
  { id: 'waste', startMs: 0, endMs: 20000 },
  { id: 'farms', startMs: 20000, endMs: 36000 },
  { id: 'loop', startMs: 36000, endMs: 72000 },
  { id: 'economics', startMs: 72000, endMs: 94000 },
  { id: 'evidence', startMs: 94000, endMs: 110000 },
  { id: 'closing', startMs: 110000, endMs: 120000 },
]
```

A single elapsed-time clock drives scene selection, audio seeking, captions, counter values and video offsets. Derive visual state from time so seeking does not depend on prior animations. Pause freezes all media and animation together; buffering pauses the clock with a visible loading state. On tab hiding, pause; resume through user action. Preload narration and the selected hardware segment before Play. If audio fails, offer retry or a caption-only version. If video fails, use `assets/hardware.png` labeled **Prototype still**.

Integration references verified in this checkout:

| Existing file / asset | Intended use |
| --- | --- |
| `src/App.jsx` | Add welcome/player states and wire Go to site / replay. Replace current automatic demo start for this new entry flow. |
| `src/demo/runPlatformDemo.js`, `src/demo/demoScript.js` | Existing demo orchestration to replace or adapt; do not run two controllers concurrently. |
| `src/demo/DemoSubtitles.jsx` | Adapt caption presentation to the new clock. |
| `src/phases/SimulatorPhase.jsx`, `src/pages/DataPage.jsx` | Simulation montage, clearly labeled. |
| `src/phases/HardwarePhase.jsx` | Hardware context. |
| `assets/hardware-demo.mp4`, `assets/hardware.png` | Actual bench footage / fallback still. |
| `assets/Al_Dhafra_farm.jpg`, `assets/salt-crusted_soil.png` | Optional contextual imagery; review provenance in `assets/IMAGES.md` before use. |
| `video-demo/output/Liwa-Farms-Prototype-Demo.mp4` | Existing prototype video for visual reference only. |

The app uses internal `view` state (`dashboard`, `hardware`, `scale`, `data`), not verified `/dashboard` or `/data` routes. Wire navigation through that state. Bundle assets using Vite imports or `new URL(..., import.meta.url)`; do not assume repository-relative strings are public URLs. New narration/caption files are production deliverables, not existing assets.

## Controls, accessibility and ending behavior

| Input | Action |
| --- | --- |
| Play / Pause button or Space | Toggle playback while the film has focus |
| Previous / Next buttons or ← / → | Seek to adjacent scene start; preserve playing/paused state |
| M / mute button | Toggle narration and soundtrack together; captions remain available |
| F / fullscreen button | Toggle fullscreen if supported; retain a working inline fallback |
| Esc / Go to the site | Close the film and restore focus to the Demo trigger; fullscreen's native Escape exits fullscreen first |
| Caption button | Toggle captions independently of mute |
| Sources & calculation | Pause, open a readable panel, then return at the same position, paused |
| Watch again / header Demo | Reset and replay from scene 1 through an explicit user gesture |

Keyboard shortcuts must ignore focused input/editable elements and avoid interfering with button activation. Expose all shortcuts as labeled touch controls. Use visible focus, a named modal region and contained focus while open. Respect `prefers-reduced-motion`: replace pans, particles and count-ups with static steps, preserving the same narration and timing. Do not use color alone to distinguish streams or model/prototype labels. Keep captions clear of controls and disclaimers; limit captions to two lines and test at narrow widths. No login is required to play, exit or inspect sources.

## Film source register

- **D1:** [UNEP — Five things to know about desalination](https://www.unep.org/en/news-and-stories/story/five-things-know-about-desalination): environmental context for brine management. The 100/40/60 diagram is an illustrative calculation, not a plant measurement.
- **D2:** [EAD — Soil Salinity Management Plan](https://ead.gov.ae/-/media/Project/EAD/EAD/Documents/Resources/Soil-Salinity-Management-Plan.pdf): emirate-wide affected-land statistic; preserve its geographic scope.
- **S1–S8:** Full links, source limitations, arithmetic and assumptions in [ECONOMIC_CALCULATION_WITH_SOURCES.md](ECONOMIC_CALCULATION_WITH_SOURCES.md). Keep this accessible from the player, including after playback.
- **Prototype:** repository hardware assets demonstrate the bench build. Review footage before selecting clips; they establish neither annual harvests nor long-term field performance.

## Acceptance criteria for the future implementation

1. The six contiguous scenes end at 120 seconds, with one matching transcript, no overlapping narration and no cut-off speech.
2. Pause, resume, seeking, replay, mute, captions, exit and fullscreen keep audio, video and animation synchronized; unmount cleans up media and listeners.
3. Entry and ending buttons work on desktop and mobile; focus is restored on exit and reduced-motion mode remains understandable.
4. All economic displays derive from the same moderate calculation and retain gross-sales/assumption labels. Details expose the denominator and scenario range.
5. Prototype footage, simulation outputs, external benchmarks and proposed outcomes have distinct labels; no invented telemetry or unsupported regional brine totals appear.
6. Hardware/audio fallbacks and the sources panel work without restarting playback. An actual timed Nora recording is reviewed before final caption and animation lock.
