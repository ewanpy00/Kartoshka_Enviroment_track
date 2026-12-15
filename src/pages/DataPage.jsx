import { Activity } from 'lucide-react'
import SalinityGraph from '../dashboard/SalinityGraph'
import LogPanel from '../dashboard/LogPanel'
import MetricsPanel from '../dashboard/MetricsPanel'
import { useScenario } from '../core/ScenarioContext'
import './DataPage.css'

const fmt = (n) => Math.round(n).toLocaleString('en-US')

/**
 * The numbers behind the simulation, in one place.
 *
 * These panels used to be hidden in a drawer on the dashboard, competing with
 * the 3D view. Here they have room, and they read from the same scenario the
 * simulator is set to, so the two can never disagree.
 */
export default function DataPage() {
  const { scenario, pumps, reasoning, revenue, soilHealth, history } = useScenario()

  return (
    <main className="app-main data-page">
      <header className="data-head">
        <span className="data-eyebrow">
          <Activity size={14} strokeWidth={2.5} /> Live model
        </span>
        <h2>The numbers behind the farm</h2>
        <p>
          Everything here is computed by the same control engine driving the
          simulation — {fmt(scenario.wellSalinity)} ppm well water,{' '}
          {scenario.sunHours} sun hours, {scenario.farmCount}{' '}
          {scenario.farmCount === 1 ? 'farm' : 'farms'}. Change the scenario on
          the Simulation page and these move with it.
        </p>
      </header>

      <div className="data-grid">
        <SalinityGraph history={history} />
        <LogPanel reasoning={reasoning} pumpStatus={pumps} />
      </div>

      <MetricsPanel
        wellSalinity={scenario.wellSalinity}
        farmCount={scenario.farmCount}
        sunHours={scenario.sunHours}
        revenue={revenue}
        soilHealth={soilHealth}
        pumpStatus={pumps}
      />
    </main>
  )
}
