# Hardware build — step by step

Written for building **without a multimeter**. Every check is something you can
read printed on a part or see happen.

**Rule for the whole build: the Arduino USB cable is UNPLUGGED while you move
any wire.** Plug in only when a step says to.

---

## STOP — read this before you start

### 1. Your relay module has 2 channels. The design has 5 pumps.

The list says *2-channel 5V relay module (CentIoT)*. One channel = one pump.
**You can drive 2 pumps, not 5.**

For a proof of concept that is fine, and I'd build these two:

| Channel | Pump | Why this one |
|---|---|---|
| IN1 | Well → Palms | fires when water is *fresh* |
| IN2 | Palms → Salicornia | fires when water is *salty* |

Those two are opposites, so one salt stir visibly switches the system from one
to the other. That is the whole story in one gesture.

**Your pump pack caps this anyway.** The 4-pack is "3 pumps + 1 spare", so you
have 3 working pumps (4 if you give up the spare). An 8-channel board would buy
you nothing — do not order one.

If you want the cascade to flow physically through more jars, a **4-channel**
module is the right size. See "Do I need to buy another relay?" at the end.

### 2. Confirm the Arduino model.

You have the board and a breadboard (neither is on the shopping list). Look at
the board: it should say `UNO` next to the Arduino logo, with a big rectangular
USB-B socket — the square-ish printer-cable type, not micro-USB.

If it says something else (Nano, Mega, ESP32) tell me — the pin numbers below
change.

### 3. The sensor reads 0–1000 ppm. Real brine is 10,000–300,000 ppm.

Your CQRobot Ocean reads **0 to 1000 ppm**. The simulator models 2,000–16,000
ppm well water. The probe physically cannot reach those numbers.

This is fine and normal for a bench demo — you use **lightly salted water** and
scaled-down thresholds. It does mean you must say on stage: *"the probe is
reading a scaled-down model, the logic is identical."* Do not claim the rig is
running at real brine concentrations. Judges who know water will ask.

---

## Your parts, and what should be printed on each

Check each one before you begin. If what you read does not match, stop and tell me.

| Part | What to look for | Expected |
|---|---|---|
| Arduino Uno | Silkscreen near the USB socket | `UNO`, USB-B square socket |
| Relay module | Printed on the blue relay cans | `SRD-05VDC-SL-C` or similar containing **05VDC** |
| Relay module | Pin header labels | `VCC  GND  IN1  IN2`, and on the other side `NO COM NC` ×2 |
| Mini pumps | Printed on the pump body or its bag | A voltage range such as **DC 3–6V** |
| LCD 1602 | The small board soldered on its back | 4 pins labelled `GND VCC SDA SCL` |
| Solar panel | Printed on the back | **6V 1W** |
| Jumper wires | — | You need male–female and male–male |
| Breadboard | The two long edge strips | A red `+` line and a blue/black `−` line |

**The pump voltage is the one that matters most.** If the pump says anything
**above 6V** (9V, 12V), stop — it will not run from the 5V supply below and
needs a different power plan. Tell me what it says.

---

## Power plan — read before wiring

Two separate power paths that share a ground:

- **Arduino + LCD + relay logic** — powered from your laptop's USB cable.
- **The pumps** — powered from a **separate USB phone charger** (5V).

**Why separate:** each mini pump pulls roughly 100–200 mA, and each relay coil
about 70 mA. Two pumps plus two coils is near or past what the Arduino's 5V pin
can supply over USB. If you overload it the Arduino browns out and resets —
mid-demo, in front of judges. A phone charger removes the risk entirely.

**What you need:** a USB phone charger and a spare USB cable you are willing to
cut, or a USB-A breakout board. Inside a USB cable, **red = +5V, black = GND**
(the green and white data wires are not used — cut them back and tape them).

> **If you have no spare charger or cable:** you can run the pumps from the
> Arduino's `5V` pin instead, but only fire **one pump at a time** in the
> firmware and expect it to be marginal. Tell me and I'll write the sketch that
> way.

**The one rule that makes this safe:** the charger's **black wire must connect
to an Arduino GND pin**. Two power sources with no shared ground will give
erratic, random behaviour. This is the single most common wiring mistake.

---

## Step 1 — Lay the parts out

USB cable **unplugged** from the Arduino.

Put the Arduino, the relay module, the LCD and two pumps on the table in front
of you. Keep the solar panel aside for now (Step 7).

**Check before moving on:** the relay module's blue cans read **05VDC**. If they
read `12VDC`, stop — a 12 V relay will not switch reliably from 5 V.

---

## Step 2 — LCD screen to Arduino (4 wires)

This is first because it gives you a display to confirm everything else with.

Use **female–male** jumper wires. The LCD's 4-pin header is on the small board
soldered to the back of the screen.

| LCD pin | Arduino pin | Wire colour suggestion |
|---|---|---|
| `GND` | `GND` | black |
| `VCC` | `5V` | red |
| `SDA` | `A4` | blue |
| `SCL` | `A5` | yellow |

**On an Uno, SDA and SCL are fixed to A4 and A5.** They cannot go anywhere else.

**Check before moving on:**
- The LCD pin labels read exactly `GND VCC SDA SCL`.
- `A4` and `A5` are on the Arduino's analog header, labelled `ANALOG IN`.
- Nothing else is connected yet.

**Test it:** plug in the USB cable. The LCD backlight should glow and you may
see faint white blocks on the top row. **Blocks are normal** — the screen has
no program yet. No backlight at all means `VCC`/`GND` are swapped or not seated.
Unplug USB before the next step.

---

## Step 3 — Relay module to Arduino (4 wires)

USB **unplugged**.

The relay module has two sides. The **low-voltage side** is a 4-pin header
(sometimes 3-pin plus a separate jumper).

| Relay pin | Arduino pin |
|---|---|
| `VCC` | `5V` |
| `GND` | `GND` |
| `IN1` | `D7` |
| `IN2` | `D8` |

**Why D7 and D8:** pins `D0` and `D1` are the USB serial line. Anything wired
there blocks the laptop talking to the board. Leave them empty.

**About the JD-VCC jumper:** if your module has three pins labelled
`GND  VCC  JD-VCC` with a small black jumper cap across two of them — **leave
the cap exactly as it came**. It is correct as shipped for a 5 V Arduino.

**Check before moving on:**
- You used the pins labelled `IN1`/`IN2`, not the screw terminals.
- Nothing is in the screw terminals yet.
- The Arduino has **two** wires in GND pins now (LCD and relay). The Uno has
  three GND pins — use different ones, don't force two wires into one hole.

**Test it:** plug in USB. You should hear nothing yet. Some modules light an
LED per channel. Unplug USB.

> **Important behaviour — these relays are active-LOW.** Setting the pin LOW
> turns the relay **ON**; HIGH turns it **OFF**. That is backwards from what you
> would expect, and it is correct for this module. My firmware will account for
> it. If at test time the pumps run when they should be off, that is the giveaway
> — tell me and I'll flip it.

---

## Step 4 — Pumps to the relay screw terminals

USB **unplugged**. Charger **unplugged from the wall**.

Each relay channel has three screw terminals: `NO`, `COM`, `NC`.

- **COM** = common
- **NO** = normally open — connected only while the relay is ON ← **use this**
- **NC** = normally closed — connected while the relay is OFF ← leave empty

For **each** pump:

1. Charger **red (+5V)** → channel's **`COM`** screw terminal.
2. Channel's **`NO`** screw terminal → pump's **red/positive** wire.
3. Pump's **black/negative** wire → charger **black (GND)**.

**Use the breadboard for the shared power.** Both pumps and both relay channels
need the same +5V and GND, and twisted wires come loose. Instead:

- Charger **red** → breadboard **`+` rail** (the red line along the long edge).
- Charger **black** → breadboard **`−` rail** (the blue/black line).
- Take `COM` and pump-negative connections from those rails.

A breadboard's two long edge strips are the power rails; the short numbered rows
in the middle are not connected to them.

4. **Finally, and do not skip this:** run one more wire from the breadboard's
   **`−` rail** to a spare **`GND`** pin on the Arduino.

**Check before moving on:**
- Nothing is wired to `NC`.
- The breadboard `−` rail reaches **both** the pumps and an Arduino GND pin.
- Your wires are in the **long edge rails**, not the short middle rows.
- No bare copper is touching anything it shouldn't. Tug each screw terminal
  gently — the wire should not slide out.

---

## Step 5 — Jars and tubing

No electricity in this step.

1. Fill **jar 1** ("Well") about three-quarters with **plain tap water**.
2. Leave **jar 2** ("Palms") and **jar 3** ("Salicornia") empty.
3. Pump 1 sits in jar 1; its tube runs to jar 2.
4. Pump 2 sits in jar 2; its tube runs to jar 3.

**These pumps are submersible — they must be underwater to run.** Running one
dry can burn it out, which is why jar 1 starts full and you only test pump 2
once jar 2 has water in it.

Tape the tube ends to the jar rims so they cannot flick out and spray the
electronics. **Keep all jars on a tray, and keep the Arduino and relay off the
tray**, further back than any tube can reach.

---

## Step 6 — First power-on test

1. USB from laptop → Arduino.
2. Charger → wall.
3. Tell me when you are here and I will give you the test sketch.

**Expected:** both relays silent and both pumps off. When the sketch switches a
channel you will hear a distinct **click** from the relay and see that pump run.

**If both pumps run immediately and won't stop:** that is the active-LOW
behaviour — the sketch needs inverting. Unplug the charger, tell me.

---

## Step 7 — The solar panel (honest placement)

Your panel is **6 V 1 W**, which is about 167 mA in full sun — and far less
under indoor lighting.

**That is not enough to run the pumps, and 6 V is below the Arduino's VIN
requirement.** Do not wire it as the power source: it will either do nothing or
cause brownouts, and a resetting Arduino on stage is worse than no panel.

**Use it as what it honestly is:** place it beside the salt tray in the model to
show the solar-evaporation concept, unwired or wired only to a small LED. Your
system diagram already says "solar powered" about the *desalination unit*, not
about the controller — so this is consistent with your own design.

If you want it genuinely powering something, it needs a battery and a charge
controller, which is a separate build.

---

## PART B — when the TDS probe arrives (~18 Dec)

Do not do this until the probe is physically in your hand.

The **CQRobot Ocean** specifications:

| Spec | Value |
|---|---|
| Input voltage | 3.3 – 5.5 V |
| Output signal | 0 – 2.3 V analog |
| Range | 0 – 1000 ppm |
| Current draw | 3 – 6 mA |

Source: [CQRobot TDS Meter datasheet (CQRSENTDS01)](https://borgmann-aquaponik-hydroponik.ch/sh02/images/produkte/doku/TDS%20Meter%20Sensor%20SKU_%20CQRSENTDS01%20-%20CQRobot-Wiki.pdf)

### Wiring — 3 wires

USB and charger both **unplugged**.

| Probe wire | Arduino pin |
|---|---|
| `VCC` / red | `5V` |
| `GND` / black | `GND` |
| `A` / `AOUT` / signal | `A0` |

`A0` is free — `A4` and `A5` are the LCD, and nothing else uses the analog header.

**Check before powering:**
- The probe board says it accepts **3.3–5.5 V**. If yours says 12 V, it is a
  different sensor — stop.
- The metal probe tip is **in the water**; the small board on the cable is
  **dry and well away from the jars**. It is not waterproof.

### Calibration — do this once, before the pitch

1. Put the probe in **plain tap water**. Note the number the sketch prints.
2. Stir in **a quarter teaspoon of salt**, wait 30 seconds, note it again.
3. Send me both numbers and I will set the thresholds so the switchover happens
   at a salt level you can reach by stirring on stage.

**Do not use heavily salted water.** Above 1000 ppm the reading flattens out and
stops responding — the demo looks broken when it is only saturated.

### The demo moment

Probe in jar 1. Pump 1 (Well → Palms) running because the water is fresh. Stir
in salt. The reading climbs, crosses the threshold, pump 1 stops and pump 2
(Palms → Salicornia) starts — **without you touching the laptop**.

That is the whole project in one gesture.

---

## What I need from you

1. Confirm the Arduino says **UNO**.
2. Tell me what voltage is printed on the **pumps**.
3. Confirm the relay cans say **05VDC**.
4. Say whether you have a **spare USB charger and cable** for pump power.

Then I'll write the sketch to match exactly what you have.

---

## Do I need to buy another relay?

**No — 2 channels is enough for the pitch.** Four reasons:

1. **Your pumps cap it at 3 anyway.** The 4-pack is 3 + 1 spare.
2. **The demo moment needs exactly 2.** One pump stops, the other starts, from a
   single salt stir. A third pump adds no new idea.
3. **The controller still decides all 5.** The LCD and the website both show all
   five channel states. Two are plumbed; the logic runs the whole loop. Say that
   out loud and it is honest and impressive.
4. **More pumps = more water on a table near electronics**, more tubes to pop
   out, more to go wrong with judges watching.

### If you do want the physical cascade

Buy **one 4-channel 5V relay module** — not 8-channel.

With 4 channels and 4 pumps you could plumb Well → Palms → Salicornia → Shrimp
→ Salt, so water visibly steps through four jars. The night flush stays virtual,
which is fine — it is a different kind of action anyway.

**What it must say in the listing or on the board:**

| Check | Required |
|---|---|
| Coil voltage | **5V** — the cans must read `05VDC`. Not 12V, not 24V. |
| Isolation | **Optocoupler** (also written "opto-isolated") |
| Trigger | **Low level trigger** / active-LOW — same as your current module, so the firmware does not change |
| Channels | **4** |

Search Amazon.ae for **"4 channel 5V relay module optocoupler Arduino"**.
ELEGOO make a standard one and you already have their jumper wires, so
availability and delivery are likely similar. Expect roughly AED 25–40.

**One extra wiring note for a 4-channel board:** four coils draw about 280 mA
together, which is too much to take from the Arduino. Most 4-channel boards have
a `JD-VCC` jumper — remove the jumper cap and wire `JD-VCC` to your breadboard
`+` rail (the charger's 5V) instead. That keeps all coil current off the
Arduino. Tell me if you buy one and I will rewrite Step 3 for it.

### My recommendation

**Build with the 2-channel you already have.** It costs nothing, it arrives
today, and it tells the story in one gesture. If the build goes smoothly and you
still have days to spare, then order the 4-channel.
