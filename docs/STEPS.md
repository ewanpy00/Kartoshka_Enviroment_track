# Steps — tick these off

## Context (read this first if you are a new assistant)

**Project:** Liwa Farms — a closed-loop system that takes salty farm water and
passes it through stages that each tolerate more salt (palms → Salicornia →
brine shrimp → salt pans), so the salt leaves as sellable product instead of
building up in the soil. This Arduino rig is the bench proof: a sensor reads
salinity, and the controller decides which pump runs.

**Hardware on the table:**

| Part | Detail |
|---|---|
| Arduino Uno | clone, CH340 chip, shows up as `/dev/ttyUSB0` |
| Relay module | 2-channel, 5VDC coils, **active-LOW** (LOW = relay ON) |
| LCD | 1602 with I2C backpack, address **0x27** |
| Pumps | mini submersible, low voltage, confirmed running from a small battery |
| TDS probe | CQRobot Ocean, 0–1000 ppm, analog out — **not yet arrived (~18 Dec)** |
| Breadboard, jumper wires, 1000 ml jars | |

**Wiring already finished and tested:**

| From | To | Status |
|---|---|---|
| LCD `GND` | Arduino `GND` | ✅ working |
| LCD `VCC` | Arduino `5V` | ✅ |
| LCD `SDA` | Arduino **`A4`** | ✅ |
| LCD `SCL` | Arduino **`A5`** | ✅ |
| Relay `GND` (the one beside IN1/IN2) | Arduino `GND` | ✅ clicks |
| Relay `VCC` | Arduino `5V` | ✅ |
| Relay `IN1` | Arduino **`D7`** | ✅ |
| Relay `IN2` | Arduino **`D8`** | ✅ |
| Relay `JD-VCC` jumper cap | across the two pins both labelled VCC | ✅ |

**Confirmed working:** LCD prints text. Both relay channels click and light up
under software control.

**Not done yet:** pumps are not connected (no screwdriver yet for the screw
terminals), and the TDS probe has not arrived.

**Relay screw terminals are unlabelled** — the blocks are marked K1 and K2 only.
The **middle screw of each block is COM**.

**Important:** relays are active-LOW. The sketches already handle this. Only one
pump should ever run at a time, because everything is powered from the Arduino's
single 5V pin via the breadboard rails.

---

Done so far: LCD works (0x27). Relay clicks on both channels.

To upload any sketch yourself:
Arduino IDE → File → Open → pick the `.ino` → Tools → Board = **Arduino Uno** →
Tools → Port = **/dev/ttyUSB0** → press Upload (→ arrow).

---

### 1. Power rails  *(needs nothing)*
- Arduino `5V` → breadboard **+ rail**
- Arduino `GND` → breadboard **− rail**
- Move LCD `VCC` and relay `VCC` → **+ rail**
- Move LCD `GND` and relay `GND` → **− rail**

### 2. Pump 1  *(needs screwdriver)*
On the **K1** block, 3 screws. Middle = COM.
- **+ rail** → **middle screw**
- **either outer screw** → pump 1 **red**
- pump 1 **black** → **− rail**

### 3. Pump 2  *(needs screwdriver)*
Same on **K2** block, with pump 2.

### 4. Test the pumps
Both pumps **in water**. Upload `arduino/03_pump_test`.
- Expect: pump 1 runs 5s, pause, pump 2 runs 5s, pause.
- If a pump runs during the *pause* instead → move its outer wire to the other
  outer screw on that block.

### 5. Jars
- Jar 1 full of tap water. Pump 1 in it, tube → jar 2.
- Jar 2 empty. Pump 2 in it, tube → jar 3.
- Tape tubes to the rims. Jars on a tray, electronics off the tray.

---

## When the TDS probe arrives (~18 Dec)

### 6. Wire the probe
USB unplugged.
- probe `VCC` → **+ rail**
- probe `GND` → **− rail**
- probe `A` (signal) → Arduino **`A0`**

Metal tip in the water. The little board on the cable stays **dry**.

### 7. Calibrate
Upload `arduino/05_tds_read`. Probe in **plain tap water**.
- Write down the ppm number.
- Stir in **a quarter teaspoon of salt**, wait 30s, write it down again.
- Send me both numbers.

### 8. Run the demo
Upload `arduino/06_liwa_demo`.

Near the top of that file is one line:

```
const int FRESH_MAX_PPM = 300;
```

Set it between your two calibration numbers. That is the switchover point.

- Below it → pump 1 runs (Well → Palms)
- Above it → pump 2 runs (Palms → Salicornia)

**The demo:** probe in jar 1, pump 1 running. Stir in salt. Reading climbs,
pump 1 stops, pump 2 starts. Nobody touches the laptop.

---

## If something is wrong

| What you see | Fix |
|---|---|
| Pump runs when it should be off | Move that outer wire to the other outer screw |
| LCD blank | Check `SDA`→A4, `SCL`→A5 |
| No click | Jumper cap must sit on the two pins both labelled VCC |
| LCD resets when pump starts | Tell me — needs separate pump power |
| Reading stuck near 1000 | Too much salt. Fresh water, start again |

---

## The end goal

One gesture that proves the whole idea:

> The probe sits in jar 1. Pump 1 is running, moving water to the palms,
> because the water is fresh. You stir a spoon of salt into jar 1. The reading
> on the LCD climbs. It crosses the threshold, pump 1 stops, and pump 2 starts —
> sending the now-salty water on to the Salicornia instead.
>
> Nobody touches the laptop. The sensor decided.

That is the pitch: the salt does not go back into the soil, it moves to the next
stage that wants it.

The same board also prints a JSON line each second, which the project website
reads so the on-screen dashboard shows the live reading and pump states next to
the 3D farm.

**Scale note for honesty on stage:** the probe only reads 0–1000 ppm, while real
brine is 10,000–300,000 ppm. The rig runs on lightly salted water with
scaled-down thresholds. Say that out loud — the control logic is identical, the
concentrations are a model.
