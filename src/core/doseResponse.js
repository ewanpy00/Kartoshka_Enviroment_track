import { SALINITY_THRESHOLDS as T, toEC } from './constants.js'

/**
 * How well each organism performs at a given water salinity, 0..1.
 *
 * These replace the old model where yields were constants and only salt
 * responded to salinity — which is why moving the water slider changed revenue
 * by 3%. Curves are from docs/MODEL-DATA.md; the shapes are published, the
 * interpolation between published points is linear.
 */

const clamp01 = (n) => Math.min(1, Math.max(0, n))

/** Linear interpolation across a set of (x, y) breakpoints. */
function piecewise(x, points) {
  if (x <= points[0][0]) return points[0][1]
  const last = points[points.length - 1]
  if (x >= last[0]) return last[1]
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i]
    const [x1, y1] = points[i + 1]
    if (x >= x0 && x <= x1) {
      return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0)
    }
  }
  return last[1]
}

/**
 * Date palm. No loss below 4 dS/m, then 3.6% of yield per dS/m above it.
 * SOURCED: Salinity problems and their management in date palm production.
 */
export function palmYield(ppm) {
  const ec = toEC(ppm)
  return clamp01(1 - T.palms.lossPerDS * Math.max(0, ec - toEC(T.palms.threshold)))
}

/**
 * Salicornia. Peaks at 20-30 dS/m and produces roughly half as much biomass at
 * 10 dS/m or above 50 dS/m. SOURCED: MDPI review; ICBA field trials.
 */
export function salicorniaYield(ppm) {
  return clamp01(
    piecewise(ppm, [
      [0, 0.15],
      [T.salicornia.lowHalf, 0.5], // 6,400 ppm — half yield
      [T.salicornia.min, 1.0], // 12,800 ppm — optimum band starts
      [T.salicornia.max, 1.0], // 19,200 ppm — optimum band ends
      [T.salicornia.highHalf, 0.5], // 32,000 ppm — half yield
      [60000, 0]
    ])
  )
}

/**
 * Artemia. Below ~70 g/L predators take the pond, so output is zero rather than
 * merely reduced. Optimum 80-100 g/L, declining to lethal at 250 g/L.
 * SOURCED: FAO Artemia production manual.
 */
export function shrimpYield(ppm) {
  return clamp01(
    piecewise(ppm, [
      [0, 0],
      [T.shrimp.viableFrom, 0], // 70 g/L — nothing below this
      [T.shrimp.min, 1.0], // 80 g/L
      [T.shrimp.max, 1.0], // 100 g/L
      [T.shrimp.lethal, 0] // 250 g/L — lethal
    ])
  )
}

/**
 * Solar salt. Halite does not crystallise until the brine is saturated at
 * ~25 Baume; past 300 g/L magnesium salts start contaminating the harvest, so
 * saleable yield falls off rather than continuing to rise.
 * SOURCED: Sfax salterns study.
 */
export function saltYield(ppm) {
  return clamp01(
    piecewise(ppm, [
      [T.salt.min * 0.85, 0], // not yet saturated
      [T.salt.min, 1.0], // 260 g/L — crystallisation begins
      [T.salt.max, 1.0], // 300 g/L — still clean halite
      [T.salt.max * 1.25, 0.4] // beyond: Mg contamination cuts saleable yield
    ])
  )
}

/** Plain-language reason a stage is underperforming, for the reasoning log. */
export function diagnose(stage, ppm) {
  const ec = Math.round(toEC(ppm))
  switch (stage) {
    case 'palms':
      if (ppm <= T.palms.threshold) return `${ppm} ppm is below the 4 dS/m damage threshold`
      return `${ec} dS/m is above the 4 dS/m threshold — ${Math.round((1 - palmYield(ppm)) * 100)}% yield lost`
    case 'salicornia':
      if (ppm < T.salicornia.lowHalf) return `${ppm} ppm is too fresh — Salicornia wants 12,800-19,200`
      if (ppm > T.salicornia.highHalf) return `${ppm} ppm is past the halophyte's limit`
      return `${ppm} ppm is in the optimum band`
    case 'shrimp':
      if (ppm < T.shrimp.viableFrom)
        return `${Math.round(ppm / 1000)} g/L is below 70 g/L — predators take the pond`
      if (ppm > T.shrimp.lethal) return `${Math.round(ppm / 1000)} g/L is lethal to Artemia`
      return `${Math.round(ppm / 1000)} g/L suits Artemia`
    case 'salt':
      if (ppm < T.salt.min)
        return `${Math.round(ppm / 1000)} g/L is below saturation — no crystals yet`
      if (ppm > T.salt.max) return `past 300 g/L — magnesium salts contaminate the harvest`
      return `saturated at ${Math.round(ppm / 1000)} g/L — halite crystallising`
    default:
      return ''
  }
}
