import { useEffect } from 'react'
import { LineChart, Globe2 } from 'lucide-react'
import ControlPanel from './ControlPanel'
import FarmSimulator from '../visualization/FarmSimulator'
import { useScenario } from '../core/ScenarioContext'
import './Dashboard.css'

/**
 * Shared Dashboard - Used by all phases
 * Displays metrics, controls, graphs, and decision reasoning
 * Phase-agnostic: receives data from phase adapters
 */
export default function Dashboard({
  onScenarioChange = () => {},
  reasoning = [],
  pumpStatus = {},
  revenue = {},
  soilHealth = {},
  stageSalinity = null,
  onNavigate = null
}) {
  // Scenario and history live in ScenarioContext so this page and the Data
  // page can never show different numbers.
  const { scenario, setScenario } = useScenario()

  useEffect(() => {
    onScenarioChange(scenario)
  }, [scenario])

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
            id: 'data',
            label: 'Data',
            icon: <LineChart size={15} strokeWidth={2} />,
            onSelect: () => onNavigate?.('data')
          },
          {
            id: 'scale',
            label: 'At Scale',
            icon: <Globe2 size={15} strokeWidth={2} />,
            onSelect: () => onNavigate?.('scale')
          }
        ]}
      />

    </div>
  )
}
