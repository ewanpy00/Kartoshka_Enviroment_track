import { useEffect, useMemo, useRef, useState } from 'react'
import { Cpu, Video, Camera, Activity, Zap, CircleAlert } from 'lucide-react'
import ControlEngine from '../core/controlEngine'
import {
  PUMP_ORDER,
  createMockDevice,
  parseReading,
  encodeCommand,
  isStale
} from '../hardware/serialContract'
import { useDemo } from '../demo/DemoContext'
import demoVideo from '../../assets/hardware-demo.mp4'
import './HardwarePhase.css'

const MODES = [
  { id: 'diagram', label: 'Connection', icon: Activity, hint: 'No device needed' },
  { id: 'camera', label: 'Live rig', icon: Camera, hint: 'Laptop camera' },
  { id: 'video', label: 'Recording', icon: Video, hint: 'Pre-recorded' }
]

const PUMP_LABELS = {
  wellToPalms: 'Well → Palms',
  palmsToSalicornia: 'Palms → Salicornia',
  salicorniaToShrimp: 'Salicornia → Shrimp',
  shrimpToSalt: 'Shrimp → Salt',
  flushSoil: 'Soil flush'
}

export default function HardwarePhase() {
  const [mode, setMode] = useState('diagram')
  const [reading, setReading] = useState(null)
  const [engine] = useState(() => new ControlEngine())
  const deviceRef = useRef(null)
  const videoRef = useRef(null)
  const demo = useDemo()

  // The guided pitch picks the mode, and starts the recording as soon as it
  // lands on it. Muted so autoplay is never blocked — in the pitch the
  // voice-over is carrying the room anyway.
  const scriptedMode = demo.running ? demo.directives.hardwareMode : null
  useEffect(() => {
    if (scriptedMode) setMode(scriptedMode)
  }, [scriptedMode])

  useEffect(() => {
    if (!demo.running || scriptedMode !== 'video') return
    const el = videoRef.current
    if (!el) return
    el.currentTime = 0
    el.play().catch(() => {})
  }, [demo.running, scriptedMode, mode])

  /**
   * The board is mocked until the probe lands, but it speaks the real wire
   * format — so going live is a source swap, not a rewrite. The loop here is
   * the one the Arduino will run: read, decide, command, read back.
   */
  useEffect(() => {
    const device = createMockDevice({ probe: false })
    deviceRef.current = device
    device.start((line) => {
      const parsed = parseReading(line)
      if (!parsed.ok) return
      setReading(parsed)
      // Only close relays once there is a real number to decide on.
      if (parsed.tds != null) {
        const { pumps } = engine.decide(parsed.tds, 10, 1, true)
        device.send(encodeCommand(pumps))
      }
    }, 1000)
    return () => device.stop()
  }, [engine])

  const connected = reading && !isStale(reading)
  const probe = reading?.probeAttached

  const status = useMemo(() => {
    if (!connected) return { tone: 'off', text: 'Board not connected' }
    if (!probe) return { tone: 'wait', text: 'Board online · probe not connected' }
    return { tone: 'live', text: 'Board online · probe reading' }
  }, [connected, probe])

  return (
    <main className="app-main hardware">
      <header className="hw-head">
        <div>
          <span className="hw-eyebrow">
            <Cpu size={14} strokeWidth={2.5} /> Phase 2 · Hardware
          </span>
          <h2>The same control logic, on a real board</h2>
        </div>

        <div className="hw-modes" role="tablist" aria-label="View">
          {MODES.map((m) => {
            const Icon = m.icon
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={mode === m.id}
                className={mode === m.id ? 'is-active' : ''}
                onClick={() => setMode(m.id)}
              >
                <Icon size={15} strokeWidth={2} />
                <span>{m.label}</span>
                <em>{m.hint}</em>
              </button>
            )
          })}
        </div>
      </header>

      <div className="hw-body">
        <section className="hw-stage">
          {mode === 'diagram' && <ConnectionDiagram reading={reading} connected={connected} />}
          {mode === 'camera' && <CameraView />}
          {mode === 'video' && (
            <video
              ref={videoRef}
              className="hw-video"
              src={demoVideo}
              controls
              playsInline
              muted={demo.running}
              preload="metadata"
            />
          )}
        </section>

        <aside className="hw-readout">
          <div className={`hw-status is-${status.tone}`}>
            <i />
            {status.text}
          </div>

          <div className="hw-reading">
            <span className="hw-reading-label">EC probe</span>
            {probe ? (
              <>
                <strong>{Math.round(reading.tds).toLocaleString()}</strong>
                <em>ppm{reading.temperature != null && ` · ${reading.temperature}°C`}</em>
              </>
            ) : (
              <>
                <strong className="is-empty">—</strong>
                <em>awaiting sensor</em>
              </>
            )}
          </div>

          <div className="hw-pumps">
            <h3>Relay channels</h3>
            {PUMP_ORDER.map((key, i) => (
              <div
                key={key}
                className={`hw-pump ${reading?.pumps?.[key] ? 'is-on' : ''}`}
              >
                <span className="hw-pump-ch">{i + 1}</span>
                <span className="hw-pump-name">{PUMP_LABELS[key]}</span>
                <span className="hw-pump-state">
                  {reading?.pumps?.[key] ? 'ON' : 'off'}
                </span>
              </div>
            ))}
          </div>

          {!probe && (
            <button
              type="button"
              className="hw-simulate"
              onClick={() => deviceRef.current?.attachProbe(5000)}
            >
              <Zap size={14} strokeWidth={2.5} />
              Simulate probe
            </button>
          )}

          <p className="hw-note">
            <CircleAlert size={13} strokeWidth={2} />
            Board is simulated until the TDS probe arrives. It speaks the real
            wire format, so connecting the Arduino changes the source only.
          </p>
        </aside>
      </div>
    </main>
  )
}

/* ---------------- connection diagram ---------------- */
function ConnectionDiagram({ reading, connected }) {
  const probe = reading?.probeAttached
  return (
    <div className="hw-diagram">
      <div className={`hw-node ${probe ? 'is-live' : 'is-waiting'}`}>
        <strong>EC / TDS probe</strong>
        <em>{probe ? `${Math.round(reading.tds).toLocaleString()} ppm` : 'not connected'}</em>
      </div>

      <div className={`hw-link ${probe ? 'is-live' : ''}`} />

      <div className={`hw-node ${connected ? 'is-live' : ''}`}>
        <strong>Arduino Uno</strong>
        <em>{connected ? 'running control logic' : 'offline'}</em>
      </div>

      <div className={`hw-link ${connected ? 'is-live' : ''}`} />

      <div className={`hw-node ${connected ? 'is-live' : ''}`}>
        <strong>Relay board</strong>
        <em>5 channels</em>
      </div>

      <div className="hw-fanout">
        {PUMP_ORDER.map((key, i) => (
          <div key={key} className={`hw-fan ${reading?.pumps?.[key] ? 'is-on' : ''}`}>
            <span className="hw-fan-line" />
            <span className="hw-fan-pump">{i + 1}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------------- camera ---------------- */
function CameraView() {
  const videoRef = useRef(null)
  const [error, setError] = useState(null)
  const [on, setOn] = useState(false)

  useEffect(() => {
    if (!on) return
    let stream
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then((s) => {
        stream = s
        if (videoRef.current) videoRef.current.srcObject = s
      })
      .catch((e) => setError(e.message || 'Camera unavailable'))
    return () => stream?.getTracks().forEach((t) => t.stop())
  }, [on])

  if (!on) {
    return (
      <div className="hw-camera-prompt">
        <Camera size={28} strokeWidth={1.6} />
        <p>Point the laptop camera at the rig.</p>
        <button type="button" onClick={() => setOn(true)}>
          Start camera
        </button>
      </div>
    )
  }

  if (error) {
    return (
      <div className="hw-camera-prompt is-error">
        <CircleAlert size={26} strokeWidth={1.8} />
        <p>{error}</p>
        <em>Use the Connection or Recording view instead.</em>
      </div>
    )
  }

  return <video ref={videoRef} className="hw-video" autoPlay playsInline muted />
}
