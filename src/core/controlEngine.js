import { CONTROL_RULES, FARM_DATA } from './constants.js'

/**
 * Core control engine - runs the salinity decision logic
 * Pure function: salinity input → pump decisions
 * Same algorithm runs everywhere (simulator, Arduino, real farm)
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

  /**
   * Main decision function
   * @param {number} wellSalinity - Current well water salinity (ppm)
   * @param {number} sunHours - Sun hours today (affects evaporation)
   * @param {number} farmCount - Number of farms in the network
   * @param {boolean} isNight - Is it night time? (affects flush decision)
   * @returns {object} - Pump state and reasoning
   */
  decide(wellSalinity, sunHours = 10, farmCount = 1, isNight = false) {
    this.state.reasoning = []
    const pumps = { ...this.state.pumps }

    // Rule 1: Well to Palms
    // Always water palms if well is fresh enough
    if (wellSalinity < CONTROL_RULES.palmsFresh) {
      pumps.wellToPalms = true
      this.state.reasoning.push(`✓ Well water (${wellSalinity} ppm) is fresh → water palms`)
    } else {
      pumps.wellToPalms = false
      this.state.reasoning.push(`✗ Well water (${wellSalinity} ppm) is too salty → stop watering palms`)
    }

    // Rule 2: Palms to Salicornia
    // Send palm runoff to Salicornia fields when salinity rises
    if (wellSalinity > CONTROL_RULES.palmsToSalicornia) {
      pumps.palmsToSalicornia = true
      this.state.reasoning.push(`✓ Palm runoff (${wellSalinity} ppm) is salty → send to Salicornia`)
    } else {
      pumps.palmsToSalicornia = false
      this.state.reasoning.push(`✗ Palm runoff is still fresh → keep in palms`)
    }

    // Rule 3: Salicornia to Shrimp
    // As water gets saltier, move to shrimp ponds
    const salicorniaSalinity = Math.min(wellSalinity * 1.3, 1800) // Salinity rises through each step
    if (salicorniaSalinity > CONTROL_RULES.salicorniaToShrimp) {
      pumps.salicorniaToShrimp = true
      this.state.reasoning.push(`✓ Salicornia brine (${Math.round(salicorniaSalinity)} ppm) is salty → send to shrimp`)
    } else {
      pumps.salicorniaToShrimp = false
    }

    // Rule 4: Shrimp to Salt
    // Saltiest water goes to evaporation trays
    const shrimpSalinity = Math.min(wellSalinity * 1.6, 2400) // Even saltier
    if (shrimpSalinity > CONTROL_RULES.shrimpToSalt) {
      pumps.shrimpToSalt = true
      const saltYield = this.calculateSaltYield(shrimpSalinity, sunHours, farmCount)
      this.state.reasoning.push(`✓ Shrimp brine (${Math.round(shrimpSalinity)} ppm) → salt trays (+${saltYield.toFixed(1)} kg salt/day)`)
    } else {
      pumps.shrimpToSalt = false
    }

    // Rule 5: Flush Soil Salt at Night
    // Prevent salt accumulation in soil
    if (isNight && wellSalinity > CONTROL_RULES.flushSoilAt) {
      pumps.flushSoil = true
      const saltRemoved = farmCount * FARM_DATA.soilSaltRemovalPerFarm
      this.state.reasoning.push(`✓ Night flush: remove ${saltRemoved} kg salt from soil`)
    } else {
      pumps.flushSoil = false
    }

    this.state.pumps = pumps
    return {
      pumps,
      reasoning: this.state.reasoning,
      salinity: {
        well: wellSalinity,
        palms: wellSalinity * 1.1,
        salicornia: salicorniaSalinity,
        shrimp: shrimpSalinity
      }
    }
  }

  /**
   * Calculate salt yield based on brine salinity and sun hours
   */
  calculateSaltYield(salinity, sunHours, farmCount) {
    const baseYield = FARM_DATA.dailySaltYield * farmCount
    const sunMultiplier = Math.max(0.5, sunHours / 10) // More sun = faster evaporation
    const salinityBoost = Math.max(1, salinity / 1800) // Saltier = more salt to harvest
    return baseYield * sunMultiplier * salinityBoost
  }

  /**
   * Calculate daily revenue from all products
   */
  calculateRevenue(farmCount, wellSalinity, sunHours) {
    const salicorniaYield = farmCount * FARM_DATA.dailySalicorniaYield
    const shrimpYield = farmCount * FARM_DATA.dailyShrimpYield
    const saltYield = this.calculateSaltYield(wellSalinity, sunHours, farmCount)

    return {
      salicornia: salicorniaYield * FARM_DATA.salicorniaPrice,
      shrimp: shrimpYield * FARM_DATA.shrimpPrice,
      salt: saltYield * FARM_DATA.saltPrice,
      total: (salicorniaYield * FARM_DATA.salicorniaPrice) +
             (shrimpYield * FARM_DATA.shrimpPrice) +
             (saltYield * FARM_DATA.saltPrice)
    }
  }

  /**
   * Calculate soil health metric
   */
  calculateSoilHealth(farmCount, days, wellSalinity) {
    const saltRemoved = farmCount * FARM_DATA.soilSaltRemovalPerFarm * days
    const saltAdded = wellSalinity * 0.1 * farmCount * days // Rough estimate
    const netSaltRemoved = Math.max(0, saltRemoved - saltAdded)
    return {
      saltRemoved,
      saltAdded,
      netRemoved: netSaltRemoved
    }
  }

  /**
   * Get current state
   */
  getState() {
    return {
      pumps: this.state.pumps,
      reasoning: this.state.reasoning
    }
  }
}

export default ControlEngine
