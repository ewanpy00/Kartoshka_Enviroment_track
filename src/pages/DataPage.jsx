import { Activity } from 'lucide-react'
import { useScenario } from '../core/ScenarioContext'
import './DataPage.css'

const fmt = (n) => Math.round(n).toLocaleString('en-US')
const ppm = (n) => `${fmt(n)} ppm`
const why = (line) => (line || '').replace(/^[✓✗]\s*/, '')

/**
 * The same numbers as the simulation, read as the loop itself:
 * each stage shows the water it receives, whether that water is moving on,
 * and what it returns. A row of equal cards made this look like a spreadsheet.
 */
export default function DataPage() {
  const { scenario, pumps, reasoning, revenue, stageSalinity, saltRemovedKg } = useScenario()

  const stages = [
    {
      name: 'Well',
      water: ppm(stageSalinity.well),
      detail: 'Water coming in',
      moving: pumps.wellToPalms,
      why: why(reasoning[0])
    },
    {
      name: 'Date palms',
      water: ppm(stageSalinity.palms),
      detail: `Passes on ${ppm(stageSalinity.salicornia)}`,
      moving: pumps.palmsToSalicornia,
      why: why(reasoning[1])
    },
    {
      name: 'Salicornia',
      water: ppm(stageSalinity.salicornia),
      detail: `${revenue.salicorniaKg.toFixed(1)} kg · ${fmt(revenue.salicornia)} AED`,
      moving: pumps.salicorniaToShrimp,
      why: why(reasoning[2])
    },
    {
      name: 'Brine shrimp',
      water: ppm(stageSalinity.shrimp),
      detail: `${revenue.shrimpKg.toFixed(1)} kg · ${fmt(revenue.shrimp)} AED`,
      moving: pumps.shrimpToSalt,
      why: why(reasoning[3])
    },
    {
      name: 'Salt pans',
      water: ppm(stageSalinity.salt),
      detail: `${revenue.saltKg.toFixed(1)} kg · ${fmt(revenue.salt)} AED`,
      moving: pumps.shrimpToSalt,
      hold: 'Waiting',
      go: 'Crystallising',
      why: why(reasoning[3])
    }
  ]

  return (
    <main className="app-main data-page">
      <header className="data-head">
        <span className="data-eyebrow">
          <Activity size={14} strokeWidth={2.5} /> Live model
        </span>
        <h2>The numbers behind the farm</h2>
        <p>
          One day on this loop — {fmt(scenario.wellSalinity)} ppm well water,{' '}
          {scenario.sunHours} sun hours, {scenario.farmCount}{' '}
          {scenario.farmCount === 1 ? 'farm' : 'farms'}. Change the scenario on
          the Simulation page and these move with it.
        </p>
      </header>

      <ol className="data-grid data-flow">
        {stages.map((stage, index) => (
          <li className="data-stage" key={stage.name}>
            <span className="data-stage-index" aria-hidden="true">{index + 1}</span>
            <div className="data-stage-copy">
              <strong>{stage.name}</strong>
              <span>{stage.why}</span>
            </div>
            <div className="data-stage-figures">
              <b>{stage.water}</b>
              <em>{stage.detail}</em>
              <i className={stage.moving ? 'is-on' : ''}>
                {stage.moving ? (stage.go || 'Moving on') : (stage.hold || 'Holding')}
              </i>
            </div>
          </li>
        ))}
      </ol>

      <aside className="metrics-panel data-summary">
        <h2>What comes back</h2>
        <p className="data-summary-salt">
          <b>{fmt(saltRemovedKg)} kg</b>
          <span>{why(reasoning[4]) || 'salt kept out of the soil today'}</span>
        </p>
        <p>
          <b>{fmt(revenue.total)} AED</b>
          <span>from salicornia, shrimp and salt today</span>
        </p>
        <p>
          <b>{fmt(revenue.total * 365)} AED</b>
          <span>if this day repeats for a year</span>
        </p>
      </aside>
    </main>
  )
}
