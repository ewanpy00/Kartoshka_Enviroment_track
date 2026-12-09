import { useState, useEffect } from 'react'
import ControlEngine from '../core/controlEngine'
import Dashboard from '../dashboard/Dashboard'
import { SCENARIOS } from '../core/constants'
import './SimulatorPhase.css'

/**
 * Phase 1: Simulator Adapter
 * Connects Dashboard → Core Logic → 3D Visualization
 * No real hardware, everything runs in JavaScript
 */
export default function SimulatorPhase() {
  const [engine] = useState(() => new ControlEngine())
  const [scenario, setScenario] = useState({
    wellSalinity: SCENARIOS.wellSalinity.default,
    sunHours: 10,
    farmCount: 1
  })

  const [controlState, setControlState] = useState({
    pumps: {},
    reasoning: []
  })

  const [revenue, setRevenue] = useState({})
  const [soilHealth, setSoilHealth] = useState({})

  // Run control logic whenever scenario changes
  useEffect(() => {
    const isNight = false // Could add time of day simulation
    const result = engine.decide(
      scenario.wellSalinity,
      scenario.sunHours,
      scenario.farmCount,
      isNight
    )

    setControlState({
      pumps: result.pumps,
      reasoning: result.reasoning
    })

    // Calculate business metrics
    const rev = engine.calculateRevenue(
      scenario.farmCount,
      scenario.wellSalinity,
      scenario.sunHours
    )
    setRevenue(rev)

    // Calculate soil health
    const soil = engine.calculateSoilHealth(
      scenario.farmCount,
      365,
      scenario.wellSalinity
    )
    setSoilHealth(soil)
  }, [scenario, engine])

  return (
    <div className="simulator-phase">
      <Dashboard
        wellSalinity={scenario.wellSalinity}
        onScenarioChange={setScenario}
        reasoning={controlState.reasoning}
        pumpStatus={controlState.pumps}
        revenue={revenue}
        soilHealth={soilHealth}
      />

      <div className="simulator-info">
        <p>
          <strong>Phase 1: Simulator Mode</strong> — All logic runs locally in your browser. No Arduino connection needed.
          Adjust the scenario controls on the left to test how the system responds to different conditions.
        </p>
      </div>
    </div>
  )
}
