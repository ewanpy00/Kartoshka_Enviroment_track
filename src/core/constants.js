/**
 * Model constants. See docs/MODEL-DATA.md for the full source table.
 *
 * Each block carries its provenance. Anything tagged UNSOURCED is an estimate
 * and must not be quoted as fact until it has a reference behind it.
 */

/** Standard agronomic approximation. Accurate to roughly ±15%. */
export const PPM_PER_DS = 640
export const toEC = (ppm) => ppm / PPM_PER_DS
export const toPPM = (ec) => ec * PPM_PER_DS

/**
 * Real operating window for each stage, in ppm TDS.
 * SOURCED — docs/MODEL-DATA.md §3–6.
 */
export const SALINITY_THRESHOLDS = {
  // Brackish Abu Dhabi farm groundwater.
  well: { min: 2000, max: 8000 },
  // Date palm: no loss below 4 dS/m, ~50% loss by 10-12 dS/m.
  palms: { min: 2560, max: 7680, threshold: 2560, lossPerDS: 0.036 },
  // Salicornia: optimum 20-30 dS/m, halves by 10 or 50 dS/m.
  salicornia: { min: 12800, max: 19200, lowHalf: 6400, highHalf: 32000 },
  // Artemia: predators below 70 g/L, optimum 80-100, lethal above 250.
  shrimp: { min: 80000, max: 100000, viableFrom: 70000, lethal: 250000 },
  // Halite crystallises at 25 Baume; stop before Mg salts contaminate.
  salt: { min: 260000, max: 300000 }
}

/**
 * Pump thresholds, in ppm of the water being moved.
 * Derived from SALINITY_THRESHOLDS so the rules cannot drift from the biology.
 */
export const CONTROL_RULES = {
  // Keep irrigating until the water costs more yield than it is worth. Sources
  // put sustained irrigation at 8-12 dS/m as "commercially impractical", which
  // is the ~50% yield point — not the 4 dS/m damage threshold, where a farm
  // with no alternative water would still irrigate and accept the loss.
  palmsFresh: SALINITY_THRESHOLDS.palms.max,
  // Hand drainage on once Salicornia does better with it than the palms do.
  palmsToSalicornia: SALINITY_THRESHOLDS.salicornia.lowHalf,
  // Artemia cannot hold a pond below this.
  salicorniaToShrimp: SALINITY_THRESHOLDS.shrimp.viableFrom,
  // Salt only crystallises once the brine is saturated.
  shrimpToSalt: SALINITY_THRESHOLDS.salt.min,
  // Leach the root zone when soil water passes the palm damage threshold.
  flushSoilAt: SALINITY_THRESHOLDS.palms.threshold
}

/**
 * How much each stage concentrates the water passing through it.
 *
 * Replaces the old fixed multipliers (x1.1 - x2.0), which could never reach
 * the salinity Artemia or halite need. Concentration here is evaporative: the
 * stage removes water and leaves the salt behind, so the factor is
 * (volume in / volume out). Calibrated so a 5,000 ppm well at 10 sun hours
 * lands every stage inside its sourced window.
 *
 * UNSOURCED calibration — the shape is physical, the exact factors are tuned.
 */
export const CONCENTRATION = {
  palms: 2.6, // leaching fraction ~0.38; drainage is this much saltier
  salicornia: 6.0, // halophyte transpiration plus open-bed evaporation
  shrimp: 3.4, // shallow pond evaporation up to saturation
  // Sun hours scale evaporation. 10 h is the reference day.
  sunReference: 10,
  sunExponent: 0.6
}

/**
 * Yields and prices.
 *
 * Salicornia is derived from a measured field result; the rest are estimates.
 */
export const FARM_DATA = {
  // SOURCED: ICBA measured 23.7 t/ha fresh shoots on aquaculture effluent.
  salicorniaYieldPerHaYear: 23700, // kg/ha/year
  salicorniaPlotHa: 0.15, // UNSOURCED: assumed pilot plot
  // UNSOURCED: Artemia cyst yields are ~50 kg/ha/season, but this models
  // harvested biomass, which is a different (and larger) number.
  dailyShrimpYield: 2, // kg per farm per day
  // UNSOURCED: depends on pan area and evaporation rate.
  dailySaltYield: 5, // kg per farm per day at reference conditions
  // UNSOURCED: depends on leaching fraction, soil type, irrigation volume.
  soilSaltRemovalPerFarm: 50, // kg per farm per flush

  // SOURCED but contested — see docs/MODEL-DATA.md §7. UAE retail for imported
  // sea asparagus is ~120 AED/kg; farmgate is typically 15-40% of retail.
  // 5 AED/kg is feed grade. Switch to foodGrade for the import-substitution case.
  salicorniaPrice: 5, // AED/kg, feed grade
  salicorniaPriceFoodGrade: 30, // AED/kg, conservative farmgate estimate
  shrimpPrice: 25, // UNSOURCED
  saltPrice: 2 // UNSOURCED
}

/** Derived so the daily figure always matches the sourced annual yield. */
FARM_DATA.dailySalicorniaYield =
  (FARM_DATA.salicorniaYieldPerHaYear * FARM_DATA.salicorniaPlotHa) / 365

// Scenario parameters
export const SCENARIOS = {
  // Brackish farm groundwater. SOURCED: 2,000-8,000 ppm typical, up to 16,100
  // in the eastern district. Downstream stages concentrate from here.
  wellSalinity: { min: 2000, max: 16000, default: 5000 },
  sunHours: { min: 4, max: 14, default: 10 },
  farmCount: { min: 1, max: 20, default: 3 }
}

// Impact calculations
export const IMPACT = {
  soilSaltRemovalPerDay: (farms) => farms * FARM_DATA.soilSaltRemovalPerFarm
}
