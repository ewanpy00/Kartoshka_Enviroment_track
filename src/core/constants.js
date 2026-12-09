// Salinity thresholds (ppm - parts per million)
export const SALINITY_THRESHOLDS = {
  well: { min: 500, max: 700 },           // Fresh well water
  palms: { min: 800, max: 1000 },         // Palm runoff
  salicornia: { min: 1200, max: 1500 },   // Salicornia fields
  shrimp: { min: 1500, max: 1800 },       // Brine shrimp ponds
  salt: { min: 1800, max: 2500 }          // Salt evaporation
}

// Control decisions based on salinity
export const CONTROL_RULES = {
  palmsFresh: 500,          // Trigger palm watering if below this
  palmsToSalicornia: 800,   // Send runoff to Salicornia if above this
  salicorniaToShrimp: 1200, // Send brine to shrimp if above this
  shrimpToSalt: 1500,       // Send brine to salt trays if above this
  flushSoilAt: 2200         // Flush soil salt at night if above this
}

// Farm data (economics)
export const FARM_DATA = {
  salicorniaPrice: 5,       // AED per kg
  shrimpPrice: 25,          // AED per kg
  saltPrice: 2,             // AED per kg
  dailySalicorniaYield: 10, // kg per farm
  dailyShrimpYield: 2,      // kg per farm
  dailySaltYield: 5,        // kg per farm shared between farms
  soilSaltRemovalPerFarm: 50 // kg salt removed per day
}

// Scenario parameters
export const SCENARIOS = {
  // Range must span the CONTROL_RULES thresholds (500 / 800 / 1200 / 1500 /
  // 2200) or most pumps can never switch on. The old 400-800 cap made four of
  // the five stages unreachable at any slider position.
  wellSalinity: { min: 400, max: 2500, default: 950 },
  sunHours: { min: 4, max: 14, default: 10 },
  farmCount: { min: 1, max: 20, default: 3 }
}

// Impact calculations
export const IMPACT = {
  soilSaltRemovalPerDay: (farms) => farms * FARM_DATA.soilSaltRemovalPerFarm,
  salicorniaRevenuePerDay: (farms) => farms * FARM_DATA.dailySalicorniaYield * FARM_DATA.salicorniaPrice,
  shrimpRevenuePerDay: (farms) => farms * FARM_DATA.dailyShrimpYield * FARM_DATA.shrimpPrice,
  saltRevenuePerDay: (farms) => farms * FARM_DATA.dailySaltYield * FARM_DATA.saltPrice,
  totalRevenuePerDay: (farms) => {
    const sal = farms * FARM_DATA.dailySalicorniaYield * FARM_DATA.salicorniaPrice;
    const shr = farms * FARM_DATA.dailyShrimpYield * FARM_DATA.shrimpPrice;
    const slt = farms * FARM_DATA.dailySaltYield * FARM_DATA.saltPrice;
    return sal + shr + slt;
  }
}
