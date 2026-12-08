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
![Salicornia plant growing in salty sand](assets/salicornia.jpg)

### Brine Shrimp (Artemia)
![Brine shrimp swimming in water](assets/brine-shrimp.jpg)

### Salt Trays
![Salt evaporation ponds with piles of harvested salt](assets/salt-trays.jpg)

## Hackathon Deliverables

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

## 10-Day Build Timeline

| Days | Hardware | Software | Pitch |
| --- | --- | --- | --- |
| **1** | Order parts | Plan dashboard screens | Split roles, name the project |
| **2–3** | Sketch the model | Build the simulation | Collect numbers and sources |
| **4–5** | Read sensor, switch pumps | Build the dashboard | Write the script |
| **6–7** | Build the model | Connect Arduino to dashboard | Make the slides |
| **8** | Test with salty water | Fix bugs, impact counter | Record backup video |
| **9** | Full rehearsal | Full rehearsal | Full rehearsal |
| **10** | Buffer | Buffer | Buffer |
