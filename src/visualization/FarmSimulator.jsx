import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, OrbitControls, Sky, AdaptiveDpr } from '@react-three/drei'
import * as THREE from 'three'
import { Droplets, Sun as SunIcon, Wheat, Move3d, Play, Square } from 'lucide-react'
import { ZONES, NODES, TOUR_STOPS, OVERVIEW, sunPosition, seeded } from './farmLayout'
import { useSettings } from '../settings/SettingsContext'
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

const MAX_PPM = 2000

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
function ZoneLabel({ position, zone, ppm, active, dimmed }) {
  return (
    <Html
      position={position}
      center
      zIndexRange={[20, 0]}
      wrapperClass="farm-label-wrap"
    >
      <div
        className={`farm-label ${active ? 'is-active' : ''} ${
          dimmed ? 'is-dimmed' : ''
        }`}
      >
        <span className="farm-label-dot" style={{ backgroundColor: zone.color }} />
        <span className="farm-label-text">
          <strong>{zone.label}</strong>
          <em>{zone.note}</em>
        </span>
        <span className="farm-label-ppm">{ppm}<i>ppm</i></span>
      </div>
    </Html>
  )
}

/* ---------------- guided tour camera ---------------- */
function TourRig({ active, stopIndex, onArrive, onAdvance, travel, hold, arcHeight, drift }) {
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls)
  const run = useRef({ from: null, elapsed: 0, arrived: false, handedOff: false })

  // Snapshot where we are departing from whenever the stop changes.
  useEffect(() => {
    run.current = {
      from: {
        camera: camera.position.toArray(),
        target: controls ? controls.target.toArray() : [0, 3, 0]
      },
      elapsed: 0,
      arrived: false,
      handedOff: false
    }
  }, [stopIndex, active, camera, controls])

  useFrame((_, delta) => {
    if (!active || !controls) return
    const r = run.current
    if (!r.from) return

    r.elapsed += Math.min(delta, 0.1)
    const stop = TOUR_STOPS[stopIndex]
    const t = Math.min(r.elapsed / travel, 1)
    const e = ease(t)

    // Lift through the middle of the move so it arcs instead of dollying
    // dead straight, which is most of what reads as "robotic".
    const arc = Math.sin(Math.PI * t) * arcHeight

    // Once settled, keep breathing slightly — a frozen camera looks dead.
    const idle = t >= 1 ? r.elapsed - travel : 0
    const driftX = Math.sin(idle * 0.45) * 0.8 * drift
    const driftY = Math.sin(idle * 0.33 + 1.1) * 0.4 * drift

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
      onArrive(stopIndex)
    }
    // Fire once: the state update is async, so without this guard every frame
    // until it lands would advance again and skip stops.
    if (r.elapsed >= travel + hold && !r.handedOff) {
      r.handedOff = true
      onAdvance()
    }
  })

  return null
}

/* ---------------- the site ---------------- */
function FarmSite({ wellSalinity, pumpStatus, focusZone, flowSpeed }) {
  const saltLoad = Math.min(wellSalinity / MAX_PPM, 1)
  const vigour = 0.65 + (1 - saltLoad) * 0.5
  const soilHealth = 0.35 + (1 - saltLoad) * 0.75

  const bodies = [
    <WellHead />,
    <PalmGrove />,
    <SalicorniaBeds vigour={vigour} />,
    <ShrimpBasin level={0.7 + saltLoad * 0.5} />,
    <SaltPans crust={0.35 + saltLoad * 1.1} />,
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

      {/* Low and pushed toward the viewer, so the card sits in front of the
          stage instead of covering it. */}
      {ZONES.map((zone, i) => (
        <ZoneLabel
          key={zone.id}
          position={[NODES[i].x, 2.1, NODES[i].z + 13]}
          zone={zone}
          ppm={Math.round(wellSalinity * zone.factor)}
          active={touring ? i === focusZone : !!pumpStatus?.[zone.pumpKey]}
          dimmed={touring && i !== focusZone}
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
  farmCount = 1
}) {
  const [tour, setTour] = useState({ active: false, stop: 0 })
  const [focusZone, setFocusZone] = useState(null)
  // Read outside the Canvas and pass down as props — R3F v8 does not bridge
  // React context across the reconciler boundary.
  const { settings } = useSettings()

  const stop = TOUR_STOPS[tour.stop]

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
    <div className="farm-simulator">
      <Canvas
        shadows
        dpr={[1, 1.8]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        camera={{ position: OVERVIEW.camera, fov: 40, near: 0.5, far: 600 }}
      >
        <Suspense fallback={null}>
          <SunRig sunHours={sunHours} />
          <FarmSite
            wellSalinity={wellSalinity}
            pumpStatus={pumpStatus}
            focusZone={focusZone}
            flowSpeed={settings.flowSpeed}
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
        <TourRig
          active={tour.active}
          stopIndex={tour.stop}
          onArrive={handleArrive}
          onAdvance={handleAdvance}
          travel={settings.tourTravel}
          hold={settings.tourHold}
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
            </span>
            <span className="tour-dots">
              {TOUR_STOPS.map((s, i) => (
                <i key={i} className={i === tour.stop ? 'is-on' : ''} />
              ))}
            </span>
          </>
        )}
      </div>

      <div className="simulator-info">
        <p><Droplets size={15} strokeWidth={2} /> Salinity: {wellSalinity} ppm</p>
        <p><SunIcon size={15} strokeWidth={2} /> Sun: {sunHours} hours</p>
        <p><Wheat size={15} strokeWidth={2} /> Farms: {farmCount}</p>
      </div>

      {!tour.active && (
        <div className="simulator-hint">
          <Move3d size={14} strokeWidth={2} />
          Drag to orbit · scroll to zoom
        </div>
      )}

      <div className="simulator-scalebar">
        <span className="simulator-scalebar-line" />
        <span>Pilot site · ~120 m across · figures are 1.75 m</span>
      </div>
    </div>
  )
}
