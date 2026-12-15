/**
 * Site plan for a pilot Liwa farm, in metres.
 *
 * Every dimension here is a real-world size rather than an arbitrary unit, so
 * the scene reads at true scale next to the 1.75 m human figures: date palms
 * stand ~9 m, the shrimp basin is 18 x 12 m, the salt pans are ankle-deep.
 */

// Must exceed the widest two half-widths below, or neighbouring zones collide
// and swallow the pipe runs between them.
export const ZONE_SPACING = 21
export const SITE_LENGTH = 120
export const SITE_DEPTH = 46

/**
 * factor     = this stage's salinity relative to the well reading
 * halfWidth  = half the zone's footprint along X, in metres. Pipe runs are
 *              anchored to these edges so they always span open ground.
 */
export const ZONES = [
  {
    id: 'well',
    pumpKey: 'wellToPalms',
    label: 'Well Head',
    note: 'Brackish intake',
    color: '#0d9488',
    factor: 1.0,
    halfWidth: 4.5
  },
  {
    id: 'palms',
    pumpKey: 'palmsToSalicornia',
    label: 'Date Palms',
    note: 'Irrigated grove',
    color: '#10b981',
    factor: 1.1,
    halfWidth: 6.75
  },
  {
    id: 'salicornia',
    pumpKey: 'salicorniaToShrimp',
    label: 'Salicornia Beds',
    note: 'Halophyte crop',
    color: '#84cc16',
    factor: 1.3,
    halfWidth: 6.75
  },
  {
    id: 'shrimp',
    pumpKey: 'shrimpToSalt',
    label: 'Shrimp Basin',
    note: 'Brine aquaculture',
    color: '#e36b2c',
    factor: 1.6,
    halfWidth: 7
  },
  {
    id: 'salt',
    // No outbound pipe. The cascade ENDS here: salt is harvested and sold.
    // This used to be 'flushSoil', which drew saturated brine flowing from the
    // pans into the soil — the precise opposite of the project's claim.
    pumpKey: null,
    label: 'Salt Pans',
    note: 'Solar evaporation',
    color: '#fbbf24',
    factor: 2.0,
    halfWidth: 7.5
  },
  {
    id: 'soil',
    pumpKey: null,
    label: 'Soil Plots',
    note: 'Flushed & restored',
    color: '#a16207',
    factor: 0.5,
    halfWidth: 7
  }
]

export const zoneX = (index) =>
  -((ZONES.length - 1) * ZONE_SPACING) / 2 + index * ZONE_SPACING

/** Linear site plan: stages in process order, left to right. */
export const NODES = ZONES.map((_, i) => ({ x: zoneX(i), z: 0, rot: 0 }))

export const OVERVIEW = {
  id: 'overview',
  label: 'Whole site',
  note: 'Brine cascades left to right',
  camera: [-24, 56, 90],
  target: [0, 2.6, 0]
}

/**
 * Guided-tour camera stops. Each zone gets a near view framing roughly 20 m —
 * close enough that the 1.75 m figures give it scale. The camera is offset to
 * one side and kept low so the stage is seen across, not from above.
 */
export const TOUR_STOPS = [
  OVERVIEW,
  ...ZONES.map((zone, i) => ({
    id: zone.id,
    label: zone.label,
    note: zone.note,
    index: i,
    camera: [zoneX(i) - 9, 11, 25],
    target: [zoneX(i), 3.2, 0]
  })),
  OVERVIEW
]

/** Deterministic pseudo-random so the layout is identical on every render. */
export const seeded = (seed) => {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

/**
 * Sun elevation/azimuth from the sun-hours control. A longer day puts the sun
 * higher at midday, which is what drives both the sky and the shadow length.
 */
export function sunPosition(sunHours) {
  const t = Math.min(Math.max((sunHours - 4) / 10, 0), 1)
  const elevation = THREE_DEG(16 + t * 58)
  const azimuth = THREE_DEG(38)
  const r = 120
  return [
    r * Math.cos(elevation) * Math.sin(azimuth),
    r * Math.sin(elevation),
    r * Math.cos(elevation) * Math.cos(azimuth)
  ]
}

function THREE_DEG(deg) {
  return (deg * Math.PI) / 180
}
