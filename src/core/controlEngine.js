import { CONTROL_RULES, FARM_DATA, CONCENTRATION, SALINITY_THRESHOLDS } from './constants.js'
import { palmYield, salicorniaYield, shrimpYield, saltYield, diagnose } from './doseResponse.js'

/**
 * Closed-loop control logic.
 *
 * Phase-agnostic and side-effect free: the same algorithm runs the simulator,
 * and ports to C for the Arduino. Inputs are sensor-shaped (salinity in ppm,
 * sun hours, farm count), outputs are pump states plus reasoning.
 *
 * Salinity model: each stage concentrates the water passing through it by
 * evaporation, scaled by the day's sun hours. See docs/MODEL-DATA.md.
 */
export class ControlEngine {
  constructor() {
    this.state = {
      pumps: {
        wellToPalms: false,
        palmsToSalicornia: false,
        salicorniaToShrimp: false,
        shrimpToSalt: false,
        flushSoil: false
      },
      reasoning: []
    }
  }

  /** Evaporation scales with sun hours; 10 h is the reference day. */
  sunFactor(sunHours) {
    const ratio = Math.max(sunHours, 1) / CONCENTRATION.sunReference
    return Math.pow(ratio, CONCENTRATION.sunExponent)
  }

  /**
   * Salinity at each stage, in ppm.
   *
   * Water is removed at each step and the salt stays behind, so concentration
   * compounds. A 5,000 ppm well on a 10-hour day lands every stage inside its
   * published window — see SALINITY_THRESHOLDS.
   */
  stageSalinity(wellSalinity, sunHours = CONCENTRATION.sunReference) {
    const s = this.sunFactor(sunHours)
    // Each stage's drainage, concentrated by the water it evaporated.
    const palmDrainage = wellSalinity * CONCENTRATION.palms * s
    const salicorniaBrine = palmDrainage * CONCENTRATION.salicornia * s
    const shrimpBrine = salicorniaBrine * CONCENTRATION.shrimp * s

    // Keyed by what each stage RECEIVES, which is what its organisms
    // experience and what the zone labels display.
    return {
      well: wellSalinity,
      palms: wellSalinity, // palms are irrigated from the well
      salicornia: palmDrainage,
      shrimp: salicorniaBrine,
      salt: shrimpBrine,
      soil: wellSalinity * 0.5 // leachate once the root zone is flushed
    }
  }

  /**
   * Decide pump states for the current conditions.
   *
   * @param {number} wellSalinity - Well water salinity (ppm)
   * @param {number} sunHours - Sun hours today (drives evaporation)
   * @param {number} farmCount - Farms sharing the loop
   * @param {boolean} isNight - Evaluate tonight's soil flush
   */
  decide(wellSalinity, sunHours = 10, farmCount = 1, isNight = false) {
    this.state.reasoning = []
    const pumps = { ...this.state.pumps }
    const stage = this.stageSalinity(wellSalinity, sunHours)
    const r = (ppm) => Math.round(ppm)

    // Rule 1: well -> palms. Irrigate while the water is below the damage
    // threshold; above it every dS/m costs yield.
    if (wellSalinity <= CONTROL_RULES.palmsFresh) {
      pumps.wellToPalms = true
      this.state.reasoning.push(`✓ Well water: ${diagnose('palms', wellSalinity)} → water palms`)
    } else {
      pumps.wellToPalms = false
      this.state.reasoning.push(`✗ Well water: ${diagnose('palms', wellSalinity)} → hold off palms`)
    }

    // Rule 2: palm drainage -> Salicornia, once it is saline enough to be
    // worth more to the halophyte than to the palms.
    if (stage.salicornia >= CONTROL_RULES.palmsToSalicornia) {
      pumps.palmsToSalicornia = true
      this.state.reasoning.push(
        `✓ Palm drainage at ${r(stage.salicornia)} ppm → Salicornia (${diagnose('salicornia', stage.salicornia)})`
      )
    } else {
      pumps.palmsToSalicornia = false
      this.state.reasoning.push(
        `✗ Palm drainage at ${r(stage.salicornia)} ppm is still too fresh to hand on`
      )
    }

    // Rule 3: Salicornia brine -> shrimp. Artemia cannot hold a pond below
    // 70 g/L, so this is a hard gate rather than a preference.
    if (stage.shrimp >= CONTROL_RULES.salicorniaToShrimp) {
      pumps.salicorniaToShrimp = true
      this.state.reasoning.push(
        `✓ Salicornia brine: ${diagnose('shrimp', stage.shrimp)} → shrimp basin`
      )
    } else {
      pumps.salicorniaToShrimp = false
      this.state.reasoning.push(`✗ Salicornia brine: ${diagnose('shrimp', stage.shrimp)}`)
    }

    // Rule 4: shrimp brine -> salt pans, only once saturated.
    if (stage.salt >= CONTROL_RULES.shrimpToSalt) {
      pumps.shrimpToSalt = true
      const kg = this.saltKg(stage.salt, sunHours, farmCount)
      this.state.reasoning.push(
        `✓ Shrimp brine: ${diagnose('salt', stage.salt)} → salt pans (+${kg.toFixed(1)} kg/day)`
      )
    } else {
      pumps.shrimpToSalt = false
      this.state.reasoning.push(`✗ Shrimp brine: ${diagnose('salt', stage.salt)}`)
    }

    // Rule 5: leach the root zone at night once soil water passes the palm
    // damage threshold.
    if (isNight && wellSalinity > CONTROL_RULES.flushSoilAt) {
      pumps.flushSoil = true
      const removed = farmCount * FARM_DATA.soilSaltRemovalPerFarm
      this.state.reasoning.push(`✓ Night flush: ${removed} kg salt leached from the root zone`)
    } else {
      pumps.flushSoil = false
      this.state.reasoning.push(
        isNight
          ? `✗ No flush needed — well water is below ${CONTROL_RULES.flushSoilAt} ppm`
          : `✗ Flush runs at night only`
      )
    }

    this.state.pumps = pumps
    return { pumps, reasoning: this.state.reasoning, salinity: stage }
  }

  /** Saleable salt. Zero until the brine saturates, then scales with sun. */
  saltKg(brineSalinity, sunHours, farmCount) {
    return (
      FARM_DATA.dailySaltYield *
      farmCount *
      saltYield(brineSalinity) *
      this.sunFactor(sunHours)
    )
  }

  /**
   * Daily revenue. Every product is now gated by its own dose-response curve,
   * so the water-content control actually drives the economics.
   *
   * NOTE: gross product value, not profit — no costs are modelled yet.
   */
  calculateRevenue(farmCount, wellSalinity, sunHours, options = {}) {
    const stage = this.stageSalinity(wellSalinity, sunHours)

    const salicorniaKg =
      farmCount * FARM_DATA.dailySalicorniaYield * salicorniaYield(stage.salicornia)
    const shrimpKg = farmCount * FARM_DATA.dailyShrimpYield * shrimpYield(stage.shrimp)
    const saltKgVal = this.saltKg(stage.salt, sunHours, farmCount)

    const salicorniaRate = options.foodGrade
      ? FARM_DATA.salicorniaPriceFoodGrade
      : FARM_DATA.salicorniaPrice

    const salicornia = salicorniaKg * salicorniaRate
    const shrimp = shrimpKg * FARM_DATA.shrimpPrice
    const salt = saltKgVal * FARM_DATA.saltPrice

    return {
      salicornia,
      shrimp,
      salt,
      salicorniaKg,
      shrimpKg,
      saltKg: saltKgVal,
      total: salicornia + shrimp + salt,
      // Performance of each stage, for the UI to explain a low number.
      response: {
        palms: palmYield(stage.palms),
        salicornia: salicorniaYield(stage.salicornia),
        shrimp: shrimpYield(stage.shrimp),
        salt: saltYield(stage.salt)
      }
    }
  }

  /** Salt actually lifted out of the soil today. Zero if no flush ran. */
  soilSaltRemoved(farmCount, flushRan) {
    return flushRan ? farmCount * FARM_DATA.soilSaltRemovalPerFarm : 0
  }

  calculateSoilHealth(farmCount, days, wellSalinity) {
    const saltRemoved = farmCount * FARM_DATA.soilSaltRemovalPerFarm * days
    const saltAdded = wellSalinity * 0.1 * farmCount * days
    return {
      saltRemoved,
      saltAdded,
      netRemoved: Math.max(0, saltRemoved - saltAdded)
    }
  }

  getState() {
    return { pumps: this.state.pumps, reasoning: this.state.reasoning }
  }
}

export default ControlEngine
