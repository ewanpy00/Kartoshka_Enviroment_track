import { useState, useEffect } from 'react'
import { LineChart, Activity } from 'lucide-react'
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
  soilHealth = {},
  stageSalinity = null,
  onNavigate = null
}) {
  const [scenario, setScenario] = useState({
    wellSalinity: wellSalinity,
    sunHours: 10,
    farmCount: 1
  })

  const [history, setHistory] = useState([])
  const [detail, setDetail] = useState(null)

  useEffect(() => {
    onScenarioChange(scenario)
  }, [scenario])

  /**
   * Record of what the control engine actually computed, one point per tick.
   *
   * This used to synthesise points with Math.random() around fixed multipliers,
   * which looked like live telemetry but was invented. Now it logs the real
   * stage salinities, so the lines only move when the scenario moves.
   * Each line is the water leaving that stage, which is what the next stage receives.
   */
  useEffect(() => {
    const record = () =>
      setHistory((prev) => {
        const stages = stageSalinity || {
          well: scenario.wellSalinity,
          palms: scenario.wellSalinity * 1.1,
          salicornia: Math.min(scenario.wellSalinity * 1.3, 1800),
          shrimp: Math.min(scenario.wellSalinity * 1.6, 2400)
        }
        const next = {
          time: prev.length ? prev[prev.length - 1].time + 1 : 0,
          well: stages.well,
          // Water leaving each stage, so palm runoff is not a copy of the well.
          palms: stages.salicornia,
          salicornia: stages.shrimp,
          shrimp: stages.salt ?? stages.shrimp
        }
        return [...prev.slice(-29), next] // keep last 30 points
      })

    record() // log the change immediately, not one tick later
    const interval = setInterval(record, 2000)
    return () => clearInterval(interval)
  }, [scenario.wellSalinity, stageSalinity])

  // The simulator is the page. Everything that used to sit beside it in its
  // own card is now either an overlay on the stage or behind a section link,
  // so a judge sees the idea rather than a wall of panels.
  return (
    <div className="stage">
      <FarmSimulator
        wellSalinity={scenario.wellSalinity}
        pumpStatus={pumpStatus}
        sunHours={scenario.sunHours}
        farmCount={scenario.farmCount}
        stageSalinity={stageSalinity}
        response={revenue?.response}
        revenue={revenue}
        controls={<ControlPanel scenario={scenario} onScenarioChange={setScenario} />}
        links={[
          {
            id: 'analytics',
            label: 'Analytics',
            icon: <LineChart size={15} strokeWidth={2} />,
            onSelect: () => onNavigate?.('analytics')
          },
          {
            id: 'data',
            label: 'Live data',
            icon: <Activity size={15} strokeWidth={2} />,
            onSelect: () => setDetail((d) => (d === 'data' ? null : 'data'))
          }
        ]}
      />

      {detail === 'data' && (
        <section className="stage-drawer">
          <button
            type="button"
            className="stage-drawer-close"
            onClick={() => setDetail(null)}
          >
            Hide live data
          </button>
          <div className="stage-drawer-grid">
            <SalinityGraph history={history} />
            <LogPanel reasoning={reasoning} pumpStatus={pumpStatus} />
          </div>
          <MetricsPanel
            wellSalinity={scenario.wellSalinity}
            farmCount={scenario.farmCount}
            sunHours={scenario.sunHours}
            revenue={revenue}
            soilHealth={soilHealth}
            pumpStatus={pumpStatus}
          />
        </section>
      )}
    </div>
  )
}
