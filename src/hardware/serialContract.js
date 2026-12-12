/**
 * The wire format between the Arduino and this app.
 *
 * One JSON object per line, newline-terminated, 115200 baud. Both directions
 * use the same file so the firmware and the UI cannot drift apart.
 *
 * The probe arrives late, so `tds: null` is a NORMAL state, not an error —
 * everything downstream must render it as "probe not connected" rather than
 * zero. Swapping the mock source for the real port changes nothing else.
 */

export const BAUD_RATE = 115200

/** Relay order. Must match the firmware's pin array exactly. */
export const PUMP_ORDER = [
  'wellToPalms',
  'palmsToSalicornia',
  'salicorniaToShrimp',
  'shrimpToSalt',
  'flushSoil'
]

/**
 * Device → app, emitted every reading:
 *
 *   {"t":48210,"tds":1536,"temp":31.2,"pumps":[1,0,0,0,0],"probe":true}
 *
 * t      ms since boot
 * tds    ppm, or null when no probe is attached
 * temp   °C, or null — TDS readings drift with temperature, so we need it
 *        to calibrate rather than trust the raw number
 * pumps  relay states the board ACTUALLY set, not what it was asked to set
 * probe  false until the sensor is wired in
 */
export function parseReading(line) {
  let raw
  try {
    raw = JSON.parse(line)
  } catch {
    return { ok: false, error: 'not JSON', line }
  }

  if (!Array.isArray(raw.pumps) || raw.pumps.length !== PUMP_ORDER.length) {
    return { ok: false, error: `expected ${PUMP_ORDER.length} pump states`, line }
  }

  const pumps = {}
  PUMP_ORDER.forEach((key, i) => {
    pumps[key] = Boolean(raw.pumps[i])
  })

  const probeAttached = raw.probe !== false && raw.tds != null

  return {
    ok: true,
    uptimeMs: Number(raw.t) || 0,
    // Null means "no probe", which is different from "reads zero".
    tds: probeAttached ? Number(raw.tds) : null,
    temperature: raw.temp == null ? null : Number(raw.temp),
    probeAttached,
    pumps,
    receivedAt: Date.now()
  }
}

/**
 * App → device. The laptop runs the control logic and tells the board which
 * relays to close; the board reports back what it actually did.
 */
export function encodeCommand(pumpStatus) {
  const pumps = PUMP_ORDER.map((key) => (pumpStatus?.[key] ? 1 : 0))
  return `${JSON.stringify({ cmd: 'set', pumps })}\n`
}

/** A reading is stale if the board has gone quiet — treat as disconnected. */
export const STALE_AFTER_MS = 4000

export function isStale(reading, now = Date.now()) {
  return !reading || now - reading.receivedAt > STALE_AFTER_MS
}

/**
 * Stand-in for the board until the hardware exists.
 *
 * Emits the exact same lines the Arduino will, including `probe:false` so the
 * "not connected" path is the one we actually develop against. `attachProbe`
 * simulates the 18th arriving.
 */
export function createMockDevice({ probe = false, tds = 1500 } = {}) {
  let timer = null
  let commanded = PUMP_ORDER.reduce((acc, k) => ({ ...acc, [k]: false }), {})
  let hasProbe = probe
  let baseTds = tds
  const started = Date.now()

  return {
    start(onLine, intervalMs = 1000) {
      timer = setInterval(() => {
        const t = Date.now() - started
        // A little noise, so the chart does not look synthetic.
        const reading = hasProbe
          ? Math.round(baseTds + Math.sin(t / 4000) * 40 + (Math.random() - 0.5) * 16)
          : null
        onLine(
          JSON.stringify({
            t,
            tds: reading,
            temp: hasProbe ? +(30 + Math.sin(t / 9000) * 2).toFixed(1) : null,
            pumps: PUMP_ORDER.map((k) => (commanded[k] ? 1 : 0)),
            probe: hasProbe
          })
        )
      }, intervalMs)
    },
    send(line) {
      try {
        const msg = JSON.parse(line)
        if (msg.cmd === 'set') {
          PUMP_ORDER.forEach((k, i) => {
            commanded[k] = Boolean(msg.pumps[i])
          })
        }
      } catch {
        /* ignore malformed */
      }
    },
    /** Simulate plugging the probe in. */
    attachProbe(value = baseTds) {
      hasProbe = true
      baseTds = value
    },
    stop() {
      clearInterval(timer)
      timer = null
    }
  }
}
