import { useMemo, useState } from 'react'
import { MapPin, TrendingDown, Quote } from 'lucide-react'
import saltSoilImg from '../../assets/salt-crusted_soil.png'
import plantImg from '../../assets/at-scale-system-v3.webp'
import technicalProcessImg from '../../assets/flow.webp'
import ControlEngine from '../core/controlEngine'
import { SCENARIOS } from '../core/constants'
import './RealFarmPhase.css'

const fmt = (n) => Math.round(n).toLocaleString('en-US')

/** Sourced in docs/AL-DHAFRA.md. */
const CONTEXT = [
  { value: '8,000', label: 'farms in Al Dhafra', note: 'along the Mirfa–Liwa route' },
  { value: '84%', label: 'of groundwater', note: 'goes to agriculture' },
  { value: '68%', label: 'of farms', note: 'pump water above 8,000 ppm' }
]

const LOSS = [
  { value: '90%', label: 'of farmland already salinized', note: '69,348 of 76,858 ha' },
  { value: '6,000+', label: 'farms abandoned', note: 'because of salinity' }
]

/** One farm, a shared cluster, the whole region. */
const SCALES = [
  { farms: 1, label: 'One farm', note: 'the pilot' },
  { farms: 50, label: '50 farms', note: 'a shared cluster' },
  { farms: 8000, label: 'All of Al Dhafra', note: 'every farm on the route' }
]

export default function RealFarmPhase() {
  const [engine] = useState(() => new ControlEngine())
  const [scaleIndex, setScaleIndex] = useState(1)
  const scale = SCALES[scaleIndex]

  const outcome = useMemo(() => {
    const ppm = SCENARIOS.wellSalinity.default
    const sun = SCENARIOS.sunHours.default
    const rev = engine.calculateRevenue(scale.farms, ppm, sun)
    const decision = engine.decide(ppm, sun, scale.farms, true)
    const saltKgDay = engine.soilSaltRemoved(scale.farms, decision.pumps.flushSoil)
    return {
      ppm,
      daily: rev.total,
      annual: rev.total * 365,
      saltTonnesYear: (saltKgDay * 365) / 1000
    }
  }, [engine, scale])

  return (
    <main className="app-main phase3">
      <header className="phase3-head">
        <span className="phase3-eyebrow">
          <MapPin size={14} strokeWidth={2.5} /> Al Dhafra, Abu Dhabi
        </span>
        <h2>The same loop, on farms that already exist</h2>
      </header>

      {/* The handoff, before the scale of it: the plant keeps doing its job,
          we start at the reject pipe nobody uses. */}
      <figure className="phase3-diagram">
        <div className="phase3-system-visual">
          <img src={plantImg} alt="Semi-realistic 3D process diagram highlighting our smart controller, date palms, Salicornia, Artemia ponds and solar salt recovery, connected to an existing desalination unit" />
        </div>
        <div className="phase3-system-key" aria-label="System stages">
          <span>Salicornia beds</span><span>Artemia ponds</span>
          <span>Solar salt recovery</span><span>Smart monitoring</span>
        </div>
        <figcaption>
          <span className="phase3-concept-label">Concept visualization</span>
          The plant stays exactly as it is. We start at the one output it has no
          use for — the reject brine — and read salinity and flow over Modbus or
          OPC&nbsp;UA.
        </figcaption>
        <details className="phase3-technical">
          <summary>View the technical process diagram</summary>
          <img src={technicalProcessImg} alt="Original technical diagram of desalination stages, treated-water output and the proposed reject-brine recovery loop" loading="lazy" />
        </details>
      </figure>

      <section className="phase3-row" aria-label="Regional context">
        {CONTEXT.map((c) => (
          <div className="phase3-stat" key={c.label}>
            <strong>{c.value}</strong>
            <span>{c.label}</span>
            <em>{c.note}</em>
          </div>
        ))}
      </section>

      <section className="phase3-loss">
        <div className="phase3-quote" style={{ backgroundImage: `url(${saltSoilImg})` }}>
          <Quote size={18} strokeWidth={2} />
          <blockquote>
            Irrigation is causing salt to build up in the soil, with no means of
            removing it.
          </blockquote>
          <cite>Abu Dhabi soil surveys, reported by The National · photo: salt-affected soil</cite>
        </div>
        <div className="phase3-loss-figures">
          {LOSS.map((l) => (
            <div className="phase3-stat is-loss" key={l.label}>
              <strong>
                <TrendingDown size={16} strokeWidth={2.5} />
                {l.value}
              </strong>
              <span>{l.label}</span>
              <em>{l.note}</em>
            </div>
          ))}
        </div>
      </section>

      <section className="phase3-scale">
        <div className="phase3-scale-head">
          <h3>What the loop removes instead</h3>
          <div className="phase3-scale-picker" role="tablist" aria-label="Scale">
            {SCALES.map((s, i) => (
              <button
                key={s.farms}
                type="button"
                role="tab"
                aria-selected={i === scaleIndex}
                className={i === scaleIndex ? 'is-active' : ''}
                onClick={() => setScaleIndex(i)}
              >
                {s.label}
                <em>{s.note}</em>
              </button>
            ))}
          </div>
        </div>

        <div className="phase3-outcome">
          <div className="phase3-outcome-item is-primary">
            <strong>{fmt(outcome.saltTonnesYear)}</strong>
            <span>tonnes of salt a year</span>
            <em>lifted out as product, not left in the ground</em>
          </div>
          <div className="phase3-outcome-item">
            <strong>{fmt(outcome.daily)} AED</strong>
            <span>per day</span>
            <em>Salicornia, shrimp and salt combined</em>
          </div>
          <div className="phase3-outcome-item">
            <strong>{fmt(outcome.annual)} AED</strong>
            <span>per year</span>
            <em>at {fmt(outcome.ppm)} ppm well water</em>
          </div>
        </div>

        <p className="phase3-caveat">
          Figures are the Phase&nbsp;1 engine run at {fmt(scale.farms)}&nbsp;
          {scale.farms === 1 ? 'farm' : 'farms'} and scaled linearly. Gross
          product value — capital and operating costs are not yet modelled.
        </p>
      </section>
    </main>
  )
}
