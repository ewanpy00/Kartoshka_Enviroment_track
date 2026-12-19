# Liwa Farms Closed-Loop Salinity Solution · for the judges

**Tatweer Hackathon Edition 2 · Environment Track**

Desalination keeps about forty percent of the water; the rest leaves as reject brine that salinizes farmland across Abu Dhabi. Liwa Farms routes that brine through a staged closed loop—**Date Palms → Salicornia → Brine Shrimp (*Artemia*) → Solar Salt Pans**—with a salinity-reading controller deciding where water goes and when to flush the root zone, so salt leaves the farm as sellable products instead of returning to the soil.

| | |
| --- | --- |
| **Live MVP** | https://kartoshka-enviroment-track.vercel.app *(guided narrated demo starts on open)* |
| **Repository** | https://github.com/ewanpy00/Kartoshka_Enviroment_track |
| **Prototype hardware film** | [`assets/hardware-demo.mp4`](assets/hardware-demo.mp4) · [`video-demo/output/Liwa-Farms-Prototype-Demo.mp4`](video-demo/output/Liwa-Farms-Prototype-Demo.mp4) *(45 s, 1080p, narrated)* |
| **Project overview** | [`README.md`](README.md) · [`docs/DEMO-WALKTHROUGH.md`](docs/DEMO-WALKTHROUGH.md) |
| **Hardware build & sketches** | [`docs/HARDWARE-BUILD.md`](docs/HARDWARE-BUILD.md) · [`docs/STEPS.md`](docs/STEPS.md) · [`arduino/`](arduino/) |
| **Sources & economics** | [`docs/MODEL-DATA.md`](docs/MODEL-DATA.md) · [`docs/AL-DHAFRA.md`](docs/AL-DHAFRA.md) · [`docs/ECONOMIC_CALCULATION_WITH_SOURCES.md`](docs/ECONOMIC_CALCULATION_WITH_SOURCES.md) |

## Try it in five minutes

1. Open https://kartoshka-enviroment-track.vercel.app. A **guided narrated demo** (23 lines, ~2 min 35 s, `assets/vo/01.mp3`–`23.mp3`) starts automatically and walks through **At Scale → Simulation → Hardware → Data → Closing** with synchronized 3D camera moves, subtitles, and the rig recording. Use **→ / ←** to step, **Space / Esc** to pause, or **Stop** to explore freely.
2. **At Scale**: review the Al Dhafra regional context (8,000 farms along the Mirfa–Liwa route, 84% of groundwater in agriculture, 90% salinized farmland, 6,000+ abandoned farms) and the RO plant integration diagram (`assets/at-scale-system-v3.webp`). Toggle **1 farm**, **50 farms**, and **8,000 farms**.
3. **Simulation**: explore the 3D closed-loop pilot site (`Date Palms → Salicornia Beds → Shrimp Basin → Salt Pans → Soil Plots`). Move **Well Salinity** (2,000–16,000 ppm), **Sun Hours** (4–14 h), and **Farm Count** (1–20 farms) and watch pump states, stage salinities, salt removed, and revenue update together.
4. **Hardware**: view **Connection** (JSON-lines telemetry view driven by `createMockDevice` in the exact Arduino wire format), **Live rig** (camera view), and **Recording** (plays `assets/hardware-demo.mp4` with audio).
5. **Data**: inspect the salinity graph, pump reasoning log, and per-stage dose-response breakdown driven by the exact same `ControlEngine` scenario.

## Proof: the working MVP

### Hardware prototype film & stills

The 45-second narrated film [`assets/hardware-demo.mp4`](assets/hardware-demo.mp4) (also at [`video-demo/output/Liwa-Farms-Prototype-Demo.mp4`](video-demo/output/Liwa-Farms-Prototype-Demo.mp4)) documents the assembled tabletop rig: **Arduino Uno**, **2-channel 5VDC active-LOW relay module** (`D7`/`D8`), **1602 I2C LCD** (`0x27` on `A4`/`A5`), **two mini submersible pumps**, clear tubing, and three stage containers.

| | |
| --- | --- |
| ![Arduino Uno and 2-channel relay](video-demo/output/final-control.jpg) Real prototype: Arduino Uno, breadboard rails, and 2-channel relay switching the pumps | ![LCD feedback during pump sequence](video-demo/output/final-lcd.jpg) Real prototype: 1602 I2C LCD displaying the active route and pause state (`Both off pausing...`) |
| ![Prototype and wider system concept](video-demo/output/final-concept.jpg) Bench pump-sequence prototype beside the wider five-stage closed-loop concept | ![Full film storyboard](video-demo/output/storyboard.jpg) Storyboard of all six shots in `Liwa-Farms-Prototype-Demo.mp4` |

### System & integration diagrams

| | |
| --- | --- |
| ![Brine recovery system integration](assets/at-scale-system-v3.webp) Integration at an existing RO desalination plant's reject brine outlet | ![Closed-loop system diagram](assets/The_full_system.png) Closed-loop flow: salt leaves the farm as products instead of returning to soil |

### Arduino firmware sketches ([`arduino/`](arduino/))

| Sketch | Purpose |
| --- | --- |
| [`00_relay_test_no_lcd`](arduino/00_relay_test_no_lcd/00_relay_test_no_lcd.ino) | Tests active-LOW 2-channel relay wiring on `D7`/`D8` with no libraries |
| [`01_relay_test`](arduino/01_relay_test/01_relay_test.ino) | Tests both relays + 1602 I2C LCD (`0x27` on `A4`/`A5`) |
| [`02_i2c_scan`](arduino/02_i2c_scan/02_i2c_scan.ino) | Scans I2C bus to confirm LCD address (`0x27`) |
| [`03_pump_test`](arduino/03_pump_test/03_pump_test.ino) | Cycles pump CH1/CH2 (5 s on, pause) with pumps submerged |
| [`05_tds_read`](arduino/05_tds_read/05_tds_read.ino) | Reads CQRobot Ocean TDS probe (`A0`, 0–1,000 ppm) for calibration |
| [`06_liwa_demo`](arduino/06_liwa_demo/06_liwa_demo.ino) | Reads TDS, switches pumps (`FRESH_MAX_PPM = 300`), updates LCD, emits JSON lines at `115200` baud matching `serialContract.js` |

*(Per [`video-demo/README.md`](video-demo/README.md), the recorded rig video demonstrates the Arduino/relay/LCD pump sequence rather than live salinity-triggered switching.)*

## How it works

### Data flow

```mermaid
flowchart LR
    subgraph Rig["Tabletop Rig · arduino/"]
        S["CQRobot TDS Probe (A0)\n0–1,000 ppm scaled demo"] --> A["Arduino Uno\n1602 LCD + 2-ch relay (D7/D8)"]
        A -->|"115200 baud JSON line\n{t, tds, temp, pumps, probe}"| SC["serialContract.js\nparseReading / encodeCommand"]
    end

    subgraph Core["Shared Core · src/core/"]
        CE["ControlEngine\ncontrolEngine.js"]
        DR["Dose-Response Curves\ndoseResponse.js"]
        CS["Sourced Constants\nconstants.js"]
        SCtx["ScenarioContext\nwellSalinity · sunHours · farmCount"]
        CS --> DR --> CE
        SCtx --> CE
    end

    subgraph UI["Web App · src/"]
        DEMO["Guided Demo + VO\nsrc/demo/ · assets/vo/"]
        SIM["Simulation (3D)\nFarmSimulator.jsx"]
        DAT["Data\nSalinityGraph · LogPanel · MetricsPanel"]
        HW["Hardware\nHardwarePhase.jsx"]
        SCL["At Scale\nRealFarmPhase.jsx (1 / 50 / 8,000 farms)"]
    end

    CE --> SIM
    CE --> DAT
    SC --> HW
    CE --> HW
    CE --> SCL
    DEMO -.->|"orchestrates tour\n& camera stops"| UI
```

### Data structure

**Arduino ↔ web app wire protocol** ([`src/hardware/serialContract.js`](src/hardware/serialContract.js), newline-delimited JSON at `115200` baud):

```json
// Device → app (emitted every 1 s by arduino/06_liwa_demo.ino)
{"t":48210,"tds":1536,"temp":null,"pumps":[1,0,0,0,0],"probe":true}

// App → device (order: wellToPalms, palmsToSalicornia, salicorniaToShrimp, shrimpToSalt, flushSoil)
{"cmd":"set","pumps":[1,0,0,0,0]}
```

**Core engine output** (`ControlEngine.decide(wellSalinity, sunHours, farmCount, isNight)` in [`src/core/controlEngine.js`](src/core/controlEngine.js)):

```js
{
  pumps: { wellToPalms, palmsToSalicornia, salicorniaToShrimp, shrimpToSalt, flushSoil },
  reasoning: [ '✓ Well water: ...', ... ], // plain-language per-rule explanation
  salinity: { well, palms, salicornia, shrimp, salt, soil } // ppm received by each stage
}
```

## Technical notes

| Part | Stack and where it is |
| --- | --- |
| Web app shell & views | React 18, Vite 5 (`Simulation`, `Hardware`, `At Scale`, `Data`, `Alerts`, `Settings`) · [`src/App.jsx`](src/App.jsx), [`src/components/Sidebar.jsx`](src/components/Sidebar.jsx) |
| Guided narrated demo | 23 voice clips (`assets/vo/`), synchronized subtitles & 3D camera runner, Playwright verifier · [`src/demo/`](src/demo/), [`scripts/check-demo.mjs`](scripts/check-demo.mjs) |
| 3D pilot-site simulator | Three.js `0.160`, React Three Fiber, Drei, Postprocessing · [`src/visualization/`](src/visualization/) |
| Control engine & biology | Pure JavaScript, phase-agnostic · [`src/core/controlEngine.js`](src/core/controlEngine.js), [`doseResponse.js`](src/core/doseResponse.js), [`constants.js`](src/core/constants.js) |
| Charts & metrics | Chart.js / `react-chartjs-2`, Lucide & Phosphor icons · [`src/dashboard/`](src/dashboard/), [`src/pages/DataPage.jsx`](src/pages/DataPage.jsx) |
| Hardware wire contract | Shared JSON-lines protocol + `createMockDevice` · [`src/hardware/serialContract.js`](src/hardware/serialContract.js) |
| Arduino firmware & film | 6 `.ino` sketches in [`arduino/`](arduino/); Python/Pillow/FFmpeg video renderer in [`video-demo/`](video-demo/) |
| Research & economics | Sourced salinity thresholds, Al Dhafra stats, regional economic calculation · [`docs/`](docs/) |

### Run it

Requires **Node.js 18+**.

```bash
npm install
npm run dev      # http://localhost:5173 (or: make dev)
npm run build    # production build in dist/ (or: make build)
npm run preview  # serve production build locally
npm run demo     # play the guided narrated demo in Chrome
```

End-to-end demo check (verifies audio playback, camera arrivals, all 23 subtitles, keyboard controls, and video mute behavior):

```bash
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
node scripts/check-demo.mjs http://127.0.0.1:4173
```

To reproduce the 45-second prototype film from saved assets: `python3 video-demo/render.py` (see [`video-demo/README.md`](video-demo/README.md)).

## What is new

1. **Five-stage closed loop on one farm.** Existing UAE pilots cited in [`README.md`](README.md) (ICBA, Khalifa University SEAS) test one or two stages. This design integrates **RO reject brine / brackish water → Date Palms → Salicornia → Brine Shrimp (*Artemia*) → Solar Salt Pans** under one controller so salt exits as products rather than returning to soil.
2. **Real salinity windows & evaporative concentration.** Replacing early fixed multipliers (`×1.1–×2.0`, which could never reach *Artemia* or halite crystallization salinities), [`src/core/controlEngine.js`](src/core/controlEngine.js) and [`src/core/constants.js`](src/core/constants.js) model evaporative concentration across two orders of magnitude (5,000 ppm default well water → 13,000 ppm *Salicornia* → 78,000 ppm *Artemia* → 265,200 ppm halite pans at 10 sun hours).
3. **Biological dose-response curves drive both pumps and economics.** [`src/core/doseResponse.js`](src/core/doseResponse.js) gates every stage on published thresholds: linear palm yield loss above `4 dS/m` (`3.6%/dS/m`), peaked *Salicornia* optimum (`20–30 dS/m`), hard *Artemia* viability floor (`70 g/L`, lethal `>250 g/L`), and halite crystallization window (`260–300 g/L`, falling off with Mg contamination).
4. **Shared control & wire contract across simulation and hardware.** `PUMP_ORDER` and JSON-line framing in [`src/hardware/serialContract.js`](src/hardware/serialContract.js) match [`arduino/06_liwa_demo/06_liwa_demo.ino`](arduino/06_liwa_demo/06_liwa_demo.ino) directly, and `tds: null` (`probe: false`) is handled as a first-class state.
5. **Explicit provenance & evidence-backed economic framing.** [`docs/MODEL-DATA.md`](docs/MODEL-DATA.md) and [`src/core/constants.js`](src/core/constants.js) tag `SOURCED` vs `UNSOURCED` assumptions explicitly, and [`docs/ECONOMIC_CALCULATION_WITH_SOURCES.md`](docs/ECONOMIC_CALCULATION_WITH_SOURCES.md) documents the regional $200M+ scenario and its cited market/ICBA/Statista/FAO sources.

## What is real and what is sample or simulated

| Part | Status |
| --- | --- |
| Live web app, 3D simulator, Data & At Scale pages, guided narrated demo | **Live & working** at https://kartoshka-enviroment-track.vercel.app |
| Hardware prototype film (`assets/hardware-demo.mp4`) & stills (`video-demo/output/`) | **Real footage** of the assembled Arduino Uno + 2-channel relay + 1602 LCD + 2 pumps + tubing rig, demonstrating the relay/pump sequence (with AI-generated English narration via Gemini 2.5 Flash TTS / Kore) |
| CQRobot TDS probe (`0–1,000 ppm`, `A0`) | **Firmware prepared** (`arduino/05_tds_read`, `06_liwa_demo`); the filmed LCD shows a relay/pump sequence rather than live salinity-triggered switching |
| Hardware tab live telemetry stream in web app | **Mocked** via `createMockDevice({ probe: false })` in [`src/phases/HardwarePhase.jsx`](src/phases/HardwarePhase.jsx) speaking the real serial JSON format (browser Web Serial port reader not yet wired) |
| Guided demo narration (`assets/vo/01.mp3`–`23.mp3`) | **AI-generated** English voiceover via OpenRouter, verified against script (`assets/vo/verification.json`) |
| Salinity windows & dose-response shapes | **Sourced** from published agronomic, ICBA, FAO *Artemia*, and halite crystallization literature ([`docs/MODEL-DATA.md`](docs/MODEL-DATA.md)) |
| Al Dhafra regional figures & economic projections | **Sourced context** ([`docs/AL-DHAFRA.md`](docs/AL-DHAFRA.md)) and documented scenario calculations ([`docs/ECONOMIC_CALCULATION_WITH_SOURCES.md`](docs/ECONOMIC_CALCULATION_WITH_SOURCES.md)); simulator revenue represents **gross product value**, not profit (no capex/opex modelled) |
| Evaporation factors, daily shrimp/salt yields, soil salt removal (`50 kg/farm/day`) | **Estimates** — tagged `UNSOURCED` in [`src/core/constants.js`](src/core/constants.js) and [`docs/MODEL-DATA.md`](docs/MODEL-DATA.md) §8 |
| Solar panel (6 V 1 W) | **Illustrative placement only** — below Arduino `VIN` and pump current needs ([`docs/HARDWARE-BUILD.md`](docs/HARDWARE-BUILD.md) Step 7) |
| Presenter `Sign in` (`Settings` toggle) | **Client-side demo UI toggle** in [`src/auth/AuthContext.jsx`](src/auth/AuthContext.jsx), not real authentication |

## Partnership

Hello Cycle and [Tech Maze](<docs/partnership/Halocycle_and_Techmaze(MoU).pdf>) are working together on a machine that takes high-salinity reject water and grades the salt for farming, aquaculture, feed, and industrial use. Hello Cycle brings the process and the grading logic. Tech Maze designs, builds, and installs the prototype. The memorandum runs from 16 December 2026 to 16 December 2027. No money changes hands under it; each side covers its own costs.

## History of the work

**22 commits** from **8 to 18 December 2026** by 2 contributors (`mariame42`: 19 commits, `Maha`: 3 commits) on `main`:
- `2026-12-08` — Initial plan (`17a218d`)
- `2026-12-09` — 3-phase architecture, React + Vite + Three.js simulator, dashboard, farm-site 3D scene, light/dark theme (`a7b03f0` → `04c22e4`)
- `2026-12-10` — Presenter sign-in toggle and live tuning (`86d12f7`)
- `2026-12-12` — Grounded model in real salinity windows, added Hardware and At Scale phases (`c39ef42`, `55fe832`)
- `2026-12-15` — Added Arduino rig sketches, build guide, checklist, pitch-ordered navigation, RO plant diagram, and video/UI updates (`2c554b7` → `0613210`)
- `2026-12-16` — Updated narrated demo and live-site README (`7cf18cc`, `c881af6`)
- `2026-12-18` — Auto-starting narrated guided demo, updated Data loop view, demo film prompt, and sourced economic calculation (`a94b9b3`, `8ccdc4a`)
