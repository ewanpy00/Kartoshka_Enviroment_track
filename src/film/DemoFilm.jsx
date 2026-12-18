import { useEffect, useMemo, useRef, useState } from 'react'
import { Maximize, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX, X } from 'lucide-react'
import { DEMO_VIDEO_SRC } from '../demo/config'
import logo from '../../assets/logo_l.png'
import wellImg from '../../assets/Al_Dhafra_farm.jpg'
import palmImg from '../../assets/BARHEE-DATE-PALM-UAE.webp'
import salicorniaImg from '../../assets/salicornia.png'
import shrimpImg from '../../assets/brine-shrimp.png'
import saltImg from '../../assets/salt-trays.png'
import simShot from '../../assets/film/sim.jpg'
import dataShot from '../../assets/film/data.jpg'
import builtShot from '../../assets/film/built.jpg'
import './DemoFilm.css'

/*
 * The demo film: docs/DEMO_PROMPT_FINAL.md, animated.
 * Every figure on screen is in FIG, so a corrected number is a one-line change.
 * Narration: drop recordings in assets/film/part-1.mp3 … part-6.mp3 and they play
 * with their part. Until then the film runs on the subtitles' timing alone.
 */
const FIG = {
  plants: [
    { name: 'Shuweihat S1', cap: '455K m³/day', x: 300, y: 492, lx: 250, ly: 365, at: 0.6 },
    { name: 'Mirfa 2', cap: '550K m³/day', x: 1180, y: 482, lx: 1250, ly: 610, at: 1.3 },
    { name: 'Mirfa 1', cap: '239K m³/day', x: 1065, y: 488, lx: 990, ly: 365, at: 2.0 },
    { name: 'Shuweihat 4', cap: '318K m³/day', x: 410, y: 500, lx: 470, ly: 620, at: 2.7 },
  ],
  total: 'Total ≈ 1.6M m³/day',
  plantBrine: '165,000 m³/day of brine',
  stages: ['+2,400 USD/acre/year', '+850 kg/harvest', '+8,500 USD/season', '+850 t/year'],
  perFarm: 25_000,
  cluster: 1_250_000,
  region: 200_000_000,
  regionBrine: '700,000 m³/day',
}

const NARRATION = import.meta.glob('../../assets/film/part-*.mp3', { eager: true, query: '?url', import: 'default' })

const SCENES = [
  { title: 'The waste', seconds: 22, View: Waste, lines: [
    [0, 'This is how water is cleaned today. It enters the plant as seawater.'],
    [6.2, 'Forty percent comes out usable. The other sixty? It’s kicked out as brine.'],
    [12.5, 'That brine — over 700,000 cubic meters every day in Al Dhafra alone — flows into the sea or the soil.'],
    [18.5, 'And it damages what’s already there.'],
  ] },
  { title: 'The impact', seconds: 20, View: Impact, lines: [
    [0, 'In Al Dhafra, over eight thousand farms pull water from the ground.'],
    [4.5, 'Most of that water is too salty for the crops they want to grow.'],
    [9, 'You can grow salt-tolerant plants — or you can stay idle.'],
    [12.5, 'Ninety-nine percent of the region faces this choice.'],
    [16, 'So what if that brine wasn’t wasted?'],
  ] },
  { title: 'The loop', seconds: 38, View: Loop, lines: [
    [0, 'Here’s the loop. The same water, run a different way.'],
    [4, 'The cleanest goes first — to date palms that need it.'],
    [9, 'What they don’t use? Saltier, but perfect for Salicornia, a crop that thrives in salt.'],
    [15, 'Saltier still? It becomes a home for Artemia. Brine shrimp. Sold as fish feed.'],
    [21, 'What’s left is almost pure salt. The sun finishes the job, and we harvest it.'],
    [27, 'Nothing damages the soil. Nothing goes to waste.'],
    [31, 'And each stage produces something you can sell.'],
    [34.5, ''],
  ] },
  { title: 'The numbers', seconds: 20, View: Numbers, lines: [
    [0, 'One farm in the loop: twenty-five thousand dollars a year from brine.'],
    [5, 'Scale it to a cluster of fifty farms sharing infrastructure. That’s one point two five million.'],
    [11.5, 'Scale it to Al Dhafra. What was waste becomes the region’s next crop.'],
    [16.5, 'Do you see why this matters?'],
  ] },
  { title: 'The proof', seconds: 14, View: Proof, lines: [
    [0, 'We built it. We logged it. Every reading, every decision.'],
    [4.5, 'The simulation shows the loop running.'],
    [7, 'The data proves it works.'],
    [9.5, 'The rig is real.'],
    [11.5, 'This isn’t theory. It’s proof.'],
  ] },
  { title: 'Closing', seconds: 6, View: Closing, lines: [
    [0, 'Brine is not waste. It is a crop we have not harvested yet.'],
  ] },
]
const LAST = SCENES.length - 1
const TOTAL = SCENES.reduce((sum, s) => sum + s.seconds, 0)
const START = SCENES.map((_, i) => SCENES.slice(0, i).reduce((sum, s) => sum + s.seconds, 0))
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export default function DemoFilm({ welcome = false, onExit }) {
  const [intro, setIntro] = useState(welcome)
  const [pos, setPos] = useState({ scene: 0, t: 0 })
  const [run, setRun] = useState(0)
  const [playing, setPlaying] = useState(!welcome)
  const [muted, setMuted] = useState(false)
  const rootRef = useRef(null)
  const audioRef = useRef(null)
  const keysRef = useRef(null)

  const scene = SCENES[pos.scene]
  const ended = pos.scene === LAST && pos.t >= scene.seconds
  const line = [...scene.lines].reverse().find(([at]) => pos.t >= at)?.[1]
  const audio = NARRATION[`../../assets/film/part-${pos.scene + 1}.mp3`]

  useEffect(() => {
    if (!playing) return
    let last = performance.now()
    const id = setInterval(() => {
      const now = performance.now()
      const dt = (now - last) / 1000
      last = now
      setPos((p) => {
        const s = SCENES[p.scene]
        if (p.t + dt < s.seconds) return { ...p, t: p.t + dt }
        return p.scene < LAST ? { scene: p.scene + 1, t: 0 } : { ...p, t: s.seconds }
      })
    }, 50)
    return () => clearInterval(id)
  }, [playing])

  useEffect(() => { if (ended) setPlaying(false) }, [ended])

  useEffect(() => {
    const a = audioRef.current
    if (a) playing ? a.play().catch(() => {}) : a.pause()
  }, [playing, pos.scene, run])

  const jump = (index) => {
    setPos({ scene: Math.max(0, Math.min(LAST, index)), t: 0 })
    setRun((r) => r + 1)
  }
  const toggle = () => {
    if (ended) { jump(0); setPlaying(true) } else setPlaying((p) => !p)
  }
  const replay = () => { jump(0); setPlaying(true) }
  const start = () => { setIntro(false); replay() }
  const fullscreen = () =>
    document.fullscreenElement ? document.exitFullscreen() : rootRef.current?.requestFullscreen?.()

  keysRef.current = (e) => {
    if (e.key === 'Escape') return onExit()
    if (intro) return
    const act = {
      ' ': toggle,
      ArrowRight: () => jump(pos.scene + 1),
      ArrowLeft: () => jump(pos.t > 1.5 ? pos.scene : pos.scene - 1),
      m: () => setMuted((m) => !m),
      f: fullscreen,
    }[e.key.length === 1 ? e.key.toLowerCase() : e.key]
    if (act) { e.preventDefault(); act() }
  }
  useEffect(() => {
    const onKey = (e) => keysRef.current(e)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (intro) {
    return (
      <div className="film film-welcome" ref={rootRef} role="dialog" aria-modal="true" aria-label="Liwa Farms demo">
        <img src={logo} alt="Liwa Farms" className="film-logo" />
        <p className="film-kicker">Al Dhafra · desalination brine</p>
        <h1>The loop that pays its way back</h1>
        <p className="film-lede">What happens to the brine nobody uses, and the four crops it can become.</p>
        <div className="film-actions">
          <button type="button" className="film-btn is-primary" onClick={start} autoFocus>
            <Play size={18} strokeWidth={2.5} /> Play the demo · {clock(TOTAL)}
          </button>
          <button type="button" className="film-btn" onClick={onExit}>Go to the site</button>
        </div>
      </div>
    )
  }

  const View = scene.View
  return (
    <div className={`film${playing ? '' : ' is-paused'}`} ref={rootRef} role="dialog" aria-modal="true" aria-label="Liwa Farms demo">
      <div className="film-stage">
        <p className="film-part">Part {pos.scene + 1} · {scene.title}</p>
        <View key={`${pos.scene}-${run}`} t={pos.t} playing={playing} onExit={onExit} onReplay={replay} />
        {line && <p className="film-subtitle">{line}</p>}
      </div>

      {audio && <audio key={`${pos.scene}-${run}`} ref={audioRef} src={audio} muted={muted} preload="auto" />}

      <div className="film-controls">
        <div className="film-progress">
          {SCENES.map((s, i) => (
            <button
              key={s.title}
              type="button"
              style={{ flexGrow: s.seconds }}
              onClick={() => jump(i)}
              aria-label={`Part ${i + 1}: ${s.title}`}
              title={s.title}
            >
              <i style={{ width: `${i < pos.scene ? 100 : i > pos.scene ? 0 : (pos.t / s.seconds) * 100}%` }} />
            </button>
          ))}
        </div>
        <div className="film-buttons">
          <button type="button" onClick={() => jump(pos.t > 1.5 ? pos.scene : pos.scene - 1)} aria-label="Previous part (←)"><SkipBack size={18} /></button>
          <button type="button" onClick={toggle} aria-label={playing ? 'Pause (Space)' : 'Play (Space)'}>
            {playing ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button type="button" onClick={() => jump(pos.scene + 1)} aria-label="Next part (→)"><SkipForward size={18} /></button>
          <span className="film-time">{clock(START[pos.scene] + pos.t)} / {clock(TOTAL)}</span>
          <span className="film-spacer" />
          <button type="button" onClick={() => setMuted((m) => !m)} aria-label={muted ? 'Unmute (M)' : 'Mute (M)'}>
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <button type="button" onClick={fullscreen} aria-label="Full screen (F)"><Maximize size={18} /></button>
          <button type="button" onClick={onExit} aria-label="Exit to the site (Esc)"><X size={18} /></button>
        </div>
      </div>
    </div>
  )
}

/* ---------- shared pieces ---------- */

function Stamp({ x, y, text, tone = 'plain', size = 30, anchor = 'middle' }) {
  const w = text.length * size * 0.56 + size * 1.3
  const h = size * 1.9
  const left = anchor === 'middle' ? -w / 2 : anchor === 'end' ? -w : 0
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={`stamp is-${tone}`}>
        <rect x={left} y={-h / 2} width={w} height={h} rx={h / 2} />
        <text x={left + w / 2} y={size * 0.36} fontSize={size} textAnchor="middle">{text}</text>
      </g>
    </g>
  )
}

// The recording is edited as slides; the rig footage sits in a 16:9 window on the
// right (1135×637 at 662,204 of 1920×1080). CSS crops to that window.
function Clip({ start = 0, playing }) {
  const ref = useRef(null)
  useEffect(() => {
    const v = ref.current
    if (v) playing ? v.play().catch(() => {}) : v.pause()
  }, [playing])
  return (
    <div className="rig">
      <video
        ref={ref}
        src={DEMO_VIDEO_SRC}
        muted
        playsInline
        preload="auto"
        onLoadedMetadata={(e) => { e.currentTarget.currentTime = start }}
      />
    </div>
  )
}

const Flow = ({ d, color, width, className = '' }) => (
  <g className={className}>
    <path d={d} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" opacity="0.35" />
    <path d={d} stroke={color} strokeWidth={width * 0.45} fill="none" strokeLinecap="round" className="flow" />
  </g>
)

const COLORS = { sea: '#14506b', clean: '#6fd3ff', brine: '#e2683c', good: '#9fca9b', land: '#8a7550' }

/* ---------- Part 1: the waste ---------- */

function Waste({ t }) {
  return (
    <svg viewBox="0 0 1600 900" className="film-svg">
      {t < 6.8 && <CoastMap t={t} />}
      {t >= 6.2 && t < 13.4 && <PlantSplit t={t - 6.2} />}
      {t >= 13 && <Disposal t={t - 13} />}
    </svg>
  )
}

function CoastMap({ t }) {
  return (
    <g className={`map${t >= 5.6 ? ' is-zooming' : ''}`}>
      <rect width="1600" height="900" fill={COLORS.sea} />
      <path d="M0 455 C 180 440, 260 505, 420 482 S 700 430, 880 462 S 1120 492, 1300 458 S 1500 440, 1600 452 V 900 H 0 Z" fill={COLORS.land} />
      <text x="800" y="300" className="map-label">Arabian Gulf</text>
      <text x="800" y="740" className="map-label">Al Dhafra</text>
      {FIG.plants.filter((p) => t >= p.at).map((p) => (
        <g key={p.name} className="fade-up">
          <line x1={p.x} y1={p.y} x2={p.lx} y2={p.ly < p.y ? p.ly + 45 : p.ly - 35} className="leader" />
          <g transform={`translate(${p.x} ${p.y})`}>
            <g className="pop">
              <circle r="34" className="ripple" />
              <circle r="22" fill="#1f6fa8" stroke="#e8f4ff" strokeWidth="3" />
              <path d="M0 -11 C 6 -3, 9 2, 9 6 A 9 9 0 0 1 -9 6 C -9 2, -6 -3, 0 -11 Z" fill="#fff" />
            </g>
          </g>
          <text x={p.lx} y={p.ly} className="svg-strong" textAnchor="middle">{p.name}</text>
          <text x={p.lx} y={p.ly + 32} className="svg-muted" textAnchor="middle">{p.cap}</text>
        </g>
      ))}
      {t >= 3.6 && (
        <g className="fade-up">
          <text x="800" y="150" className="svg-hero" textAnchor="middle">{FIG.total}</text>
          <text x="800" y="200" className="svg-muted" textAnchor="middle">of fresh water, every day</text>
        </g>
      )}
    </g>
  )
}

function PlantSplit({ t }) {
  return (
    <g className={`fade-in${t >= 6.6 ? ' is-leaving' : ''}`}>
      <text x="90" y="120" className="svg-title">Mirfa 2 · reverse osmosis</text>
      <text x="90" y="165" className="svg-muted">550K m³/day of fresh water</text>

      <rect x="80" y="380" width="250" height="140" rx="18" fill={COLORS.sea} />
      <path d="M95 420 q 25 -16 50 0 t 50 0 t 50 0 t 50 0 t 20 0" className="wave" />
      <path d="M95 460 q 25 -16 50 0 t 50 0 t 50 0 t 50 0 t 20 0" className="wave" />
      <text x="205" y="355" className="svg-strong" textAnchor="middle">Seawater in</text>
      <Flow d="M330 450 H 560" color={COLORS.clean} width={40} />

      <rect x="560" y="300" width="420" height="300" rx="24" className="plant-box" />
      <line x1="770" y1="330" x2="770" y2="570" className="membrane" />
      <text x="770" y="640" className="svg-muted" textAnchor="middle">RO membranes</text>

      {t >= 0.8 && (
        <g className="fade-in">
          <Flow d="M980 380 C 1100 380, 1120 250, 1250 250" color={COLORS.clean} width={24} />
          <text x="1270" y="240" className="svg-strong">40% clean water</text>
        </g>
      )}
      {t >= 1.6 && <Stamp x={1420} y={310} text="✓ Used" tone="good" />}
      {t >= 2.4 && (
        <g className="fade-in">
          <Flow d="M980 520 C 1100 520, 1120 600, 1250 600" color={COLORS.brine} width={34} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx="990" cy="520" r={10 + (i % 3) * 4} fill={COLORS.brine} className="eject" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
          <text x="1270" y="590" className="svg-strong is-bad">60% brine</text>
        </g>
      )}
      {t >= 3 && <Stamp x={1420} y={665} text="✗ Wasted" tone="bad" />}
      {t >= 3.8 && (
        <g className="fade-up">
          <text x="1510" y="120" className="svg-big is-bad" textAnchor="end">{FIG.plantBrine}</text>
          <text x="1510" y="165" className="svg-muted" textAnchor="end">from Mirfa 2 alone</text>
        </g>
      )}
    </g>
  )
}

function Disposal({ t }) {
  const panels = [
    { c: 300, label: '→ Sea', at: 0.4 },
    { c: 800, label: '→ Ponds', at: 1.0 },
    { c: 1300, label: '→ Soil', at: 1.6 },
  ]
  return (
    <g className="fade-in">
      <Stamp x={800} y={90} text="Brine · 60% of intake" tone="bad" size={28} />
      {panels.map((p) => t >= p.at && (
        <g key={p.c} className="fade-in">
          <Flow d={`M800 125 C 800 200, ${p.c} 200, ${p.c} 300`} color={COLORS.brine} width={20} />
          <rect x={p.c - 220} y="300" width="440" height="420" rx="24" className="panel" />
          <text x={p.c} y="350" className="svg-strong" textAnchor="middle">{p.label}</text>
        </g>
      ))}

      {t >= 0.4 && (
        <g className={`sea${t >= 2.2 ? ' is-dead' : ''}`}>
          <rect x="100" y="380" width="400" height="320" rx="16" fill={COLORS.sea} />
          <path d="M180 700 v-90 m0 30 l-30 -40 m30 20 l28 -45" className="coral" />
          <path d="M300 700 v-120 m0 40 l-36 -50 m36 20 l34 -56 m-34 96 l40 -30" className="coral" />
          <path d="M420 700 v-80 m0 30 l-26 -36 m26 16 l24 -40" className="coral" />
          <path d="M240 700 q -8 -60 6 -110 M360 700 q 10 -50 -4 -100" className="grass" />
        </g>
      )}
      {t >= 2.6 && <Stamp x={300} y={420} text="Coral turns gray" tone="muted" size={24} />}

      {t >= 1.0 && (
        <g>
          <rect x="600" y="420" width="400" height="240" rx="16" fill="#3a6f86" />
          <rect x="600" y="420" width="400" height="240" rx="16" className={`crust${t >= 3 ? ' is-on' : ''}`} />
        </g>
      )}
      {t >= 4 && <Stamp x={800} y={400} text="Salt piles up" tone="muted" size={24} />}

      {t >= 1.6 && (
        <g>
          <rect x="1100" y="500" width="400" height="200" rx="12" fill="#5e4329" />
          <line x1="1100" y1="500" x2="1500" y2="500" stroke="#8a6a45" strokeWidth="6" />
          <g className={`soil-salt${t >= 4.2 ? ' is-on' : ''}`}>
            {Array.from({ length: 26 }, (_, i) => (
              <circle key={i} cx={1120 + ((i * 53) % 360)} cy={540 + ((i * 37) % 40)} r="5" fill="#f4f1e8" />
            ))}
          </g>
          <g className={`sprout${t >= 4.8 ? ' is-wilted' : ''}`}>
            <path d="M1300 500 V 390" stroke="#4f7a3a" strokeWidth="8" />
            <ellipse cx="1270" cy="420" rx="34" ry="12" transform="rotate(-25 1270 420)" className="leaf" />
            <ellipse cx="1332" cy="410" rx="34" ry="12" transform="rotate(25 1332 410)" className="leaf" />
            <ellipse cx="1275" cy="455" rx="30" ry="11" transform="rotate(-15 1275 455)" className="leaf" />
            <ellipse cx="1327" cy="450" rx="30" ry="11" transform="rotate(15 1327 450)" className="leaf" />
            <path d="M1300 500 l -30 50 M1300 500 l 25 60 M1300 500 v 70" stroke="#c9b38a" strokeWidth="4" fill="none" />
          </g>
        </g>
      )}
      {t >= 5.6 && <Stamp x={1300} y={420} text="Plants wilt" tone="muted" size={24} />}
    </g>
  )
}

/* ---------- Part 2: the impact on farms ---------- */

function farmDots() {
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const dots = []
  while (dots.length < 800) {
    const x = 180 + rnd() * 1240
    const y = 170 + rnd() * 500
    if (((x - 800) / 620) ** 2 + ((y - 420) / 245) ** 2 < 1) dots.push([x, y])
  }
  return dots
}

function Impact({ t }) {
  // One dot per 10 farms; 8 of 800 stay lit = 1%.
  const dots = useMemo(() => farmDots().map(([x, y], i) => (
    <circle key={i} cx={x} cy={y} r="7" className={i % 100 === 37 ? 'keep' : ''} style={{ animationDelay: `${(i % 160) * 9}ms` }} />
  )), [])
  return (
    <svg viewBox="0 0 1600 900" className="film-svg">
      <ellipse cx="800" cy="420" rx="650" ry="275" className="region" />
      <g className={`farms${t >= 6 ? ' is-dim' : ''}`}>{dots}</g>
      {t >= 0.8 && <Stamp x={800} y={95} text="8,000 farms in Al Dhafra" size={34} />}
      {t >= 0.8 && <text x="800" y="160" className="svg-muted fade-in" textAnchor="middle">each dot is ten farms</text>}
      {t >= 6.5 && <Stamp x={330} y={735} text="99% limited by salinity" tone="muted" size={22} />}
      {t >= 9.5 && <Stamp x={800} y={735} text="1% can grow clean-water crops" tone="good" size={22} />}
      {t >= 13 && <Stamp x={1270} y={735} text="Billions in lost potential" tone="bad" size={22} />}
      {t >= 16 && (
        <g className="fade-in">
          <rect width="1600" height="900" fill="#0b1f1acc" />
          <text x="800" y="470" className="svg-hero" textAnchor="middle">So what if that brine wasn’t wasted?</text>
        </g>
      )}
    </svg>
  )
}

/* ---------- Part 3: the loop ---------- */

const NODES = [
  { name: 'Well', note: 'salty groundwater', img: wellImg, tint: '#1f5f99', at: 0.4 },
  { name: 'Date palms', note: 'cleanest water', img: palmImg, tint: '#3f86c4', at: 4 },
  { name: 'Salicornia', note: 'saltier', img: salicorniaImg, tint: '#7fb3d9', at: 9 },
  { name: 'Artemia', note: 'saltier still', img: shrimpImg, tint: '#c6deef', at: 15 },
  { name: 'Salt', note: 'the sun finishes it', img: saltImg, tint: '#f4f1e8', at: 21 },
]

function Loop({ t, playing }) {
  const x = (i) => 170 + i * 315
  return (
    <>
      <svg viewBox="0 0 1600 900" className={`film-svg loop${t >= 31 ? ' is-selling' : ''}`}>
        <defs>
          <linearGradient id="salinity" x1="0" x2="1">
            {NODES.map((n, i) => <stop key={n.name} offset={i / 4} stopColor={n.tint} />)}
          </linearGradient>
          <clipPath id="node-clip"><circle r="74" /></clipPath>
        </defs>
        <line x1="170" y1="120" x2="1430" y2="120" stroke="url(#salinity)" strokeWidth="6" strokeLinecap="round" />
        <text x="170" y="95" className="svg-muted">fresher</text>
        <text x="1430" y="95" className="svg-muted" textAnchor="end">saltier →</text>

        {NODES.slice(1).map((n, i) => t >= n.at - 0.8 && (
          <Flow key={n.name} d={`M${x(i) + 80} 380 H ${x(i + 1) - 80}`} color={n.tint} width={26} className="draw" />
        ))}
        {NODES.map((n, i) => t >= n.at && (
          <g key={n.name}>
            <g transform={`translate(${x(i)} 380)`}>
              <g className="pop">
                <image href={n.img} x="-74" y="-74" width="148" height="148" preserveAspectRatio="xMidYMid slice" clipPath="url(#node-clip)" />
                <circle r="78" fill="none" stroke={n.tint} strokeWidth="8" />
              </g>
            </g>
            <text x={x(i)} y="500" className="svg-strong fade-in" textAnchor="middle">{n.name}</text>
            <text x={x(i)} y="535" className="svg-muted fade-in" textAnchor="middle">{n.note}</text>
            {i > 0 && t >= n.at + 2 && <Stamp x={x(i)} y={245} text={FIG.stages[i - 1]} tone="good" size={22} />}
          </g>
        ))}

        {t >= 27 && (
          <g className="fade-up">
            <rect x="120" y="600" width="1360" height="80" rx="16" fill="#5e4329" />
            <text x="800" y="652" className="svg-strong" textAnchor="middle">✓ Soil stays clean — no salt goes back into the ground</text>
          </g>
        )}
      </svg>
      {t >= 34 && (
        <div className="film-clip fade-in">
          <Clip start={12.3} playing={playing} />
          <span className="film-chip">Real hardware. Real automation.</span>
        </div>
      )}
    </>
  )
}

/* ---------- Part 4: the numbers at scale ---------- */

const ease = (k) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3
const lerp = (a, b, k) => a + (b - a) * ease(k)
const usd = (n) => n >= 1e6 ? `$${(n / 1e6).toFixed(n < 1e7 ? 2 : 0)}M` : `$${Math.round(n).toLocaleString('en-US')}`

function Numbers({ t }) {
  const value = t < 8 ? lerp(FIG.perFarm, FIG.cluster, (t - 6) / 2) : lerp(FIG.cluster, FIG.region, (t - 12) / 2.5)
  const rung = t >= 12 ? 2 : t >= 6 ? 1 : 0
  return (
    <div className="film-numbers">
      <section className="is-today fade-in">
        <h2>Today</h2>
        <p>60% of desalination intake → <b>wasted daily</b></p>
        <p>99% of Al Dhafra farms → <b>limited to salt-tolerant crops</b></p>
        <p>Millions in <b>forgone revenue</b></p>
      </section>
      <section className="is-loop">
        <h2 className="fade-in">With the loop</h2>
        {t >= 1 && <p className="fade-in">60% of brine → <b>becomes product</b></p>}
        {t >= 2 && <p className="fade-in">99% of farms → <b>revenue from new crops</b></p>}
        {t >= 1.5 && (
          <div className="film-counter fade-up">
            <ol>
              {['1 farm', '50-farm cluster', 'Al Dhafra region'].map((label, i) => (
                <li key={label} className={i <= rung ? 'is-on' : ''}>{label}</li>
              ))}
            </ol>
            <strong>+{usd(value)}{t >= 14.5 ? '+' : ''}<small>/year</small></strong>
          </div>
        )}
      </section>
      {t >= 14 && (
        <footer className="fade-up">
          <span>Environmental: {FIG.regionBrine} brine → product</span>
          <span>Agricultural: 99% of farms → new possibilities</span>
        </footer>
      )}
    </div>
  )
}

/* ---------- Part 5: the proof ---------- */

const TILES = [
  { id: 'built', label: 'Built · sensor, controller, pumps', img: builtShot },
  { id: 'sim', label: 'Simulation · the loop running', img: simShot },
  { id: 'data', label: 'Data · every reading and decision, logged', img: dataShot },
  { id: 'rig', label: 'The rig, running' },
]

function Proof({ t, playing }) {
  const focus = t >= 11.5 ? null : t >= 9.5 ? 'rig' : t >= 7 ? 'data' : t >= 4.5 ? 'sim' : 'built'
  const shown = focus ? TILES.filter((tile) => tile.id === focus) : TILES
  return (
    <div className={`film-proof${focus ? '' : ' is-grid'}`}>
      {shown.map((tile) => (
        <figure key={tile.id} className="fade-in">
          {tile.img ? <img src={tile.img} alt="" /> : <Clip start={20} playing={playing} />}
          <figcaption>{tile.label}</figcaption>
        </figure>
      ))}
    </div>
  )
}

/* ---------- Part 6: closing ---------- */

function Closing({ t, onExit, onReplay }) {
  return (
    <div className="film-close">
      <h2 className="fade-up">Brine is not waste. It is a crop we have not harvested yet.</h2>
      <p className="fade-in">The loop that pays its way back.</p>
      {t >= 2 && (
        <div className="film-actions film-end fade-up">
          <button type="button" className="film-btn is-primary" onClick={onExit} autoFocus>Go to the site</button>
          <button type="button" className="film-btn" onClick={onReplay}>Watch again</button>
        </div>
      )}
    </div>
  )
}
