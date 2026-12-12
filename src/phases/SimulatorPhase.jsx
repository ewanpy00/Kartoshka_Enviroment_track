import { useState, useEffect, useMemo } from 'react'
import ControlEngine from '../core/controlEngine'
import Dashboard from '../dashboard/Dashboard'
import { SCENARIOS } from '../core/constants'
import './SimulatorPhase.css'

const fmt = (n) => Math.round(n).toLocaleString('en-US')

/**
 * Phase 1: Simulator Adapter
 * Connects Dashboard → Core Logic → 3D Visualization
 * No real hardware, everything runs in JavaScript
 */
export default function SimulatorPhase({ onNavigate = null }) {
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
    // A scenario is one day. The flush is a nightly job, so we evaluate
    // whether tonight's flush will run rather than pinning this to false,
    // which made that rule unreachable and the salt-removed figure fictional.
    const isNight = true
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

  // Headline figures track the live scenario — they used to be hardcoded and
  // would contradict the dashboard as soon as the farm-count slider moved.
  const hero = useMemo(() => {
    const saltKg = engine.soilSaltRemoved(
      scenario.farmCount,
      !!controlState.pumps.flushSoil
    )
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
  }, [engine, scenario.farmCount, controlState.pumps.flushSoil, revenue.total])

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
            stageSalinity={engine.stageSalinity(scenario.wellSalinity, scenario.sunHours)}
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
