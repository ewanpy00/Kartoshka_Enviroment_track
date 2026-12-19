import { useEffect, useRef, useState } from 'react'
import {
  Maximize,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  ArrowUpRight,
  RotateCcw,
} from 'lucide-react'
import script from './script.json'
import clock from './clock.json'
import narration from './narration.mp3'
import {
  Coast,
  Membrane,
  Impacts,
  Farms,
  Returns,
  Proof,
  Finale,
} from './Scenes'
import Simulation from './Simulation'
import './DemoFilm.css'

const { starts, total } = clock
const boundaries = starts.map((c) => c[0])
const indexAt = (list, time) =>
  Math.max(
    0,
    list.findLastIndex((start) => start <= time),
  )
const pad = (n) => String(n).padStart(2, '0')
const format = (t) => pad(Math.floor(t / 60)) + ':' + pad(Math.floor(t % 60))
const clamp = (t) => Math.max(0, Math.min(t, total))

function Mark() {
  return <img src="/halocycle.svg" width="42" height="42" alt="" />
}

export function Welcome({ onPlay, onExplore }) {
  return (
    <div className="lf lf-welcome">
      <section aria-labelledby="welcome-title">
        <Mark />
        <p>Environment track</p>
        <h1 id="welcome-title">Halocycle</h1>
        <div>
          See how a farm can turn salty water into crops, feed and salt.
        </div>
        <div className="lf-choices">
          <button onClick={onPlay}>
            <Play size={19} fill="currentColor" /> Play the demo
          </button>
          <button onClick={onExplore}>
            Explore the platform <ArrowUpRight size={20} />
          </button>
        </div>
      </section>
    </div>
  )
}

export default function DemoFilm({ onExit }) {
  const audio = useRef(),
    frame = useRef(),
    dragging = useRef(null)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [volume, setVolume] = useState(1)
  const [muted, setMuted] = useState(false)
  const [error, setError] = useState('')
  const part = indexAt(boundaries, time)
  const cue = indexAt(starts[part], time)
  const Scene =
    part === 0
      ? cue === 0
        ? Coast
        : cue < 3
          ? Membrane
          : Impacts
      : [null, Farms, Simulation, Returns, Proof, Finale][part]
  const done = time >= total
  const seek = (t) => {
    audio.current.currentTime = clamp(t)
    setTime(clamp(t))
  }
  function play() {
    setError('')
    audio.current.play().catch((e) => {
      if (e.name !== 'AbortError')
        setError('Playback paused. Press play to retry.')
    })
  }
  function toggle() {
    if (!audio.current.paused) return audio.current.pause()
    if (done) seek(0)
    play()
  }
  function fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen()
    else
      frame.current
        .requestFullscreen?.()
        .catch(() => setError('Fullscreen unavailable'))
  }
  useEffect(() => {
    play()
  }, [])
  useEffect(() => {
    if (!playing) return
    let id
    function tick() {
      setTime(clamp(audio.current.currentTime))
      id = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(id)
  }, [playing])
  useEffect(() => {
    function keyboard(e) {
      if (e.altKey || e.metaKey || e.ctrlKey) return
      if (e.key === 'Escape') return onExit()
      if (e.target.tagName === 'INPUT' && e.key.startsWith('Arrow')) return
      const action = {
        ' ': toggle,
        k: toggle,
        m: () => setMuted((v) => !v),
        f: fullscreen,
        arrowright: () => seek(time + 5),
        arrowleft: () => seek(time - 5),
        home: () => seek(0),
        end: () => seek(total),
      }[e.key.toLowerCase()]
      if (action) {
        e.preventDefault()
        action()
      }
    }
    window.addEventListener('keydown', keyboard)
    return () => window.removeEventListener('keydown', keyboard)
  })
  function move(e) {
    const { left, width } = e.currentTarget.getBoundingClientRect()
    seek(((e.clientX - left) / width) * total)
  }
  const at = time - starts[part][cue]
  const entering =
    (cue === 0 && part > 0) || (part === 0 && (cue === 1 || cue === 3))
  const transition = entering ? Math.max(0, 1 - at / 0.55) ** 3 : 0
  const progress =
    at /
    ((starts[part][cue + 1] ?? boundaries[part + 1] ?? total) -
      starts[part][cue])
  return (
    <div
      ref={frame}
      className="lf"
      role="dialog"
      aria-label="Halocycle film"
      aria-modal="true"
    >
      <audio
        ref={audio}
        src={narration}
        preload="auto"
        muted={muted}
        onPlay={() => setPlaying(true)}
        onPause={(e) => {
          setPlaying(false)
          setTime(clamp(e.currentTarget.currentTime))
        }}
        onEnded={(e) => {
          if (e.currentTarget.ended) {
            setPlaying(false)
            setTime(total)
          }
        }}
        onError={() => setError('Narration could not load. Reload to retry.')}
      />
      <header>
        <strong>
          <Mark />
          Halocycle
        </strong>
        <div className="lf-track">
          Environment <span> / </span> Part {pad(part + 1)} <span> / </span>{' '}
          {script[part][0]}
        </div>
        <nav>
          {script.map(([title], i) => (
            <button
              key={title}
              title={title}
              aria-current={part === i ? 'step' : undefined}
              onClick={() => seek(boundaries[i])}
            />
          ))}
        </nav>
        <button onClick={onExit}>
          Explore platform <ArrowUpRight />
        </button>
      </header>
      <main>
        <div
          className="lf-art"
          style={{
            opacity: 1 - 0.45 * transition,
            transform: `scale(${1 - 0.025 * transition})`,
          }}
        >
          <Scene
            {...{ cue, at, progress, playing, seek, onExit }}
            t={time - boundaries[part]}
            replay={() => {
              seek(0)
              play()
            }}
          />
        </div>
      </main>
      <div className="lf-caption" aria-live="off">
        <span>{error || script[part][1][cue]}</span>
      </div>
      <footer>
        <div
          className="lf-line"
          role="slider"
          aria-label="Film time"
          tabIndex={0}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={time}
          aria-valuetext={format(time)}
          onPointerDown={(e) => {
            dragging.current = !audio.current.paused
            audio.current.pause()
            e.currentTarget.setPointerCapture(e.pointerId)
            move(e)
          }}
          onPointerMove={(e) => {
            if (dragging.current !== null) move(e)
          }}
          onLostPointerCapture={() => {
            const resume = dragging.current
            dragging.current = null
            if (resume && audio.current.currentTime < total) play()
          }}
        >
          {boundaries.map((start, i) => {
            const length = (boundaries[i + 1] ?? total) - start
            return (
              <i key={start} style={{ width: (length / total) * 100 + '%' }}>
                <b
                  style={{
                    width:
                      Math.max(0, Math.min(1, (time - start) / length)) * 100 +
                      '%',
                  }}
                />
              </i>
            )
          })}
          <em style={{ left: (time / total) * 100 + '%' }} />
        </div>
        <div className="lf-controls">
          <button
            title="Previous part"
            onClick={() => seek(boundaries[part - 1] ?? 0)}
          >
            <SkipBack />
          </button>
          <button
            className="lf-play"
            title={playing ? 'Pause' : done ? 'Replay' : 'Play'}
            onClick={toggle}
          >
            {playing ? <Pause /> : done ? <RotateCcw /> : <Play />}
          </button>
          <button
            title="Next part"
            onClick={() => seek(boundaries[part + 1] ?? total)}
          >
            <SkipForward />
          </button>
          <time>
            {format(time)} <span>/ {format(total)}</span>
          </time>
          <button
            title={muted ? 'Unmute' : 'Mute'}
            onClick={() => {
              if (!volume) {
                setVolume(1)
                audio.current.volume = 1
              }
              setMuted(!muted && !!volume)
            }}
          >
            {muted || !volume ? <VolumeX /> : <Volume2 />}
          </button>
          <input
            aria-label="Volume"
            type="range"
            min="0"
            max="1"
            step=".01"
            value={muted ? 0 : volume}
            onChange={(e) => {
              audio.current.volume = +e.target.value
              setVolume(+e.target.value)
              setMuted(false)
            }}
          />
          <button title="Fullscreen" onClick={fullscreen}>
            <Maximize />
          </button>
        </div>
      </footer>
    </div>
  )
}
