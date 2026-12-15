import { useMemo } from 'react'
import Dashboard from '../dashboard/Dashboard'
import { useScenario } from '../core/ScenarioContext'
import './SimulatorPhase.css'

const fmt = (n) => Math.round(n).toLocaleString('en-US')

/**
 * Phase 1: Simulator Adapter
 * Connects Dashboard → Core Logic → 3D Visualization
 * No real hardware, everything runs in JavaScript
 */
export default function SimulatorPhase({ onNavigate = null }) {
  const {
    engine, scenario, setScenario, pumps, reasoning,
    revenue, soilHealth, stageSalinity, saltRemovedKg
  } = useScenario()
  const controlState = { pumps, reasoning }

  // Headline figures track the live scenario — they used to be hardcoded and
  // would contradict the dashboard as soon as the farm-count slider moved.
  const hero = useMemo(() => {
    const saltKg = saltRemovedKg
    const daily = revenue.total || 0
    return [
      {
        value: `${fmt(saltKg)} kg`,
        label: 'Salt Removed Daily',
        muted: saltKg === 0,
        note: saltKg === 0 ? 'No flush called tonight' : null
      },
      { value: `${fmt(daily)} AED`, label: 'Daily Revenue' },
      { value: `${fmt(daily * 365)} AED`, label: 'Annual Revenue' }
    ]
  }, [saltRemovedKg, revenue.total])

  const farmNote =
    scenario.farmCount === 1
      ? 'one farm'
      : `${scenario.farmCount} farms sharing one loop`

  return (
    <>
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-copy">
            <h2>
              Transform Salty Water
              <br />
              into <span className="hero-accent">5 Harvests</span>
            </h2>
            <p className="hero-lede">Monitor. Control. Grow — sustainably.</p>
          </div>
          <div className="hero-stats">
            {hero.map((s) => (
              <div className="stat" key={s.label}>
                <span className={`stat-value ${s.muted ? 'is-muted' : ''}`}>
                  {s.value}
                </span>
                <span className="stat-label">{s.label}</span>
                <span className="stat-note">
                  {s.note || `at ${fmt(scenario.wellSalinity)} ppm · ${farmNote}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <main className="app-main simulator-main">
        <div className="simulator-phase">
          <Dashboard
            wellSalinity={scenario.wellSalinity}
            onScenarioChange={setScenario}
            reasoning={controlState.reasoning}
            pumpStatus={controlState.pumps}
            revenue={revenue}
            soilHealth={soilHealth}
            stageSalinity={stageSalinity}
            onNavigate={onNavigate}
          />

          <div className="simulator-info">
            <p>
              <strong>Phase 1: Simulator Mode</strong> — All logic runs locally in
              your browser. No Arduino connection needed. Adjust the scenario
              controls on the left to test how the system responds to different
              conditions.
            </p>
          </div>
        </div>
      </main>
    </>
  )
}
