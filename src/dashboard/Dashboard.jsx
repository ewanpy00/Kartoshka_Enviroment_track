import { useState, useEffect } from 'react'
import MetricsPanel from './MetricsPanel'
import ControlPanel from './ControlPanel'
import SalinityGraph from './SalinityGraph'
import LogPanel from './LogPanel'
import FarmSimulator from '../visualization/FarmSimulator'
import { SCENARIOS } from '../core/constants'
import './Dashboard.css'

/**
 * Shared Dashboard - Used by all phases
 * Displays metrics, controls, graphs, and decision reasoning
 * Phase-agnostic: receives data from phase adapters
 */
export default function Dashboard({
  wellSalinity = SCENARIOS.wellSalinity.default,
  onScenarioChange = () => {},
  reasoning = [],
  pumpStatus = {},
  revenue = {},
  soilHealth = {}
}) {
  const [scenario, setScenario] = useState({
    wellSalinity: wellSalinity,
    sunHours: 10,
    farmCount: 1
  })

  const [history, setHistory] = useState([
    { time: 0, well: 600, palms: 660, salicornia: 780, shrimp: 960 }
  ])

  useEffect(() => {
    onScenarioChange(scenario)
  }, [scenario])

  // Simulate data updates (will be replaced by real data in phases 2 & 3)
  useEffect(() => {
    const interval = setInterval(() => {
      setHistory(prev => {
        const lastPoint = prev[prev.length - 1]
        const newPoint = {
          time: lastPoint.time + 1,
          well: scenario.wellSalinity + (Math.random() - 0.5) * 20,
          palms: scenario.wellSalinity * 1.1 + (Math.random() - 0.5) * 20,
          salicornia: scenario.wellSalinity * 1.3 + (Math.random() - 0.5) * 30,
          shrimp: scenario.wellSalinity * 1.6 + (Math.random() - 0.5) * 40
        }
        return [...prev.slice(-29), newPoint] // Keep last 30 points
      })
    }, 2000)

    return () => clearInterval(interval)
  }, [scenario.wellSalinity])

  return (
    <div className="dashboard">
      <ControlPanel
        scenario={scenario}
        onScenarioChange={setScenario}
      />

      <div className="simulator-container">
        <FarmSimulator
          wellSalinity={scenario.wellSalinity}
          pumpStatus={pumpStatus}
          sunHours={scenario.sunHours}
          farmCount={scenario.farmCount}
        />
      </div>

      <MetricsPanel
        wellSalinity={scenario.wellSalinity}
        farmCount={scenario.farmCount}
        sunHours={scenario.sunHours}
        revenue={revenue}
        soilHealth={soilHealth}
        pumpStatus={pumpStatus}
      />

      <SalinityGraph history={history} />
      <LogPanel reasoning={reasoning} pumpStatus={pumpStatus} />
    </div>
  )
}
