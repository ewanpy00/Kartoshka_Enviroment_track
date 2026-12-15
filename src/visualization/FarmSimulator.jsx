import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Sky, AdaptiveDpr } from '@react-three/drei'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { Move3d, Play, Square, X, RotateCcw } from 'lucide-react'
import {
  ZONES,
  NODES,
  TOUR_STOPS,
  OVERVIEW,
  sunPosition,
  seeded,
} from './farmLayout'
import { useSettings } from '../settings/SettingsContext'
import { STAGE_STORY } from './stageStory'
import {
  WellHead,
  PalmGrove,
  SalicorniaBeds,
  ShrimpBasin,
  SaltPans,
  SoilPlots,
  FlowPipe,
  Person,
} from './farmPieces'
import './FarmSimulator.css'

const lerp = (a, b, t) => a + (b - a) * t
/** Smootherstep: zero velocity AND zero acceleration at both ends. */
const ease = (t) => t * t * t * (t * (6 * t - 15) + 10)

/* ---------------- desert floor ---------------- */
function Terrain() {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(320, 200, 80, 52)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      // Keep the built pad dead flat, let dunes rise only beyond the site.
      const falloff = Math.min(
        1,
        Math.max(0, (Math.abs(x) - 68) / 40, (Math.abs(y) - 28) / 28)
      )
      const dune =
        Math.sin(x * 0.045) * Math.cos(y * 0.062) * 2.4 +
        Math.sin(x * 0.014 + y * 0.021) * 1.5
      pos.setZ(i, dune * falloff)
    }
    g.computeVertexNormals()
    return g
  }, [])

  return (
    <mesh geometry={geometry} rotation-x={-Math.PI / 2} receiveShadow>
      <meshStandardMaterial color="#d3c09b" roughness={1} />
    </mesh>
  )
}

function AccessTrack() {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 22]} receiveShadow>
      <planeGeometry args={[150, 5.5]} />
      <meshStandardMaterial color="#c0ae88" roughness={1} />
    </mesh>
  )
}

function Scrub() {
  const bushes = useMemo(() => {
    const rand = seeded(91)
    return Array.from({ length: 56 }, () => {
      const x = (rand() - 0.5) * 280
      const z = (rand() - 0.5) * 170
      return Math.abs(x) < 68 && Math.abs(z) < 30
        ? null
        : { x, z, s: 0.4 + rand() * 0.7 }
    }).filter(Boolean)
  }, [])

  return (
    <group>
      {bushes.map((b, i) => (
        <mesh key={i} castShadow position={[b.x, b.s * 0.3, b.z]} scale={b.s}>
          <dodecahedronGeometry args={[0.7, 0]} />
          <meshStandardMaterial color="#8a8352" roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

/**
 * Image-based lighting, generated rather than downloaded.
 *
 * Glossy surfaces need something to reflect — without an environment map a
 * "shiny" material just looks flat grey. RoomEnvironment builds that map
 * procedurally, so we get real reflections with no external HDR file and no
 * network request.
 */
function ProceduralEnvironment({ intensity = 0.55 }) {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const room = new RoomEnvironment()
    const target = pmrem.fromScene(room, 0.04)
    scene.environment = target.texture
    scene.environmentIntensity = intensity
    return () => {
      scene.environment = null
      target.texture.dispose()
      room.dispose?.()
      pmrem.dispose()
    }
  }, [gl, scene, intensity])

  return null
}

/* ---------------- sun + shadow rig ---------------- */
function SunRig({ sunHours }) {
  const sun = useMemo(() => sunPosition(sunHours), [sunHours])
  const intensity = 0.9 + (sunHours - 4) / 10

  return (
    <>
      <Sky
        sunPosition={sun}
        turbidity={7}
        rayleigh={0.6}
        mieCoefficient={0.004}
      />
      <hemisphereLight args={['#f1eedf', '#bba780', 0.65]} />
      <ambientLight intensity={0.28} />
      <directionalLight
        position={[sun[0] * 0.5, sun[1] * 0.5, sun[2] * 0.5]}
        intensity={intensity}
        color="#fff3dd"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0006}
        shadow-camera-left={-88}
        shadow-camera-right={88}
        shadow-camera-top={58}
        shadow-camera-bottom={-58}
        shadow-camera-near={1}
        shadow-camera-far={260}
      />
    </>
  )
}

/* ---------------- zone label ---------------- */
function StageButton({ zone, index, caption, active, dimmed, onSelect }) {
  return (
    <button
      type="button"
      className={`farm-label ${active ? 'is-active' : ''} ${
        dimmed ? 'is-dimmed' : ''
      }`}
      style={{ '--zone': zone.color }}
      onClick={onSelect}
      aria-pressed={active}
      aria-label={`${zone.label}, ${caption}`}
    >
      <span className="farm-label-dot">
        {String(index + 1).padStart(2, '0')}
      </span>
      <span className="farm-label-text">
        <strong>{zone.label}</strong>
        <em>{caption}</em>
      </span>
    </button>
  )
}

/**
 * Frames the whole site for whatever shape the panel actually is.
 *
 * The overview camera used to be a fixed position, which assumed a wider panel
 * than it gets inside the dashboard column — the end zones and their labels
 * fell outside the canvas. This solves for the distance that fits the site
 * bounds, including perspective at the near end of the row.
 */
function FitCamera({ enabled, resetKey }) {
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls)
  const size = useThree((s) => s.size)

  useEffect(() => {
    if (!enabled || !controls || !size.width || !size.height) return

    const target = new THREE.Vector3(...OVERVIEW.target)
    const dir = new THREE.Vector3(...OVERVIEW.camera).sub(target).normalize()

    // Keep a small margin around the actual station footprints.
    const sideMarginPx = Math.min(36, size.width * 0.08)
    const usable = Math.max(0.6, 1 - (2 * sideMarginPx) / size.width)
    const vFov = THREE.MathUtils.degToRad(camera.fov)
    camera.aspect = size.width / size.height
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect)
    const right = new THREE.Vector3().crossVectors(camera.up, dir).normalize()
    const up = new THREE.Vector3().crossVectors(dir, right).normalize()
    // Fit all corners in camera space, including the closer end of the row.
    // A width-only fit clips the well when the overview is viewed obliquely.
    let dist = 0
    const fitPoint = (x, y, z) => {
      const offset = new THREE.Vector3(x, y, z).sub(target)
      const depth = offset.dot(dir)
      dist = Math.max(
        dist,
        depth + Math.abs(offset.dot(right)) / (Math.tan(hFov / 2) * usable),
        depth + Math.abs(offset.dot(up)) / (Math.tan(vFov / 2) * 0.85)
      )
    }
    ZONES.forEach((zone, i) => {
      for (const x of [-zone.halfWidth - 0.8, zone.halfWidth + 0.8]) {
        for (const y of [0, zone.id === 'palms' ? 13 : 3.5]) {
          for (const z of [-11, 11]) fitPoint(NODES[i].x + x, y, z)
        }
      }
    })
    // Include the separate fresh-water flush line behind the first two stations.
    fitPoint(NODES[0].x, 2, -16)
    fitPoint(NODES[1].x, 2, -16)
    camera.position.copy(target).addScaledVector(dir, dist)
    camera.updateProjectionMatrix()
    controls.target.copy(target)
    controls.update()
  }, [enabled, camera, controls, size.width, size.height, resetKey])

  return null
}

/* ---------------- guided tour camera ---------------- */
function TourRig({
  active,
  stopIndex,
  onArrive,
  onAdvance,
  travel,
  hold,
  arcHeight,
  drift,
  paused = false,
  transitionKey,
}) {
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls)
  const run = useRef({
    from: null,
    progress: 0,
    holdTime: 0,
    arrived: false,
    handedOff: false,
  })
  // Written during render, not in an effect, so a slider move reaches the
  // frame loop immediately. useFrame's callback can lag one commit behind.
  const live = useRef({})
  live.current = {
    active,
    stopIndex,
    onArrive,
    onAdvance,
    travel,
    hold,
    arcHeight,
    drift,
    paused,
  }

  // Snapshot where we are departing from whenever the stop changes.
  useEffect(() => {
    run.current = {
      from: {
        camera: camera.position.toArray(),
        target: controls ? controls.target.toArray() : [0, 3, 0],
      },
      progress: 0,
      holdTime: 0,
      arrived: false,
      handedOff: false,
    }
  }, [stopIndex, active, camera, controls, transitionKey])

  useFrame((_, delta) => {
    const pace = live.current
    if (!pace.active || pace.paused || !controls) return
    const r = run.current
    if (!r.from) return

    const dt = Math.min(delta, 0.1)
    // Advance by fraction of the move, so a new travel time changes speed
    // now instead of rewriting how far along we already are.
    const travelNow = Math.max(Number(pace.travel) || 0.05, 0.05)
    const holdNow = Math.max(Number(pace.hold) || 0, 0)
    if (r.progress < 1) r.progress = Math.min(r.progress + dt / travelNow, 1)
    const t = r.progress
    const e = ease(t)

    // Lift through the middle of the move so it arcs instead of dollying
    // dead straight, which is most of what reads as "robotic".
    const arc = Math.sin(Math.PI * t) * pace.arcHeight

    // Once settled, keep breathing slightly — a frozen camera looks dead.
    const idle = t >= 1 ? r.holdTime : 0
    const driftX = Math.sin(idle * 0.45) * 0.8 * pace.drift
    const driftY = Math.sin(idle * 0.33 + 1.1) * 0.4 * pace.drift

    const stop = TOUR_STOPS[pace.stopIndex]
    camera.position.set(
      lerp(r.from.camera[0], stop.camera[0], e) + driftX,
      lerp(r.from.camera[1], stop.camera[1], e) + arc + driftY,
      lerp(r.from.camera[2], stop.camera[2], e)
    )
    controls.target.set(
      lerp(r.from.target[0], stop.target[0], e),
      lerp(r.from.target[1], stop.target[1], e),
      lerp(r.from.target[2], stop.target[2], e)
    )
    controls.update()

    // Flow starts the moment the camera actually settles on the stage.
    if (t >= 1 && !r.arrived) {
      r.arrived = true
      pace.onArrive(pace.stopIndex)
    }
    if (t >= 1) r.holdTime += dt
    // Fire once: the state update is async, so without this guard every frame
    // until it lands would advance again and skip stops.
    if (t >= 1 && r.holdTime >= holdNow && !r.handedOff) {
      r.handedOff = true
      pace.onAdvance()
    }
  })

  return null
}

/* ---------------- the site ---------------- */
function FarmSite({
  wellSalinity,
  pumpStatus,
  focusZone,
  flowSpeed,
  stageSalinity,
  response,
  pinnedZone,
  onPickZone,
}) {
  // Each stage's appearance now tracks its dose-response factor, so the scene
  // shows the same biology the revenue figures are built on: starve the
  // Salicornia of salt and the beds visibly thin out.
  const r = response || {}
  const vigour = 0.45 + (r.salicornia ?? 0.5) * 0.85
  const soilHealth = 0.3 + (r.palms ?? 0.5) * 0.8
  const shrimpLevel = 0.45 + (r.shrimp ?? 0.5) * 0.75
  const saltCrust = 0.25 + (r.salt ?? 0.5) * 1.15

  const bodies = [
    <WellHead />,
    <PalmGrove />,
    <SalicorniaBeds vigour={vigour} />,
    <ShrimpBasin level={shrimpLevel} density={r.shrimp ?? 0.5} />,
    <SaltPans crust={saltCrust} />,
    <SoilPlots health={soilHealth} />,
  ]

  const touring = focusZone !== null && focusZone !== undefined

  return (
    <group>
      <Terrain />
      <AccessTrack />
      <Scrub />

      {ZONES.map((zone, i) => (
        <group
          key={zone.id}
          position={[NODES[i].x, 0, NODES[i].z]}
          onClick={(event) => {
            event.stopPropagation()
            onPickZone?.(i)
          }}
        >
          <mesh receiveShadow position={[0, -0.08, 0]}>
            <boxGeometry args={[zone.halfWidth * 2 + 1.6, 0.16, 22]} />
            <meshStandardMaterial color="#c9bfa3" roughness={0.95} />
          </mesh>
          <mesh position={[0, 0.035, 10.8]}>
            <boxGeometry args={[zone.halfWidth * 2 + 1.6, 0.08, 0.22]} />
            <meshStandardMaterial
              color={zone.color}
              roughness={0.7}
              emissive={zone.color}
              emissiveIntensity={
                (touring ? focusZone === i : pinnedZone === i) ? 0.35 : 0
              }
            />
          </mesh>
          {bodies[i]}
        </group>
      ))}

      {/* Trimmed to each zone's footprint edge so the run crosses open ground. */}
      {ZONES.slice(0, -1).map((zone, i) => {
        // A zone with no pumpKey has no outbound line. The cascade stops at the
        // salt pans — nothing flows onward to the soil, which is the whole point.
        if (!zone.pumpKey) return null
        const a = NODES[i]
        const b = NODES[i + 1]
        const d = Math.max(Math.hypot(b.x - a.x, b.z - a.z), 0.001)
        const ux = (b.x - a.x) / d
        const uz = (b.z - a.z) / d
        // While touring, run the pipes either side of the stage in view so the
        // water is moving exactly when the camera gets there.
        const forced = touring && (i === focusZone || i === focusZone - 1)
        return (
          <FlowPipe
            key={zone.id}
            from={[a.x + ux * zone.halfWidth, a.z + uz * zone.halfWidth]}
            to={[
              b.x - ux * ZONES[i + 1].halfWidth,
              b.z - uz * ZONES[i + 1].halfWidth,
            ]}
            active={forced || !!pumpStatus?.[zone.pumpKey]}
            color={zone.color}
            speed={flowSpeed}
          />
        )
      })}

      {/* Night flush. Routed behind the main run and carrying the FRESHEST
          water on the site onto the palm root zone, to leach salt downward.
          Deliberately not fed from the pans: brine never touches soil. */}
      <FlowPipe
        from={[NODES[0].x, NODES[0].z - 15]}
        to={[NODES[1].x, NODES[1].z - 15]}
        y={1.35}
        active={!!pumpStatus?.flushSoil}
        color="#38bdf8"
        speed={flowSpeed}
      />

      {[0, 2, 4].map((i, n) => (
        <Person
          key={i}
          position={[NODES[i].x + 6.2, 0, NODES[i].z + 8.4]}
          rotation={[-0.6, 2.1, -2.4][n]}
          color={['#1d4ed8', '#b45309', '#334155'][n]}
        />
      ))}
    </group>
  )
}

/* ---------------- public component ---------------- */
export default function FarmSimulator({
  wellSalinity = 600,
  pumpStatus = {},
  sunHours = 10,
  farmCount = 1,
  stageSalinity = null,
  response = null,
  revenue = null,
  controls = null,
  links = [],
}) {
  const [viewRevision, setViewRevision] = useState(0)
  const [tour, setTour] = useState({ active: false, stop: 0 })
  const [demoTour, setDemoTour] = useState(null)
  const [focusZone, setFocusZone] = useState(null)
  // A stage the user clicked. The tour overrides it while running.
  const [pinnedZone, setPinnedZone] = useState(null)
  // Read outside the Canvas and pass down as props — R3F v8 does not bridge
  // React context across the reconciler boundary.
  const { settings } = useSettings()

  useEffect(() => {
    const command = ({ detail }) => {
      if (detail.action === 'go') {
        setDemoTour(detail)
        setFocusZone(null)
        setTour({ active: true, stop: detail.stop })
      } else if (detail.action === 'pause') {
        setDemoTour((value) => value ? { ...value, paused: detail.paused } : value)
      } else if (detail.action === 'stop') {
        setDemoTour(null)
        setFocusZone(null)
        setTour({ active: false, stop: 0 })
      }
    }
    window.addEventListener('demo-tour-command', command)
    return () => window.removeEventListener('demo-tour-command', command)
  }, [])

  const stop = TOUR_STOPS[tour.stop]
  const shownIndex = tour.active ? focusZone : pinnedZone
  const activeZone = shownIndex != null ? ZONES[shownIndex] : null

  const startTour = () => {
    setFocusZone(null)
    setTour({ active: true, stop: 0 })
  }

  const stopTour = () => {
    setDemoTour(null)
    setFocusZone(null)
    setTour({ active: false, stop: 0 })
  }

  const handleArrive = (index) => {
    setFocusZone(TOUR_STOPS[index].index ?? null)
    if (demoTour) window.dispatchEvent(new CustomEvent('demo-tour-arrive', {
      detail: { requestId: demoTour.requestId, stop: index, stage: TOUR_STOPS[index].id },
    }))
  }

  const handleAdvance = () => {
    setFocusZone(null)
    setTour((t) => {
      if (!t.active) return t
      const next = t.stop + 1
      return next >= TOUR_STOPS.length
        ? { active: false, stop: 0 }
        : { active: true, stop: next }
    })
  }

  return (
    <div className="farm-simulator is-stage" data-demo-tour-speed={demoTour?.speed} data-tour-stop={tour.active ? TOUR_STOPS[tour.stop].id : undefined}>
      <header className="farm-toolbar">
        <div className="tour-bar">
          <button
            type="button"
            className={`tour-btn ${tour.active ? 'is-running' : ''}`}
            onClick={tour.active ? stopTour : startTour}
          >
            {tour.active ? (
              <Square size={13} strokeWidth={2.5} />
            ) : (
              <Play size={13} strokeWidth={2.5} />
            )}
            {tour.active ? 'Stop tour' : 'Play tour'}
          </button>
          {tour.active && (
            <>
              <span className="tour-step">
                <strong>{stop.label}</strong>
                <em>{stop.note}</em>
                <em>
                  {demoTour ? `${demoTour.speed}× · narration follows the camera` : `${Number(settings.tourTravel).toFixed(1)}s move · ${Number(settings.tourHold).toFixed(1)}s hold`}
                </em>
              </span>
              <span className="tour-dots" aria-hidden="true">
                {TOUR_STOPS.map((s, i) => (
                  <i key={i} className={i === tour.stop ? 'is-on' : ''} />
                ))}
              </span>
            </>
          )}
        </div>
        <nav className="stage-links" aria-label="Sections">
          <button
            type="button"
            onClick={() => {
              stopTour()
              setPinnedZone(null)
              setViewRevision((value) => value + 1)
            }}
          >
            <RotateCcw size={14} />
            <span>Reset view</span>
          </button>
          {links.map((link) => (
            <button key={link.id} type="button" onClick={link.onSelect}>
              {link.icon}
              <span>{link.label}</span>
            </button>
          ))}
        </nav>
      </header>
      <div className="farm-viewport" aria-label="Interactive 3D farm">
        <Canvas
          shadows="soft"
          dpr={[1, 2]}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            // Filmic response curve instead of a linear clamp: highlights roll
            // off instead of blowing out, which is most of what separates
            // "rendered" from "flat" on bright desert surfaces.
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
          camera={{ position: OVERVIEW.camera, fov: 40, near: 0.5, far: 600 }}
        >
          <Suspense fallback={null}>
            <ProceduralEnvironment />
            <SunRig sunHours={sunHours} />
            <FarmSite
              wellSalinity={wellSalinity}
              pumpStatus={pumpStatus}
              focusZone={focusZone}
              flowSpeed={settings.flowSpeed}
              stageSalinity={stageSalinity}
              response={response}
              pinnedZone={pinnedZone}
              onPickZone={(i) => setPinnedZone((p) => (p === i ? null : i))}
            />
          </Suspense>

          <OrbitControls
            makeDefault
            target={OVERVIEW.target}
            enabled={!tour.active}
            enableDamping
            dampingFactor={0.06}
            minDistance={18}
            maxDistance={400}
            maxPolarAngle={Math.PI / 2.12}
            minPolarAngle={0.18}
          />
          <FitCamera enabled={!tour.active} resetKey={viewRevision} />
          <TourRig
            active={tour.active}
            stopIndex={tour.stop}
            onArrive={handleArrive}
            onAdvance={handleAdvance}
            travel={settings.tourTravel / (demoTour?.speed || 1)}
            hold={demoTour ? Infinity : settings.tourHold}
            paused={demoTour?.paused}
            transitionKey={demoTour?.requestId}
            arcHeight={settings.cameraArc}
            drift={settings.idleDrift}
          />
          <AdaptiveDpr pixelated />
        </Canvas>
      </div>
      <div className="farm-view-caption">
        <span className="simulator-hint">
          <Move3d size={14} strokeWidth={2} />
          Drag to orbit · click a stage
        </span>
        <span className="simulator-scalebar">
          <span className="simulator-scalebar-line" />
          ~120 m across · figures are 1.75 m
        </span>
      </div>
      <nav className="farm-stage-selector" aria-label="Farm stages">
        {ZONES.map((zone, i) => (
          <StageButton
            key={zone.id}
            zone={zone}
            index={i}
            caption={
              STAGE_STORY[zone.id]?.terminal
                ? 'no brine in'
                : `${Math.round(
                    stageSalinity?.[zone.id] ?? wellSalinity
                  ).toLocaleString()} ppm`
            }
            active={tour.active ? i === focusZone : i === pinnedZone}
            dimmed={tour.active && focusZone != null && i !== focusZone}
            onSelect={() => {
              if (tour.active) stopTour()
              setPinnedZone((value) => (value === i ? null : i))
            }}
          />
        ))}
      </nav>
      <StageCard
        zone={activeZone}
        revenue={revenue}
        response={response}
        ppm={
          activeZone && !STAGE_STORY[activeZone.id]?.terminal
            ? stageSalinity?.[activeZone.id]
            : null
        }
        onDismiss={() => setPinnedZone(null)}
        pinned={pinnedZone !== null}
      />
      {controls && <div className="stage-controls">{controls}</div>}
    </div>
  )
}

/** The "so what" for whichever stage is in view: product, benefit, money. */
function StageCard({ zone, revenue, response, ppm, onDismiss, pinned }) {
  if (!zone) return null
  const story = STAGE_STORY[zone.id]
  if (!story) return null

  const money = story.revenueKey ? revenue?.[story.revenueKey] : null
  const kg = story.kgKey ? revenue?.[story.kgKey] : null
  const perform = story.responseKey ? response?.[story.responseKey] : null

  return (
    <aside
      className={`stage-card ${story.wideImage ? 'has-wide-image' : ''}`}
      style={{ '--stage': story.accent }}
    >
      {story.image && (
        <div
          className="stage-card-image"
          style={{ backgroundImage: `url(${story.image})` }}
          role="img"
          aria-label={story.product}
        />
      )}
      <div className="stage-card-body">
        <span className="stage-card-step">
          Step {story.step} · {zone.label}
          {Number.isFinite(ppm) && (
            <em>{Math.round(ppm).toLocaleString()} ppm</em>
          )}
        </span>
        <strong className="stage-card-product">{story.product}</strong>
        <p className="stage-card-benefit">{story.benefit}</p>

        {(money != null || perform != null) && (
          <div className="stage-card-figures">
            {money != null && (
              <span className="stage-card-money">
                {Math.round(money)} <i>AED/day</i>
              </span>
            )}
            {kg != null && (
              <span className="stage-card-kg">{kg.toFixed(1)} kg/day</span>
            )}
            {perform != null && (
              <span className="stage-card-perf">
                <i style={{ width: `${Math.round(perform * 100)}%` }} />
                {Math.round(perform * 100)}% of best
              </span>
            )}
          </div>
        )}
      </div>
      {pinned && (
        <button
          type="button"
          className="stage-card-close"
          onClick={onDismiss}
          aria-label="Close"
        >
          <X size={14} strokeWidth={2.5} />
        </button>
      )}
    </aside>
  )
}
