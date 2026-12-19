import { Droplets, Sprout, Waves, Fish, Sun, Cpu, ArrowUpRight, ArrowRight, CircleCheck } from 'lucide-react'
import ControlEngine from '../core/controlEngine'
import hardwareStill from '../../assets/hardware.png'
import { useEffect, useRef, useState } from 'react'

export const ECONOMICS = { farm: (6620 * 45 + 60000 * 35 + 4000 * 15 + 200000 * .5) * .9, fx: 3.6725 }
const stages = [
  { title: 'Date palms', sub: 'Freshest suitable water', Icon: Sprout, product: 'Dates' },
  { title: 'Salicornia', sub: 'Conditioned saline stream', Icon: Sprout, product: 'Fresh vegetable shoots' },
  { title: 'Artemia', sub: 'Managed pond + algae supply', Icon: Fish, product: 'Aquaculture feed' },
  { title: 'Salt recovery', sub: 'Evaporation + crystallization', Icon: Sun, product: 'Saleable salt' },
]
export function Hardware({ time, playing }) {
  const ref = useRef(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const v = ref.current
    if (!v || failed) return
    if (Math.abs(v.currentTime - time % 12) > .4) v.currentTime = time % 12
    if (playing && v.paused) v.play().catch(() => setFailed(true))
    if (!playing) v.pause()
  }, [time, playing, failed])
  return <div className="film-hardware">
    {failed ? <img src={hardwareStill} alt="Liwa Farms bench prototype" /> : <video ref={ref} src="/demo/prototype.mp4" muted playsInline preload="auto" onError={() => setFailed(true)} aria-label="Recorded bench prototype: Arduino, pumps and LCD" />}
    <span className="film-badge">{failed ? 'Prototype still' : 'Recorded bench prototype'}</span>
  </div>
}
export function Loop({ local, reduced }) {
  const active = local < 6 ? 0 : local < 13 ? 1 : local < 21 ? 2 : 3
  return <div className="film-loop">
    <div className="film-feed"><Droplets size={20} /> Well water <ArrowRight size={17} /> Treatment & controlled routing</div>
    <svg className="film-flow" viewBox="0 0 1000 30" role="img" aria-label="Controlled routing supplies suitable water to each stage">
      <path d="M20 15H980" stroke="#b5c6a1" strokeWidth="2" fill="none"/>
      {[0,1,2,3].map(i=><g key={i}><path d={`M${125+i*250} 15v15`} stroke="#799c6b" strokeWidth="2"/><circle cx={reduced ? 125+i*250 : 25+i*250+(local%3)/3*200} cy="15" r="4" fill={i<=active?'#45745b':'#c8d5bc'}/></g>)}
    </svg>
    <div className="film-stages">{stages.map(({ title, sub, Icon, product }, i) => <article key={title} className={i <= active ? 'revealed' : ''}>
      <span className="film-stage-num">0{i + 1}</span><Icon size={38} strokeWidth={1.2} /><h3>{title}</h3><p>{sub}</p><span className="film-product">{product}</span>
    </article>)}</div>
    <div className="film-containment"><CircleCheck size={18} /> Lined containment <span>Monitored transfers</span><span>Managed residuals</span></div>
  </div>
}
export function FilmVisual({ scene, time, playing, reduced, onExit, onReplay }) {
  const local = time - scene.start
  if (scene.id === 'waste') return <div className="film-water">
    <div className="film-location"><span>ARABIAN GULF</span><svg viewBox="0 0 500 80" aria-hidden="true"><path d="M0 25 Q80 90 180 40 T350 55 T500 25" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="280" cy="55" r="6" /></svg><b>AL DHAFRA · ABU DHABI</b></div>
    <div className="film-water-grid"><div className="film-intake"><Waves size={40}/><strong>100<span>litres in</span></strong><p>Illustrative desalination</p></div><div className="film-split"><div style={{ width: `${40}%` }}><Droplets/><strong>40 L</strong><span>Fresh water</span></div><div><Waves/><strong>60 L</strong><span>Concentrated brine</span></div></div></div>
    <div className="film-water-units" aria-hidden="true">{Array.from({length:100},(_,i)=><i key={i} className={i<40?'fresh':'brine'} style={{opacity:reduced || local>4+i*.04 ? 1 : .15}} />)}</div>
    <p className="film-note">Illustrative 40% recovery · Discharge needs management</p>
  </div>
  if (scene.id === 'farms') return <div className="film-land"><div className="film-land-stat"><span className="film-kicker">THE REGIONAL CONTEXT</span><strong>&gt;80<span>%</span></strong><p>of irrigated land in <b>Abu Dhabi Emirate</b> is affected by salinity to varying degrees.</p><small>Environment Agency – Abu Dhabi</small></div><div className="film-soil"><div className="film-crops">{[0,1,2,3,4].map(i=><Sprout key={i} size={50} strokeWidth={1.1}/>)}</div><div className="film-soil-layer">Saline irrigation ↓</div><div className="film-soil-layer salty">Salt accumulation in the root zone<div>{Array.from({length:28},(_,i)=><i key={i} style={{left:`${(i*37)%96}%`,top:`${20+(i*19)%65}%`}}/>)}</div></div><p>Al Dhafra · a local opportunity for better water management</p></div></div>
  if (scene.id === 'loop') return local >= 27 && local < 32 ? <Hardware time={local-27} playing={playing}/> : <Loop local={local} reduced={reduced}/>
  if (scene.id === 'economics') {
    const farms = local < 7 ? 1 : local < 13 ? 50 : 500
    const stepStart = farms===1 ? 0 : farms===50 ? 7 : 13
    const fraction = reduced ? 1 : Math.min(1,(local-stepStart)/1.2)
    const number = farms===1 ? ECONOMICS.farm/1e6 : ECONOMICS.farm*farms/ECONOMICS.fx/1e6
    return <div className="film-economics"><div className="film-scale-label">{farms === 1 ? 'ONE 10-HECTARE FARM' : `${farms} COMPARABLE FARMS`}</div><div className="film-money"><span>{farms===1?'AED':'USD'}</span> {(number*fraction).toFixed(1)}<em>M</em></div><p>Illustrative annual gross sales</p><div className="film-scale-track">{[1,50,500].map(n=><span key={n} className={n===farms?'active':''}>{n} {n===1?'farm':'farms'}</span>)}</div><div className="film-farm-grid" aria-hidden="true">{Array.from({length:100},(_,i)=><i key={i} className={i<(farms===1?1:farms===50?10:100)?'on':''}/>)}</div><div className="film-economic-detail">{farms===1 ? '≈ USD 630K per year' : farms===50 ? 'Shared scale, unchanged per-farm assumptions' : 'USD 200M+ potential · 25% of an assumed 2,000-farm pool'}</div><small>Costs excluded · Yields and sales unvalidated · Buyers and prices must hold</small></div>
  }
  if (scene.id === 'evidence') return <div className="film-proof"><Hardware time={local} playing={playing}/><ModelDashboard local={local}/></div>
  return <div className="film-ending"><div className="film-orbit"><Sprout size={54} strokeWidth={1.1}/></div><span className="film-kicker">A NEW POSSIBILITY</span><h2>Brine can become<br/>a <em>resource.</em></h2><p>Explore the loop. Inspect the evidence.</p><div className="film-actions"><button className="film-primary" onClick={onExit}>Go to the site <ArrowUpRight size={18}/></button><button onClick={onReplay}>Watch again</button></div></div>
}
function ModelDashboard({ local }) {
  const engine = new ControlEngine()
  const well = local < 8 ? 5000 : 7000
  const result = engine.decide(well,10,1,true)
  return <div className="film-model"><span className="film-badge"><Cpu size={14}/> Simulation · modeled values</span><h3>The decision behind the flow</h3><div className="film-model-input">Well salinity <b>{well.toLocaleString()} ppm</b></div>{['palms','salicornia','shrimp','salt'].map((key,i)=><div className="film-model-row" key={key}><span>{stages[i].title}</span><div><i style={{width:`${Math.min(100,result.salinity[key]/3000)}%`}}/></div><b>{Math.round(result.salinity[key]).toLocaleString()}<small> ppm</small></b></div>)}<p className="film-model-reason">{result.reasoning[0].replace(/^[✓✗]\s*/,'')}</p><small>Next: measured water balances, harvests, costs and buyer commitments.</small></div>
}
