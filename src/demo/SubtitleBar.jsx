import { Pause, Play, SkipBack, SkipForward, Volume2, VolumeX, X } from 'lucide-react'
import { useDemo } from './DemoContext'
import './demo.css'

/**
 * The caption strip, pinned to the bottom while the guided pitch runs.
 * Controls are deliberately faint — they are for the presenter, not the room.
 */
export default function SubtitleBar() {
  const {
    running, paused, muted, cue, index, total,
    togglePause, toggleMute, next, prev, stop
  } = useDemo()

  if (!running || !cue) return null

  return (
    <div className="demo-bar" role="status" aria-live="polite">
      <div className="demo-progress" aria-hidden="true">
        <i style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>

      <p className="demo-caption" key={cue.id}>
        {cue.text}
      </p>

      <div className="demo-controls">
        <span className="demo-count">
          {index + 1} / {total}
        </span>
        <button type="button" onClick={prev} title="Previous line (←)">
          <SkipBack size={14} strokeWidth={2.5} />
        </button>
        <button
          type="button"
          onClick={togglePause}
          title={paused ? 'Resume (space)' : 'Pause (space)'}
        >
          {paused ? (
            <Play size={14} strokeWidth={2.5} />
          ) : (
            <Pause size={14} strokeWidth={2.5} />
          )}
        </button>
        <button type="button" onClick={next} title="Next line (→)">
          <SkipForward size={14} strokeWidth={2.5} />
        </button>
        <button
          type="button"
          onClick={toggleMute}
          title={muted ? 'Unmute the voice-over' : 'Mute the voice-over'}
        >
          {muted ? (
            <VolumeX size={14} strokeWidth={2.5} />
          ) : (
            <Volume2 size={14} strokeWidth={2.5} />
          )}
        </button>
        <button type="button" onClick={stop} title="End demo (esc)">
          <X size={14} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  )
}
