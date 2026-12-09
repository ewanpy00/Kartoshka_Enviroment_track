import { Mountain, Sprout, Shell, Sun, Coins, TrendingUp } from 'lucide-react'
import { ControlEngine } from '../core/controlEngine'
import { FARM_DATA } from '../core/constants'
import './MetricsPanel.css'

const ICON = { size: 28, strokeWidth: 1.75 }

export default function MetricsPanel({ wellSalinity, farmCount, sunHours, revenue, soilHealth, pumpStatus }) {
  const engine = new ControlEngine()

  // Calculate metrics
  const dailyRevenue = engine.calculateRevenue(farmCount, wellSalinity, sunHours)
  const soil = engine.calculateSoilHealth(farmCount, 365, wellSalinity)
  const saltRemoved = farmCount * FARM_DATA.soilSaltRemovalPerFarm

  return (
    <div className="metrics-panel">
      <h2>Impact Metrics (Daily)</h2>

      <div className="metrics-grid">
        <div className="metric">
          <div className="metric-icon" style={{ color: 'var(--success)' }}>
            <Mountain {...ICON} />
          </div>
          <div className="metric-value" style={{ color: 'var(--success)' }}>
            {saltRemoved} kg
          </div>
          <div className="metric-label">Soil Salt Removed</div>
          <div className="metric-note">Prevents soil damage</div>
        </div>

        <div className="metric">
          <div className="metric-icon" style={{ color: 'var(--accent)' }}>
            <Sprout {...ICON} />
          </div>
          <div className="metric-value" style={{ color: 'var(--accent)' }}>
            {dailyRevenue.salicornia.toFixed(0)} AED
          </div>
          <div className="metric-label">Salicornia</div>
          <div className="metric-note">
            {(farmCount * FARM_DATA.dailySalicorniaYield).toFixed(1)} kg @ {FARM_DATA.salicorniaPrice} AED/kg
          </div>
        </div>

        <div className="metric">
          <div className="metric-icon" style={{ color: 'var(--accent)' }}>
            <Shell {...ICON} />
          </div>
          <div className="metric-value" style={{ color: 'var(--accent)' }}>
            {dailyRevenue.shrimp.toFixed(0)} AED
          </div>
          <div className="metric-label">Brine Shrimp</div>
          <div className="metric-note">
            {(farmCount * FARM_DATA.dailyShrimpYield).toFixed(1)} kg @ {FARM_DATA.shrimpPrice} AED/kg
          </div>
        </div>

        <div className="metric">
          <div className="metric-icon" style={{ color: 'var(--accent)' }}>
            <Sun {...ICON} />
          </div>
          <div className="metric-value" style={{ color: 'var(--accent)' }}>
            {dailyRevenue.salt.toFixed(0)} AED
          </div>
          <div className="metric-label">Solar Salt</div>
          <div className="metric-note">
            {engine.calculateSaltYield(wellSalinity, sunHours, farmCount).toFixed(1)} kg
          </div>
        </div>

        <div className="metric highlight">
          <div className="metric-icon" style={{ color: 'var(--warning)' }}>
            <Coins {...ICON} />
          </div>
          <div className="metric-value" style={{ color: 'var(--warning)' }}>
            {dailyRevenue.total.toFixed(0)} AED
          </div>
          <div className="metric-label">Total Daily Revenue</div>
          <div className="metric-note">All products combined</div>
        </div>

        <div className="metric highlight">
          <div className="metric-icon" style={{ color: 'var(--terracotta)' }}>
            <TrendingUp {...ICON} />
          </div>
          <div className="metric-value">
            {(dailyRevenue.total * 365).toFixed(0)} AED
          </div>
          <div className="metric-label">Annual Revenue (1 farm)</div>
          <div className="metric-note">Scales with farm count</div>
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
