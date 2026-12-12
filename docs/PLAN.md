# Build plan — to the pitch

TDS probe lands ~18 Dec. Everything below is written so that when it arrives we
plug it in and the software is already waiting: same data shape, same UI, only
the source changes.

Pitch is 3–5 min across three phases ≈ 60–90 s each. **No new panels.** Each
phase is one screen answering one question.

---

## Steps

| # | Step | Needs hardware? | Status |
|---|------|-----------------|--------|
| 1 | **Serial contract** — the exact JSON line the Arduino emits, a parser, and a mock source that emits the same shape | no | ☐ |
| 2 | **Phase 2 window** — 3 modes: live camera / connection diagram / video | no | ☐ |
| 3 | **Al Dhafra research** — local brine volumes, facilities, photo; written up sourced | no | ☐ |
| 4 | **Phase 3 page** — built from step 3 | no | ☐ |
| 5 | **Go live** — swap mock source for Web Serial | yes, probe | ☐ |

Steps 1–4 are not blocked by the probe. Step 5 is a source swap only.

---

## Design rules

- **Probe absent is a first-class state.** The contract carries `tds: null`; the
  UI shows "probe not connected" rather than a zero or a crash. This is the
  normal state until the 18th, so it must look deliberate.
- **Commanded vs actual.** The Arduino reports the relay states it actually set,
  not just what it was told. A pump that was commanded on but did not fire is
  the single most useful thing hardware can tell us.
- **Safest mode wins on stage.** The connection diagram needs no device, no
  camera permission and no file. It is the fallback if anything fails live.

---

## For Mariam to do

- [ ] Drop a placeholder video at `assets/hardware-demo.mp4` (MP4/H.264, <20 MB).
      Final cut: 20–40 s, the salt-stir moment.
- [ ] Assemble the rig without the probe — Arduino, relay board, pumps, containers.
- [ ] Confirm the **Arduino board model** and which **pins** drive the 5 relays,
      so the firmware sketch matches the real wiring.
- [ ] After step 3: say whether the Al Dhafra photo I find is usable, or send a
      better one.

## For Claude to do

- Steps 1–4 above, one at a time, each shown for verification before moving on.
- Write the Arduino sketch to the contract once the pin map is known.
