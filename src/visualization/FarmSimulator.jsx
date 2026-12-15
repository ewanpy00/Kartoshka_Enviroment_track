import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, OrbitControls, Sky, AdaptiveDpr } from '@react-three/drei'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { Move3d, Play, Square, X } from 'lucide-react'
import { ZONES, NODES, TOUR_STOPS, OVERVIEW, sunPosition, seeded } from './farmLayout'
import { useSettings } from '../settings/SettingsContext'
import { useDemo } from '../demo/DemoContext'
import { STAGE_STORY } from './stageStory'
import {
  WellHead,
  PalmGrove,
  SalicorniaBeds,
  ShrimpBasin,
  SaltPans,
  SoilPlots,
  FlowPipe,
  Person
} from './farmPieces'
import './FarmSimulator.css'

// Ground the camera fit in the real layout rather than magic numbers.
const SITE_SPAN =
  NODES[NODES.length - 1].x + ZONES[ZONES.length - 1].halfWidth -
  (NODES[0].x - ZONES[0].halfWidth)
const SITE_DEPTH_VIEW = 46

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
      <meshStandardMaterial color="#cbb492" roughness={1} />
    </mesh>
  )
}

function AccessTrack() {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 22]} receiveShadow>
      <planeGeometry args={[150, 5.5]} />
      <meshStandardMaterial color="#b3a184" roughness={1} />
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
      <Sky sunPosition={sun} turbidity={6} rayleigh={1.4} mieCoefficient={0.006} />
      <hemisphereLight args={['#cfe6ff', '#c2a883', 0.55]} />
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
function ZoneLabel({ position, zone, caption, active, dimmed, delay, onSelect }) {
  return (
    <Html position={position} center zIndexRange={[20, 0]} wrapperClass="farm-label-wrap">
      <div
        className={`farm-label ${active ? 'is-active' : ''} ${dimmed ? 'is-dimmed' : ''}`}
        style={{ '--zone': zone.color, animationDelay: `${delay}s` }}
        onPointerDown={(e) => { e.stopPropagation(); onSelect?.() }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelect?.()
          }
        }}
        role="button"
        tabIndex={0}
        aria-pressed={active}
        aria-label={`${zone.label}, ${caption}`}
      >
        <span className="farm-label-dot" style={{ backgroundColor: zone.color }} />
        <span className="farm-label-text">
          <strong>{zone.label}</strong>
          <em>{caption}</em>
        </span>
      </div>
    </Html>
  )
}

/**
 * Frames the whole site for whatever shape the panel actually is.
 *
 * The overview camera used to be a fixed position, which assumed a wider panel
 * than it gets inside the dashboard column — the end zones and their labels
 * fell outside the canvas. This solves for the distance that fits the site
 * span, and leaves room at the sides for the labels, which are fixed-size DOM
 * and so do not shrink with distance.
 */
function FitCamera({ enabled }) {
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls)
  const size = useThree((s) => s.size)

  useEffect(() => {
    if (!enabled || !controls || !size.width || !size.height) return

    const target = new THREE.Vector3(...OVERVIEW.target)
    const dir = new THREE.Vector3(...OVERVIEW.camera).sub(target).normalize()

    // Reserve roughly half a label at each edge so the end zones stay readable.
    const sideMarginPx = 86
    const usable = Math.max(0.35, 1 - (2 * sideMarginPx) / size.width)
    const targetWidth = SITE_SPAN / usable

    const vFov = THREE.MathUtils.degToRad(camera.fov)
    camera.aspect = size.width / size.height
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect)

    const distForWidth = targetWidth / 2 / Math.tan(hFov / 2)
    const distForHeight = SITE_DEPTH_VIEW / 2 / Math.tan(vFov / 2)

    const dist = Math.max(distForWidth, distForHeight)
    camera.position.copy(target).addScaledVector(dir, dist)
    camera.updateProjectionMatrix()
    controls.target.copy(target)
    controls.update()
  }, [enabled, camera, controls, size.width, size.height])

  return null
}

/* ---------------- guided tour camera ---------------- */
function TourRig({ active, stopIndex, onArrive, onAdvance, travel, hold, arcHeight, drift }) {
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls)
  const run = useRef({ from: null, progress: 0, holdTime: 0, arrived: false, handedOff: false })
  // Written during render, not in an effect, so a slider move reaches the
  // frame loop immediately. useFrame's callback can lag one commit behind.
  const live = useRef({})
  live.current = { active, stopIndex, onArrive, onAdvance, travel, hold, arcHeight, drift }

  // Snapshot where we are departing from whenever the stop changes.
  useEffect(() => {
    run.current = {
      from: {
        camera: camera.position.toArray(),
        target: controls ? controls.target.toArray() : [0, 3, 0]
      },
      progress: 0,
      holdTime: 0,
      arrived: false,
      handedOff: false
    }
  }, [stopIndex, active, camera, controls])

  useFrame((_, delta) => {
    const pace = live.current
    if (!pace.active || !controls) return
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
function FarmSite({ wellSalinity, pumpStatus, focusZone, flowSpeed, stageSalinity, response, pinnedZone, onPickZone }) {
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
    <SoilPlots health={soilHealth} />
  ]

  const touring = focusZone !== null && focusZone !== undefined

  return (
    <group>
      <Terrain />
      <AccessTrack />
      <Scrub />

      {ZONES.map((zone, i) => (
        <group key={zone.id} position={[NODES[i].x, 0, NODES[i].z]}>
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
            to={[b.x - ux * ZONES[i + 1].halfWidth, b.z - uz * ZONES[i + 1].halfWidth]}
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

      {/* Screen-sized, so the words stay readable when the camera pulls back.
          Anchored on the sand in front of each station, not on the pads. */}
      {ZONES.map((zone, i) => (
        <ZoneLabel
          key={zone.id}
          position={[NODES[i].x, 1.2, 18.4]}
          zone={zone}
          caption={
            STAGE_STORY[zone.id]?.terminal
              ? 'no brine in'
              : `${Math.round(stageSalinity?.[zone.id] ?? wellSalinity).toLocaleString()} ppm`
          }
          active={touring ? i === focusZone : i === pinnedZone}
          dimmed={touring && i !== focusZone}
          onSelect={() => onPickZone?.(i)}
          delay={i * 0.35}
        />
      ))}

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
  links = []
}) {
  const [tour, setTour] = useState({ active: false, stop: 0 })
  const [focusZone, setFocusZone] = useState(null)
  // A stage the user clicked. The tour overrides it while running.
  const [pinnedZone, setPinnedZone] = useState(null)
  // Read outside the Canvas and pass down as props — R3F v8 does not bridge
  // React context across the reconciler boundary.
  const { settings } = useSettings()
  const demo = useDemo()

  // In the guided pitch the camera is the clock: it runs faster than the
  // presenter defaults, and each arrival advances the subtitle.
  const inDemo = demo.running
  const travel = inDemo ? demo.tourSpeed.travel : settings.tourTravel
  const hold = inDemo ? demo.tourSpeed.hold : settings.tourHold

  const stop = TOUR_STOPS[tour.stop]
  const shownIndex = tour.active ? focusZone : pinnedZone
  const activeZone = shownIndex != null ? ZONES[shownIndex] : null

  const startTour = () => {
    setFocusZone(null)
    setTour({ active: true, stop: 0 })
  }

  const stopTour = () => {
    setFocusZone(null)
    setTour({ active: false, stop: 0 })
  }

  const handleArrive = (index) => {
    setFocusZone(TOUR_STOPS[index].index ?? null)
    if (inDemo) demo.reportTourStop(index)
  }

  const handleAdvance = () => {
    setFocusZone(null)
    setTour((t) => {
      if (!t.active) return t
      const next = t.stop + 1
      if (next >= TOUR_STOPS.length) {
        if (inDemo) demo.reportTourEnd()
        return { active: false, stop: 0 }
      }
      return { active: true, stop: next }
    })
  }

  // The script asks for the tour; start it once, on the rising edge.
  useEffect(() => {
    if (inDemo && demo.directives.tourRun) {
      setFocusZone(null)
      setTour({ active: true, stop: 0 })
    }
  }, [inDemo, demo.directives.tourRun])

  return (
    <div className="farm-simulator is-stage">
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
          outputColorSpace: THREE.SRGBColorSpace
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
          maxDistance={190}
          maxPolarAngle={Math.PI / 2.12}
          minPolarAngle={0.18}
        />
        <FitCamera enabled={!tour.active} />
        <TourRig
          active={tour.active}
          stopIndex={tour.stop}
          onArrive={handleArrive}
          onAdvance={handleAdvance}
          travel={travel}
          hold={hold}
          arcHeight={settings.cameraArc}
          drift={settings.idleDrift}
        />
        <AdaptiveDpr pixelated />
      </Canvas>

      <div className="tour-bar">
        <button
          type="button"
          className={`tour-btn ${tour.active ? 'is-running' : ''}`}
          onClick={tour.active ? stopTour : startTour}
        >
          {tour.active ? <Square size={13} strokeWidth={2.5} /> : <Play size={13} strokeWidth={2.5} />}
          {tour.active ? 'Stop tour' : 'Play tour'}
        </button>

        {tour.active && (
          <>
            <span className="tour-step">
              <strong>{stop.label}</strong>
              <em>{stop.note}</em>
              <em>
                {Number(travel).toFixed(1)}s move · {Number(hold).toFixed(1)}s hold
              </em>
            </span>
            <span className="tour-dots">
              {TOUR_STOPS.map((s, i) => (
                <i key={i} className={i === tour.stop ? 'is-on' : ''} />
              ))}
            </span>
          </>
        )}
      </div>

      {/* Scenario controls live on the stage, not in a sibling panel. */}
      {controls && <div className="stage-controls">{controls}</div>}

      {/* Section links, so the simulator is the place you navigate from. */}
      {links.length > 0 && (
        <nav className="stage-links" aria-label="Sections">
          {links.map((l) => (
            <button key={l.id} type="button" onClick={l.onSelect}>
              {l.icon}
              <span>{l.label}</span>
            </button>
          ))}
        </nav>
      )}

      <StageCard
        zone={activeZone}
        revenue={revenue}
        response={response}
        ppm={activeZone && !STAGE_STORY[activeZone.id]?.terminal ? stageSalinity?.[activeZone.id] : null}
        onDismiss={() => setPinnedZone(null)}
        pinned={pinnedZone !== null}
      />

      {!tour.active && !activeZone && (
        <div className="simulator-hint">
          <Move3d size={14} strokeWidth={2} />
          Drag to orbit · click a stage
        </div>
      )}

      <div className="simulator-scalebar">
        <span className="simulator-scalebar-line" />
        <span>~120 m across · figures are 1.75 m</span>
      </div>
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
          {Number.isFinite(ppm) && <em>{Math.round(ppm).toLocaleString()} ppm</em>}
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
        <button type="button" className="stage-card-close" onClick={onDismiss} aria-label="Close">
          <X size={14} strokeWidth={2.5} />
        </button>
      )}
    </aside>
  )
}
