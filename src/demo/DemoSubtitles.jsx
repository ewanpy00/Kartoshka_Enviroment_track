import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, Square } from 'lucide-react'
import './DemoSubtitles.css'

export default function DemoSubtitles() {
  const [state, setState] = useState(null)
  useEffect(() => {
    const update = ({ detail }) => setState(detail)
    window.addEventListener('platform-demo-state', update)
    return () => window.removeEventListener('platform-demo-state', update)
  }, [])
  if (!state?.cue) return null
  const action = (value) => window.dispatchEvent(new CustomEvent('platform-demo-control', { detail: { action: value } }))
  const moving = state.status === 'Moving camera' || state.status === 'Preparing'
  return (
    <section className={`demo-subtitles${state.paused ? ' is-paused' : ''}`} aria-label="Demo narration" data-cue-id={state.cue.id}>
      <div className="demo-subtitles-meta">
        <span>{state.cue.scene} <i aria-hidden="true">/</i> {state.index + 1} of {state.total}</span>
        <span>{state.paused ? (state.status.startsWith('Click') ? state.status : 'Paused') : moving ? state.status : 'Narrated demo'}</span>
      </div>
      <p className="demo-subtitles-text" aria-live="polite" aria-atomic="true">{moving ? '…' : state.cue.text}</p>
      <div className="demo-subtitles-controls" aria-label="Presenter controls">
        <button type="button" onClick={() => action('previous')} aria-label="Previous line" title="Previous line (←)"><ChevronLeft size={18} /><span>Previous</span></button>
        <button type="button" onClick={() => action('pause')} aria-label={state.paused ? 'Resume demo' : 'Pause demo'} title="Pause or resume (Space)">{state.paused ? <Play size={16} /> : <Pause size={16} />}<span>{state.paused ? 'Resume' : 'Pause'}</span></button>
        <button type="button" onClick={() => action('next')} aria-label="Next line" title="Next line (→)"><span>Next</span><ChevronRight size={18} /></button>
        <button type="button" onClick={() => action('end')} aria-label="Stop demo" title="Stop demo"><Square size={15} /><span>Stop</span></button>
      </div>
    </section>
  )
}
