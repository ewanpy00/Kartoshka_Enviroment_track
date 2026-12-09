import { SCENARIOS } from '../core/constants'
import './ControlPanel.css'

export default function ControlPanel({ scenario, onScenarioChange }) {
  const handleChange = (field, value) => {
    onScenarioChange({
      ...scenario,
      [field]: Number(value)
    })
  }

  return (
    <div className="control-panel card">
      <h2>Scenario Controls</h2>
      <p className="subtitle">Adjust parameters to test the control logic</p>

      <div className="control-group">
        <label htmlFor="well-salinity">Well Water Salinity</label>
        <div className="slider-container">
          <input
            id="well-salinity"
            type="range"
            min={SCENARIOS.wellSalinity.min}
            max={SCENARIOS.wellSalinity.max}
            value={scenario.wellSalinity}
            onChange={(e) => handleChange('wellSalinity', e.target.value)}
            className="slider"
          />
          <span className="value">{scenario.wellSalinity} ppm</span>
        </div>
        <div className="range-labels">
          <span>{SCENARIOS.wellSalinity.min}</span>
          <span>{SCENARIOS.wellSalinity.max}</span>
        </div>
      </div>

      <div className="control-group">
        <label htmlFor="sun-hours">Sun Hours Today</label>
        <div className="slider-container">
          <input
            id="sun-hours"
            type="range"
            min={SCENARIOS.sunHours.min}
            max={SCENARIOS.sunHours.max}
            value={scenario.sunHours}
            onChange={(e) => handleChange('sunHours', e.target.value)}
            className="slider"
          />
          <span className="value">{scenario.sunHours} h</span>
        </div>
        <div className="range-labels">
          <span>{SCENARIOS.sunHours.min}</span>
          <span>{SCENARIOS.sunHours.max}</span>
        </div>
      </div>

      <div className="control-group">
        <label htmlFor="farm-count">Number of Farms</label>
        <div className="slider-container">
          <input
            id="farm-count"
            type="range"
            min={SCENARIOS.farmCount.min}
            max={SCENARIOS.farmCount.max}
            value={scenario.farmCount}
            onChange={(e) => handleChange('farmCount', e.target.value)}
            className="slider"
          />
          <span className="value">{scenario.farmCount} farm{scenario.farmCount !== 1 ? 's' : ''}</span>
        </div>
        <div className="range-labels">
          <span>{SCENARIOS.farmCount.min}</span>
          <span>{SCENARIOS.farmCount.max}</span>
        </div>
      </div>

      <div className="scenario-info">
        <p>
          Simulating <strong>{scenario.farmCount} farm{scenario.farmCount !== 1 ? 's' : ''}</strong> with
          well water at <strong>{scenario.wellSalinity} ppm</strong> on a day with
          <strong> {scenario.sunHours} sun hours</strong>
        </p>
      </div>
    </div>
  )
}
