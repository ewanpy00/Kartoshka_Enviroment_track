import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, Play, Pause, ChevronLeft, ChevronRight, Volume2, VolumeX, Maximize, Captions, X, BookOpen, Sprout } from 'lucide-react'
import scenes from './film.json'
import { FilmVisual, ECONOMICS } from './FilmScenes'
import calculationUrl from '../../docs/ECONOMIC_CALCULATION_WITH_SOURCES.md?url'
import './DemoFilm.css'

const headings = ['Fresh water has a second stream.', 'When water leaves, salt stays.', 'One resource. More possibilities.', 'What could the loop return?', 'Built on the bench. Tested in the model.', '']
const timeLabel = t => `${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`
export default function DemoFilm({ onClose, replay = false }) {
  const [started,setStarted] = useState(replay)
  const [playing,setPlaying] = useState(replay)
  const [time,setTime] = useState(0)
  const [muted,setMuted] = useState(false)
  const [captions,setCaptions] = useState(true)
  const [sources,setSources] = useState(false)
  const [silent,setSilent] = useState(false)
  const [error,setError] = useState('')
  const [buffering,setBuffering] = useState(false)
  const [ready,setReady] = useState(0)
  const [reduced,setReduced] = useState(false)
  const root = useRef(null), audio = useRef([]), current = useRef(0), clock = useRef(0), sourceButton = useRef(null), hadSources = useRef(false)
  const index = Math.max(0,scenes.findIndex(s=>time<s.end))
  const scene = time >= 120 ? scenes[5] : scenes[index]
  const actualIndex = time >= 120 ? 5 : index
  current.current = actualIndex
  clock.current = time
  const ended = time >= 120
  const cue = scene.cues.find(c=>time>=c.start && time<c.end)
  const seek = value => {
    const next = Math.max(0,Math.min(120,value))
    const i = next >=120 ? 5 : scenes.findIndex(s=>next<s.end)
    audio.current.forEach(a=>a?.pause())
    const a=audio.current[i]
    if(a) a.currentTime=Math.min(next-scenes[i].start,scenes[i].end-scenes[i].start)
    clock.current=next
    setTime(next)
    if(next>=120) setPlaying(false)
    else if(playing && !silent) a?.play().catch(error=>{if(error.name==='AbortError')return;setError('Narration could not start. Retry audio or continue with captions.');setPlaying(false)})
  }
  const start = () => {setStarted(true);setPlaying(true);setError('')}
  const restart = () => {seek(0);setStarted(true);setPlaying(true);root.current?.focus()}
  const close = () => {audio.current.forEach(a=>a?.pause()); if(document.fullscreenElement) document.exitFullscreen?.().catch(()=>{});onClose()}
  const full = () => {
    const operation = document.fullscreenElement ? document.exitFullscreen?.() : root.current?.requestFullscreen?.()
    operation?.catch(()=>setError('Fullscreen is unavailable. The demo will continue in this window.'))
  }
  const openSources = () => {setPlaying(false);setSources(true)}
  useEffect(()=>{
    const query=matchMedia('(prefers-reduced-motion: reduce)')
    const update=()=>setReduced(query.matches)
    update();query.addEventListener('change',update)
    const old=document.body.style.overflow
    document.body.style.overflow='hidden'
    root.current?.focus()
    return ()=>{query.removeEventListener('change',update);document.body.style.overflow=old;audio.current.forEach(a=>a?.pause());delete document.documentElement.dataset.demoRunning}
  },[])
  useEffect(()=>{document.documentElement.dataset.demoRunning=String(started&&!ended)},[started,ended])
  useEffect(()=>{
    const hide=()=>{if(document.hidden)setPlaying(false)}
    document.addEventListener('visibilitychange',hide)
    return ()=>document.removeEventListener('visibilitychange',hide)
  },[])
  useEffect(()=>{
    const a=audio.current[actualIndex]
    audio.current.forEach((el,i)=>{if(el&&i!==actualIndex)el.pause()})
    if(!a || !playing || silent || ended || sources){a?.pause();return}
    a.currentTime=clock.current-scenes[actualIndex].start
    let cancelled=false
    a.play().catch(error=>{if(cancelled || error.name==='AbortError')return;setError('Narration could not start. Retry audio or continue with captions.');setPlaying(false)})
    return ()=>{cancelled=true;a.pause()}
  },[playing,actualIndex,silent,ended,sources])
  useEffect(()=>{
    if(!playing || ended || sources) return
    let frame, previous=performance.now()
    const tick=now=>{
      const delta=(now-previous)/1000;previous=now
      const a=audio.current[current.current]
      const next=Math.min(120, silent ? clock.current+delta : scenes[current.current].start+(a?.currentTime||0))
      clock.current=next;setTime(next)
      if(next>=120){setPlaying(false);return}
      frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(frame)
  },[playing,silent,ended,sources])
  useLayoutEffect(()=>{
    if(sources) root.current?.querySelector('.film-sources button')?.focus()
    else if(hadSources.current) sourceButton.current?.focus()
    hadSources.current=sources
  },[sources])
  const keydown = e => {
    const focusable=[...root.current.querySelectorAll('button:not([disabled]), a[href], input')].filter(el=>el.getClientRects().length && !el.closest('[inert]'))
    if(e.key==='Tab'){
      const first=focusable[0],last=focusable.at(-1)
      if(e.shiftKey && (document.activeElement===first || document.activeElement===root.current)){e.preventDefault();last?.focus()}
      else if(!e.shiftKey && (document.activeElement===last || document.activeElement===root.current)){e.preventDefault();first?.focus()}
      return
    }
    if(e.key==='Escape'){e.preventDefault();if(document.fullscreenElement){document.exitFullscreen?.().catch(()=>{});return}if(sources){setSources(false)}else close();return}
    if(sources || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input,textarea,select,[contenteditable="true"]'))return
    if(e.code==='Space' && !e.target.closest('button,a')){e.preventDefault();if(!started)start();else if(ended)restart();else setPlaying(p=>!p)}
    if(e.key==='ArrowRight' && started){e.preventDefault();seek(scenes[Math.min(5,actualIndex+1)].start)}
    if(e.key==='ArrowLeft' && started){e.preventDefault();seek(scenes[Math.max(0,actualIndex-1)].start)}
    if(e.key.toLowerCase()==='m')setMuted(m=>!m)
    if(e.key.toLowerCase()==='f')full()
  }
  return <div ref={root} className={`film ${playing?'is-playing':''} ${reduced?'reduced-motion':''}`} role="dialog" aria-modal="true" aria-label="Liwa Farms interactive demo" tabIndex={-1} onKeyDown={keydown} data-scene={scene.id} data-time={time.toFixed(1)}>
    {scenes.map((s,i)=><audio key={s.id} ref={el=>audio.current[i]=el} src={`/demo/${s.id}.mp3`} preload="auto" muted={muted} onCanPlayThrough={()=>setReady(n=>n|1<<i)} onWaiting={()=>{if(current.current===i)setBuffering(true)}} onPlaying={()=>setBuffering(false)} onError={()=>{if(silent)return;setError('Narration is unavailable. Retry audio or continue with captions.');setPlaying(false)}} onEnded={()=>{if(current.current!==i)return; if(i===5){setTime(120);setPlaying(false)}else{clock.current=s.end;setTime(s.end)}}}/>)}
    <div className="film-shell" inert={sources?'':undefined}>
      <header className="film-header"><span className="film-brand"><Sprout size={24}/> LIWA FARMS</span><span className="film-header-note">A RESOURCE, RECONSIDERED</span><button onClick={close} aria-label="Go to the site">Go to the site <X size={17}/></button></header>
      {!started ? <main className="film-welcome"><div><span className="film-kicker">AL DHAFRA · ABU DHABI</span><h1>A second life<br/>for <em>salty water.</em></h1><p>From a difficult waste stream to a new farm resource.<br/>Explore the problem, the prototype, and the potential.</p><div className="film-actions"><button className="film-primary" onClick={start} disabled={ready!==63&&!silent&&!error}><Play size={18}/>{ready===63||silent||error?'Play the demo · 2:00':'Preparing the demo…'}</button><button onClick={close}>Explore the site <ArrowUpRight size={18}/></button></div><span className="film-welcome-meta">6 chapters · Kore narration · Evidence included</span></div><div className="film-welcome-art" aria-hidden="true"><div className="film-ring ring-one"/><div className="film-ring ring-two"/><div className="film-ring ring-three"/><div className="film-seed"><Sprout size={100} strokeWidth={.8}/></div><span className="orbit-label label-one">WATER</span><span className="orbit-label label-two">GROWTH</span><span className="orbit-label label-three">VALUE</span></div></main> : <>
        <main className="film-stage">
          {scene.id!=='closing' && <div className="film-scene-heading"><span className="film-kicker">0{actualIndex+1} / {scene.title.toUpperCase()}</span><h2>{headings[actualIndex]}</h2></div>}
          <FilmVisual scene={scene} time={time} playing={playing&&!sources} reduced={reduced} onExit={close} onReplay={restart}/>
        </main>
        <div className="film-caption" aria-live={playing?'off':'polite'}>{captions && cue ? <span>{cue.text}</span> : null}</div>
      </>}
      {error && <div className="film-error" role="alert">{error}<button onClick={()=>{setError('');setSilent(false);audio.current.forEach(a=>a?.load());setPlaying(false)}}>Retry audio</button><button onClick={()=>{setError('');setSilent(true);setCaptions(true);setBuffering(false);start()}}>Continue with captions</button></div>}
      <footer className="film-footer">
        {started && <><nav className="film-chapters" aria-label="Demo chapters">{scenes.map((s,i)=><button key={s.id} aria-label={`Scene ${i+1}: ${s.title}`} aria-current={actualIndex===i?'step':undefined} onClick={()=>seek(s.start)}><span style={{width:`${Math.max(0,Math.min(100,(time-s.start)/(s.end-s.start)*100))}%`}}/><b>0{i+1}</b> {s.title}</button>)}</nav><div className="film-controls"><div><button onClick={()=>seek(scenes[Math.max(0,actualIndex-1)].start)} aria-label="Previous scene" disabled={actualIndex===0}><ChevronLeft size={20}/></button><button onClick={()=>ended?restart():setPlaying(p=>!p)} aria-label={playing?'Pause demo':ended?'Replay demo':'Play demo'}>{playing?<Pause size={20}/>:<Play size={20}/>}</button><button onClick={()=>seek(scenes[Math.min(5,actualIndex+1)].start)} aria-label="Next scene" disabled={actualIndex===5}><ChevronRight size={20}/></button><span className="film-time">{timeLabel(time)} / 2:00 {buffering&&playing&&!silent?'· Loading…':''}</span></div><div><button onClick={()=>setMuted(m=>!m)} aria-label={muted?'Unmute narration':'Mute narration'} aria-pressed={muted}>{muted?<VolumeX size={18}/>:<Volume2 size={18}/>}</button><button onClick={()=>setCaptions(c=>!c)} aria-label="Toggle captions" aria-pressed={captions}><Captions size={20}/></button><button onClick={full} aria-label="Toggle fullscreen"><Maximize size={18}/></button></div></div></>}
        <div className="film-footer-bottom"><span>{started ? silent?'Caption-only playback':'Narrated by Kore' : 'THE LIWA FARMS DEMO'}</span><button ref={sourceButton} onClick={openSources}><BookOpen size={14}/> Sources & calculation</button></div>
      </footer>
    </div>
    {sources && <div className="film-sources" role="dialog" aria-modal="true" aria-labelledby="film-sources-title"><header><span className="film-kicker">THE EVIDENCE</span><button onClick={()=>{setSources(false)}} aria-label="Close sources"><X size={20}/></button></header><h2 id="film-sources-title">Inspect the assumptions.</h2><p>Annual steady-state gross sales for an illustrative 10-hectare farm. Costs are excluded; yields, prices and buyer demand still require validation.</p><table><thead><tr><th>Scenario</th><th>AED / farm</th><th>Farms</th><th>USD / year</th></tr></thead><tbody>{[['Conservative','576,480','200','31.4M'],['Moderate','2,302,110','500','313.4M'],['Ambitious','3,148,205','1,000','857.2M']].map(row=><tr key={row[0]}>{row.map((cell,i)=><td key={i}>{cell}</td>)}</tr>)}</tbody></table><p><b>Moderate calculation:</b> AED 2,557,900 product value × 90% sales realization = AED {ECONOMICS.farm.toLocaleString()}. USD conversion: divide by 3.6725.</p><p><b>Adoption:</b> 500 farms = 25% of an assumed 2,000 eligible farms. The pool is a planning assumption, not a verified census. At 400 farms (20%), the same model gives USD 250.7M/year.</p><p><b>Main sensitivity:</b> Salicornia supplies about 82% of product value. At AED 15/kg instead of 35/kg, the 500-farm projection falls to about USD 166.4M/year.</p><ul><li><a href="https://gulffruits.com/products/sea-asparagus-netherlands-holland" target="_blank" rel="noreferrer">Gulf Fruits</a> — AED 120 per 900 g–1 kg retail; farmgate price is assumed.</li><li><a href="https://www.biosaline.org/news/2018-05-10-6466" target="_blank" rel="noreferrer">ICBA</a> — 23.7 t/ha fresh-shoot research yield; model uses 20 t/ha/year.</li><li><a href="https://www.indexbox.io/blog/salt-world-market-overview-2024-8/" target="_blank" rel="noreferrer">IndexBox</a> — USD 64/t global salt export benchmark; AED 500/t needs a premium.</li><li><a href="https://users.ugent.be/~psorgelo/A4BreportClosingMayJune2024/FAO%20Artemia%20Manual%202024.pdf" target="_blank" rel="noreferrer">FAO Artemia manual</a> — production context; local price remains assumed.</li><li><a href="https://www.statista.com/statistics/825997/uae-average-yield-of-palm-dates/" target="_blank" rel="noreferrer">Statista date yield</a> — 6.62 t/ha working input remains unverified.</li><li><a href="https://ead.gov.ae/-/media/Project/EAD/EAD/Documents/Resources/Soil-Salinity-Management-Plan.pdf" target="_blank" rel="noreferrer">EAD soil salinity plan</a> — more than 80% affected irrigated land across Abu Dhabi Emirate.</li><li><a href="https://www.unep.org/en/news-and-stories/story/five-things-know-about-desalination" target="_blank" rel="noreferrer">UNEP desalination context</a> — brine management risks; 40% recovery is illustrative.</li></ul><a className="film-document-link" href={calculationUrl} download="ECONOMIC_CALCULATION_WITH_SOURCES.md">Download full calculation & source register <ArrowUpRight size={16}/></a></div>}
  </div>
}
