# Liwa Farms Closed-Loop Salinity Solution — Project Plan

**Date:** 2026-12-08

Turn salty well water into fresh water for palms, then into products that sell, with no salt returned to the soil.

## Executive Summary

About 1,200 small farms in Abu Dhabi run desalination units that produce brine—salty water that damages soil if returned untreated. This project captures that brine and turns it into fresh water for palms, animal feed (Salicornia), shrimp, and salt to sell. All five steps happen on one farm in a closed loop, with no salt returned to the soil. The smart controller and shared systems between farms make this economically viable where step-by-step research projects have not.

## How It Works

Each step takes the saltier water left by the one before; the controller decides how much goes where.

**Step 1: Palms (freshest water).** Well water (500–700 ppm) feeds the palm grove. Roots filter out salt; drainage collects the saltier runoff (800–1,000 ppm).

**Step 2: Salicornia (salty halophyte).** Drainage feeds Salicornia fields, which grow in high-salt soil. The plant harvests water; brine collects (1,200–1,500 ppm).

**Step 3: Brine Shrimp (Artemia).** The saltiest brine feeds shrimp ponds. Shrimp are harvested for feed or food; clarified water moves on (1,500–1,800 ppm).

**Step 4: Solar Salt Trays.** The final brine sits in evaporation ponds under solar panels. Salt crystallizes and is harvested; panels shade the trays and cool themselves.

**Step 5: Smart Control.** An Arduino with an EC (conductivity) sensor reads the water salinity each hour. It sends fresh well water to palms or salty runoff to fields based on the reading. At night, it flushes salt from the soil.

## Current State: What Exists Today

**ICBA farm project (2019).** Eight farms in Al Khatim and Al Khazna grow Salicornia with reject brine as the soil; four also raise fish in the brine. Run by the International Center for Biosaline Agriculture.

**SEAS pilot, Khalifa University (2016).** Fish farm effluent fertilizes Salicornia fields. A research partnership testing the connection between aquaculture and halophyte crops.

**Small farm desalination units.** About 1,200 units on Abu Dhabi farms already produce brine. These are independent, uncontrolled systems; the brine is usually disposed of or dumped on soil.

## Our Innovation: Five New Components

**One closed loop on a palm farm.** All five steps in one place, with no brine returned to the soil. Current projects test one or two stages; we integrate all five.

**Brine shrimp (Artemia) stage.** Uses the saltiest water left after Salicornia. Harvested for animal feed or human food; a new revenue stream absent in existing pilot projects.

**Solar salt trays.** Turn the last of the brine into salt to sell. Trays sit under solar panels, shading and cooling them while harvesting a final product.

**Smart control.** An EC sensor and an AI controller split water between palms and brine each hour, and flush salt from roots at night. Removes the need for constant manual adjustment.

**Shared space.** Evaporation trays positioned under solar panels give shade and cooler panels. One infrastructure piece serves two purposes, reducing upfront cost.

## Barriers: Why It Doesn't Exist Yet

The technology mostly exists; the gap is combining it and making it pay. These are the likely reasons:

**Step-by-step research.** Current projects test one or two stages at a time. No one has connected all five in one place with a smart controller.

**Low value at the end.** Salt is cheap; evaporation trays may not repay their cost on one farm.

**Small brine volumes.** One farm unit makes little brine. Sharing between farms is hard to organize logistically and legally.

**Many skills needed.** Farming, aquaculture, and salt production at once. Few operators have all three.

**Young market.** Salicornia buyers are still limited in the region.

**No single owner.** Water, farming, fisheries, and environment sit with different authorities. Permits are complex.

## Our Answer

**Smart controller to cut skills needed.** The Arduino and sensor automate decisions about where water goes and when to flush salt. Farmers don't need to know aquaculture or salt harvesting—the system does.

**Shared systems between neighbouring farms.** Combining brine from several small farms raises the volume, making evaporation trays and shrimp operations economically viable. A collective model spreads upfront cost and risk.

## Photos

### Salicornia
![Salicornia plant growing in salty sand](assets/Salicornia.png)

### Brine Shrimp (Artemia)
![Brine shrimp swimming in water](<assets/Brine_Shrimp_(Artemia).png>)

### Salt Trays
![Salt evaporation ponds with piles of harvested salt](assets/Sal_Trays.png)

## Development Modes & Phases

The project evolves through three distinct modes, each building on the previous one. We'll start with the simulator, move to hardware integration, then explore the real farm deployment.

### Mode 1: Simulator (Phase 1 — Primary Focus)

**Approach: Hybrid (3D Animation + Live Dashboard)**

We combine a simple 3D animated model of the closed loop with a live metrics dashboard. The same control logic that runs the simulator will later connect directly to the Arduino in mode 2.

**What it is:**
- **3D visualization:** Animated containers showing water flowing through the five steps (palms → Salicornia → shrimp → salt trays → smart controller). Pumps animate on/off based on control decisions.
- **Live dashboard:** Real-time metrics showing salinity levels, farm scenarios (1 farm vs 10 shared), impact counters (salt removed from soil, revenue, water saved), and control logic reasoning.

**Why this approach:**
- **Buildable in 10 days:** Pre-built 3D libraries (Three.js) + React dashboard. No complex physics calculations.
- **Impressive for the pitch:** Visual engagement + hard numbers = both emotional and business case.
- **Reusable logic:** The control code runs the simulator; the same code (ported to C) runs on the Arduino. No throwaway work.
- **Easy transition to hardware:** Compare simulator predictions side-by-side with real Arduino sensor readings.
- **Scalable to mode 3:** Works the same way on a real farm, just larger.

**Deliverables:**
- Web-based simulator (React + Three.js)
- Dashboard with live scenario controls (sliders for well salinity, sun hours, farm count)
- Impact metrics: soil salt reduction, revenue estimates, water recovery
- Control logic engine (JavaScript, later ported to Arduino C)
- Side-by-side view: simulator vs hardware mode predictions

**Tech Stack:**
- **3D engine:** Three.js (lightweight, great docs, easy to animate containers)
- **Frontend:** React or Vue with Vite
- **Data visualization:** Chart.js for metrics and trends
- **Control logic:** JavaScript for simulator, C for Arduino (same algorithm)
- **Connection:** Web Serial API (USB link to Arduino in mode 2)
- **Deployment:** Static hosting (GitHub Pages, Vercel) for the demo

**What we're not doing:**
- Full physics simulation (too complex for 10 days, overkill for validation)
- Pure 3D animation (impressive but doesn't connect to logic or hardware)
- Dashboard-only (less engaging for a live pitch)

**Why first:** Test and validate the control logic before hardware. Train judges on the concept. Set up the codebase for smooth transition to mode 2.

### Mode 2: Hardware Integration (Phase 2)

**What it is:** Real Arduino and sensors on a tabletop model, controlled by the same logic used in the simulator.

**Components:**
- Arduino Uno with TDS/EC sensor
- Mini 5V pumps with relay module
- 4 labelled containers (palms, Salicornia, shrimp, salt tray)
- Web app connects to Arduino via USB (Web Serial API)
- Dashboard mirrors the simulator but reads live sensor data

**Deliverables:**
- Working tabletop demo with actual water flow
- Arduino firmware that implements control logic
- Web Serial connection for real-time monitoring
- Side-by-side comparison: simulator predictions vs hardware reality

**Why second:** Validate that the simulator logic works in the physical world, debug sensor readings and pump timing.

### Mode 3: Real Farm Project (Phase 3 — TBD)

**What it is:** Deployment on an actual farm in Liwa or Al Khatim region.

**Considerations (to explore):**
- Scale: single farm vs collaborative multi-farm setup
- Real soil composition and palm varieties
- Seasonal variation (sun hours, temperature, humidity)
- Integration with existing desalination units and water infrastructure
- Permit requirements and coordination with authorities
- Market partners for Salicornia, shrimp, and salt sales
- Training and ongoing support for farm operators

**Unknowns:**
- Exact farm location and size
- Local climate and soil data
- Cost and payback period on real scale
- Regulatory pathway and stakeholder alignment

**Next steps:** Research and feasibility study after simulator and hardware modes succeed.

---

## Simulator Options Analysis

We evaluated four approaches and chose **Hybrid (3D Animation + Dashboard)** as the best fit for the hackathon.

### Why Hybrid wins

| Criteria | Hybrid | 3D Only | Physics-only | Dashboard Only |
|----------|--------|---------|--------------|-----------------|
| **Build time (10 days)** | ✓✓✓ | ✓✓ | ✗ | ✓✓✓ |
| **Pitch impression** | ✓✓✓ | ✓✓✓ | ✓ | ✓✓ |
| **Arduino connection** | ✓✓✓ | ✗ | ✓✓✓ | ✓✓✓ |
| **Shows impact metrics** | ✓✓✓ | ✗ | ✓ | ✓✓✓ |
| **Skill requirements** | Medium | Medium | High | Low |

### Trade-offs

**What we gain:** 
- Visual engagement (3D animation shows the loop working)
- Business credibility (dashboard shows hard numbers)
- Technical validation (control logic connects to Arduino in mode 2)
- Reusable codebase (simulator logic → Arduino firmware)

**What we don't do:**
- Full physics simulation — too complex for 10 days, overkill for validation
- Pure 3D animation — impressive but doesn't connect to logic or hardware
- Dashboard-only — less engaging for judges on a live stage

---

## Hackathon Deliverables (Modes 1 & 2)

For the hackathon, we combine the **Simulator mode** and **Hardware mode** into one integrated demo: a tabletop model running live while the web app shows both real-time sensor data and simulation predictions.

We build three things that work together in one live demo: a tabletop model, a web app, and the pitch.

### 1. Tabletop Model (Hardware)

**What it is:** A small working version of the loop on a table.

**Includes:** Arduino Uno, TDS/EC salinity sensor, 2–3 mini 5V pumps with relay module, 4 labelled containers (palms, Salicornia, shrimp, salt tray), small solar panel, LCD/OLED screen.

**Demo moment:** Stir salt into the "well water", the reading jumps, and a pump switches on its own.

**Tip:** Cheap TDS sensors read up to about 1,000 ppm; use lightly salted water.

### 2. Arduino Control Code

**What it is:** The rules that decide where water goes.

**Includes:** Reading the sensor, salinity thresholds, switching pumps, showing values on the screen, sending data over USB.

**Stage 2 upgrade:** A model that predicts salinity and acts early.

### 3. Web App (Runs on the Laptop)

**What it is:** One web page that reads the Arduino through USB (Web Serial), no internet needed.

**Dashboard:** Live salinity, pump status, and why each decision was made.

**Simulation:** Sliders for well salinity, sun hours and number of farms; shows 1 farm vs 10 shared farms.

**Impact counter and alerts:** Salt kept out of soil, money made, Arabic alerts like "Salt tray ready to harvest".

### 4. Pitch (3 Minutes)

**Structure:** Problem (30 s), idea and diagram (30 s), live demo (60 s), simulation (40 s), impact (20 s).

**Includes:** Slides and a backup video of the working demo.

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation & Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open browser to http://localhost:5173
```

The app opens automatically in your browser. You'll see the Phase 1 Simulator with:
- **Control Panel** (left): Adjust well salinity, sun hours, farm count
- **Metrics Panel** (right): Daily revenue, soil health, pump status
- **Salinity Graph** (bottom left): Real-time salinity levels across the system
- **Logic Log** (bottom right): Control decisions and reasoning

### Build for Production

```bash
npm run build
```

Outputs optimized files to `dist/` for deployment.

---

## Shared Core Architecture

**One codebase, three phase adapters.** The dashboard and control logic are identical across all phases. Only the input/output adapters change.

### How it works

**Layer 1: Dashboard UI (Shared)**
- React components for sliders, graphs, metrics, farm scenario selector
- Phase dropdown to switch between simulator, hardware, real project
- Same look and feel regardless of phase
- Sends user inputs → Core Logic

**Layer 2: Core Control Logic (Shared)**
- Salinity thresholds → pump decisions
- State machine for the five steps
- Input: salinity (ppm), sun hours, farm count
- Output: pump state (on/off), reasoning log
- Written in JavaScript (simulator) and C (Arduino) — same algorithm
- Phase-agnostic; doesn't care where inputs come from

**Layer 3: Phase Connection Adapters (Swappable)**
- **Phase 1 (Simulator):** UI sliders → Core Logic → Three.js animation + state array
- **Phase 2 (Hardware):** Web Serial API → Core Logic → Serial commands to Arduino
- **Phase 3 (Real Farm):** IoT cloud API → Core Logic → Field telemetry + logging

### Benefits

- **No duplicate code:** Control logic is written once, reused everywhere
- **Fast phase transitions:** Switch from simulator to hardware without rewriting logic
- **Easy testing:** Test the algorithm in isolation, then plug into any phase
- **Consistent user experience:** Dashboard works the same way in all phases
- **Scalable:** Add more phases (simulation in AR, mobile app, etc.) by adding adapters

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 18 | UI framework, state management |
| | Vite | Build tool, dev server |
| | TypeScript | Type safety |
| | Chart.js | Real-time metrics and graphs |
| | Three.js | 3D animation for phase 1 |
| **Core Logic** | JavaScript/TypeScript | Simulator engine |
| | C (Arduino) | Hardware firmware (ported from JS) |
| **Communication** | Web Serial API | Phase 2 (Arduino ↔ browser via USB) |
| | REST or MQTT | Phase 3 (cloud ↔ field devices) |
| **Build & Deploy** | Vite | Local dev + production build |
| | GitHub Pages or Vercel | Host the web app |
| | Arduino IDE | Upload firmware to Arduino |

---

## Project File Structure

```
liwa-farms/
├── README.md                          # Project overview (this file)
├── package.json                       # Dependencies for React + Vite
├── vite.config.js                     # Build config
│
├── src/
│   ├── App.jsx                        # Main app, phase selector dropdown
│   ├── index.css                      # Global styles
│   │
│   ├── core/                          # Shared control logic (all phases use this)
│   │   ├── controlEngine.js           # Salinity thresholds, pump decisions
│   │   ├── stateManager.js            # State machine for 5 steps
│   │   ├── constants.js               # Thresholds, farm data, defaults
│   │   └── __tests__/                 # Unit tests for core logic
│   │
│   ├── dashboard/                     # Shared UI (all phases use this)
│   │   ├── Dashboard.jsx              # Main dashboard layout
│   │   ├── MetricsPanel.jsx           # Impact counters (salt, revenue, water)
│   │   ├── ControlPanel.jsx           # Sliders for scenario control
│   │   ├── Salinity Graph.jsx          # Real-time salinity graph
│   │   ├── LogPanel.jsx               # Decision reasoning log
│   │   └── PhaseSelector.jsx          # Dropdown to switch phases
│   │
│   ├── phases/                        # Phase-specific adapters (only adapters here)
│   │   ├── SimulatorPhase.jsx         # Phase 1: input/output adapters
│   │   ├── HardwarePhase.jsx          # Phase 2: Web Serial adapters
│   │   ├── RealFarmPhase.jsx          # Phase 3: IoT cloud adapters
│   │   │
│   │   ├── simulatorAdapter.js        # Phase 1 logic
│   │   │   ├── receives UI inputs
│   │   │   ├── calls Core Logic
│   │   │   ├── returns Three.js commands
│   │   │   └── returns state array
│   │   │
│   │   ├── hardwareAdapter.js         # Phase 2 logic
│   │   │   ├── Web Serial init
│   │   │   ├── send commands to Arduino
│   │   │   ├── parse sensor readings
│   │   │   └── call Core Logic with real data
│   │   │
│   │   └── realFarmAdapter.js         # Phase 3 logic
│   │       ├── IoT API connection
│   │       ├── field device queries
│   │       ├── call Core Logic with farm data
│   │       └── log to cloud
│   │
│   ├── visualization/                 # Phase 1 specific (3D animation)
│   │   ├── ThreeScene.jsx             # Three.js scene setup
│   │   ├── containers.js              # 3D models of tanks, trays
│   │   ├── pumps.js                   # Pump animations
│   │   └── waterFlow.js               # Water level/color visualization
│   │
│   └── utils/
│       ├── formatters.js              # Number formatting (ppm, AED, etc.)
│       ├── calculations.js            # Revenue, salt removal, water recovery
│       └── validators.js              # Input validation
│
├── arduino/                           # Arduino firmware for Phase 2
│   ├── firmware.ino                   # Main sketch
│   ├── SensorReader.cpp               # TDS/EC sensor reading
│   ├── PumpController.cpp             # Relay module control
│   ├── ControlLogic.cpp               # (ported from JS controlEngine.js)
│   └── config.h                       # Pin assignments, thresholds
│
├── assets/                            # Images and diagrams
│   ├── salicornia.jpg
│   ├── brine-shrimp.jpg
│   └── salt-trays.jpg
│
└── .github/
    └── workflows/
        └── deploy.yml                 # Auto-deploy to Vercel/GitHub Pages
```

### Key Design Decisions

**Core Logic (Shared)**
- `controlEngine.js`: Pure function, no side effects. Easy to test, easy to port to C.
- Takes input (salinity, sun, farms) → returns pump state + reasoning
- Same code runs in simulator and on Arduino

**Dashboard (Shared)**
- Completely phase-agnostic
- Receives data from phase adapters, displays it
- Sends user inputs to phase adapters
- No knowledge of Three.js, Web Serial, or IoT APIs

**Phase Adapters (Swappable)**
- Each adapter is a small bridge between Dashboard and Core Logic
- Adapter transforms phase-specific data → Core Logic inputs
- Adapter transforms Core Logic outputs → phase-specific actions
- Example: `hardwareAdapter.js` reads Arduino via Web Serial, calls Core Logic, sends commands

---

## Hybrid Simulator Development Breakdown

### Three workstreams (can run in parallel)

**Workstream A: 3D Engine & Animation**
- Set up Three.js scene with five containers (palms, Salicornia, shrimp, salt tray, soil)
- Create pump models and animate on/off
- Implement water level visualization (containers fill/empty based on control logic)
- Add salinity color gradients (bluer = fresher, redder = saltier)
- Optimize for smooth 60fps on a laptop

**Workstream B: Control Logic & Simulation**
- Implement the core algorithm: salinity thresholds → pump decisions
- Create a state machine for the five steps
- Build the simulator engine: input water salinity, sun hours, farm count → output pump commands
- Log all decisions for transparency (why pump X turned on)
- Test logic in isolation with known scenarios

**Workstream C: Dashboard & Metrics**
- Build React components: salinity graph, farm scenario sliders, impact counters
- Connect dashboard to control logic (live updates)
- Implement metric calculations: salt removed per farm, revenue estimates, water saved
- Add scenario comparison (1 farm vs 10)
- Create visual feedback for control decisions

### Integration points
- **Day 7:** 3D visualization receives pump commands from control logic
- **Day 8:** Dashboard reads live state from simulator engine
- **Day 9:** Full demo: adjust sliders → watch animation + metrics update

## 10-Day Build Timeline (Hackathon)

This timeline covers the **Simulator + Hardware modes** for the hackathon demo. Mode 3 (Real Farm Project) will have its own planning after this phase succeeds.

| Days | Hardware | Software | Pitch |
| --- | --- | --- | --- |
| **1** | Order parts | Setup repo, Three.js + React skeleton | Split roles, name the project |
| **2–3** | Sketch the model | Build control logic engine + tests | Collect numbers and sources |
| **4–5** | Read sensor, switch pumps | Build dashboard (sliders, metrics) | Write the script |
| **6–7** | Build the model | Connect 3D animation to logic | Make the slides |
| **8** | Test with salty water | Integrate dashboard + animation, fix bugs | Record backup video |
| **9** | Full rehearsal | Full rehearsal (simulator + hardware running together) | Full rehearsal |
| **10** | Buffer | Buffer | Buffer |


## Automatic platform demo

Click **Demo** for an automatic pass through the platform's existing navigation and content, with each visible section highlighted. There are no tip cards or click-through steps. Click **Stop demo** or press Escape to stop. For a regular Playwright browser run, use `npm run demo` while the development server is running. See [the demo guide](docs/DEMO-WALKTHROUGH.md).
