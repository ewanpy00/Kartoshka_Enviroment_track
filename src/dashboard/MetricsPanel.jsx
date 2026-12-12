import { MountainsIcon, PlantIcon, ShrimpIcon, SolarPanelIcon, CoinsIcon, TrendUpIcon } from '@phosphor-icons/react'
import { ControlEngine } from '../core/controlEngine'
import { FARM_DATA, CONTROL_RULES } from '../core/constants'
import './MetricsPanel.css'

const ICON = { size: 28, weight: 'regular' }

// Same hues as the stations: soil, salicornia, shrimp, salt.
const SOIL = '#a16207'
const SALICORNIA = '#4d7c0f'
const SHRIMP = '#e36b2c'
const SALT = '#b45309'
const COINS = '#d97706'
const YEAR = '#0f766e'

export default function MetricsPanel({ wellSalinity, farmCount, sunHours, revenue, soilHealth, pumpStatus }) {
  const engine = new ControlEngine()

  // Calculate metrics
  const dailyRevenue = engine.calculateRevenue(farmCount, wellSalinity, sunHours)
  const soil = engine.calculateSoilHealth(farmCount, 365, wellSalinity)
  // Only counts what the controller actually flushes tonight.
  const flushRan = !!pumpStatus?.flushSoil
  const saltRemoved = engine.soilSaltRemoved(farmCount, flushRan)

  return (
    <div className="metrics-panel">
      <h2>Impact Metrics (Daily)</h2>

      <div className="metrics-grid">
        <div className="metric" style={{ '--metric': SOIL }}>
          <div className="metric-icon" style={{ color: SOIL }}>
            <MountainsIcon {...ICON} color={SOIL} />
          </div>
          <div
            className="metric-value"
            style={{ color: flushRan ? SOIL : 'var(--text-muted)' }}
          >
            {saltRemoved} kg
          </div>
          <div className="metric-label">Soil Salt Removed</div>
          <div className="metric-note">
            {flushRan
              ? 'Night flush running — prevents soil damage'
              : `No flush tonight (needs > ${CONTROL_RULES.flushSoilAt.toLocaleString()} ppm)`}
          </div>
        </div>

        <div className="metric" style={{ '--metric': SALICORNIA }}>
          <div className="metric-icon" style={{ color: SALICORNIA }}>
            <PlantIcon {...ICON} color={SALICORNIA} />
          </div>
          <div className="metric-value" style={{ color: SALICORNIA }}>
            {dailyRevenue.salicornia.toFixed(0)} AED
          </div>
          <div className="metric-label">Salicornia</div>
          <div className="metric-note">
            {dailyRevenue.salicorniaKg.toFixed(1)} kg @ {FARM_DATA.salicorniaPrice} AED/kg
          </div>
        </div>

        <div className="metric" style={{ '--metric': SHRIMP }}>
          <div className="metric-icon" style={{ color: SHRIMP }}>
            <ShrimpIcon {...ICON} color={SHRIMP} />
          </div>
          <div className="metric-value" style={{ color: SHRIMP }}>
            {dailyRevenue.shrimp.toFixed(0)} AED
          </div>
          <div className="metric-label">Brine Shrimp</div>
          <div className="metric-note">
            {dailyRevenue.shrimpKg.toFixed(1)} kg @ {FARM_DATA.shrimpPrice} AED/kg
          </div>
        </div>

        <div className="metric" style={{ '--metric': SALT }}>
          <div className="metric-icon" style={{ color: SALT }}>
            <SolarPanelIcon {...ICON} color={SALT} />
          </div>
          <div className="metric-value" style={{ color: SALT }}>
            {dailyRevenue.salt.toFixed(0)} AED
          </div>
          <div className="metric-label">Solar Salt</div>
          <div className="metric-note">
            {dailyRevenue.saltKg.toFixed(1)} kg
          </div>
        </div>

        <div className="metric highlight" style={{ '--metric': COINS }}>
          <div className="metric-icon" style={{ color: COINS }}>
            <CoinsIcon {...ICON} color={COINS} />
          </div>
          <div className="metric-value" style={{ color: COINS }}>
            {dailyRevenue.total.toFixed(0)} AED
          </div>
          <div className="metric-label">Total Daily Revenue</div>
          <div className="metric-note">All products combined</div>
        </div>

        <div className="metric highlight" style={{ '--metric': YEAR }}>
          <div className="metric-icon" style={{ color: YEAR }}>
            <TrendUpIcon {...ICON} color={YEAR} />
          </div>
          <div className="metric-value" style={{ color: YEAR }}>
            {(dailyRevenue.total * 365).toFixed(0)} AED
          </div>
          <div className="metric-label">
            Annual Revenue ({farmCount} farm{farmCount === 1 ? '' : 's'})
          </div>
          <div className="metric-note">Daily total × 365</div>
        </div>
      </div>

      <div className="pump-status">
        <h3>Current Pump Status</h3>
        <div className="pumps-grid">
          <div className={`pump-indicator ${pumpStatus?.wellToPalms ? 'active' : 'inactive'}`}>
            <div className="pump-dot"></div>
            <span>Well → Palms</span>
          </div>
          <div className={`pump-indicator ${pumpStatus?.palmsToSalicornia ? 'active' : 'inactive'}`}>
            <div className="pump-dot"></div>
            <span>Palms → Salicornia</span>
          </div>
          <div className={`pump-indicator ${pumpStatus?.salicorniaToShrimp ? 'active' : 'inactive'}`}>
            <div className="pump-dot"></div>
            <span>Salicornia → Shrimp</span>
          </div>
          <div className={`pump-indicator ${pumpStatus?.shrimpToSalt ? 'active' : 'inactive'}`}>
            <div className="pump-dot"></div>
            <span>Shrimp → Salt</span>
          </div>
          <div className={`pump-indicator ${pumpStatus?.flushSoil ? 'active' : 'inactive'}`}>
            <div className="pump-dot"></div>
            <span>Soil Flush</span>
          </div>
        </div>
      </div>
    </div>
  )
}
