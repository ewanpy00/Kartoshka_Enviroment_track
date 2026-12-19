import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { seeded } from './farmLayout'

/* ------------------------------------------------------------------ *
 * Scale reference. A 1.75 m person is the fastest way to read the
 * size of everything else in the scene.
 * ------------------------------------------------------------------ */
export function Person({
  position = [0, 0, 0],
  rotation = 0,
  color = '#1e293b',
}) {
  return (
    <group position={position} rotation-y={rotation}>
      <mesh castShadow position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.13, 0.15, 0.84, 7]} />
        <meshStandardMaterial color="#334155" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0, 1.12, 0]}>
        <capsuleGeometry args={[0.2, 0.42, 4, 8]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      <mesh castShadow position={[0, 1.62, 0]}>
        <sphereGeometry args={[0.13, 12, 12]} />
        <meshStandardMaterial color="#d8b48a" roughness={0.8} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------ *
 * Date palm, ~9 m to the crown.
 * ------------------------------------------------------------------ */
function PalmFrond({ length, shade }) {
  const geometry = useMemo(() => {
    const segments = 20
    const positions = [],
      indices = []
    for (let i = 0; i <= segments; i++) {
      const t = i / segments
      const width =
        Math.sin(Math.PI * t) * (i % 2 ? 0.42 : 0.6) * (1 - t * 0.35)
      const y = Math.sin(Math.PI * t) * 0.75 - t * t * 0.9
      positions.push(
        t * length,
        y - width * 0.16,
        -width,
        t * length,
        y + width * 0.06,
        width
      )
      if (i < segments) {
        const n = i * 2
        indices.push(n, n + 1, n + 2, n + 1, n + 3, n + 2)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    g.setIndex(indices)
    g.computeVertexNormals()
    return g
  }, [length])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial
        color={new THREE.Color('#527c42').multiplyScalar(shade)}
        side={THREE.DoubleSide}
        roughness={0.85}
      />
    </mesh>
  )
}

export function Palm({ position = [0, 0, 0], height = 9, seed = 1 }) {
  const fronds = useMemo(() => {
    const rand = seeded(seed)
    return Array.from({ length: 11 }, (_, i) => ({
      angle: (i / 11) * Math.PI * 2 + rand() * 0.25,
      lift: -0.12 + rand() * 0.32,
      length: 3 + rand() * 1.1,
      shade: 0.8 + rand() * 0.3,
    }))
  }, [seed])
  return (
    <group position={position}>
      <mesh castShadow position={[0, height / 2, 0]}>
        <cylinderGeometry args={[0.2, 0.34, height, 12]} />
        <meshStandardMaterial color="#987957" roughness={0.95} />
      </mesh>
      {[0.2, 0.4, 0.6, 0.8].map((t) => (
        <mesh key={t} position={[0, height * t, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.34 - t * 0.13, 0.045, 4, 12]} />
          <meshStandardMaterial color="#7c6248" roughness={1} />
        </mesh>
      ))}
      <group position={[0, height, 0]}>
        {fronds.map((f, i) => (
          <group key={i} rotation-y={f.angle} rotation-z={f.lift}>
            <PalmFrond length={f.length} shade={f.shade} />
          </group>
        ))}
        {[0, 2.1, 4.2].map((angle) => (
          <mesh
            key={angle}
            castShadow
            position={[Math.cos(angle) * 0.45, -0.6, Math.sin(angle) * 0.45]}
            scale={[0.65, 1, 0.65]}
          >
            <sphereGeometry args={[0.37, 8, 8]} />
            <meshStandardMaterial color="#b48b42" roughness={0.9} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/* ------------------------------------------------------------------ *
 * Zone 1 — well head: pad, pump housing, riser.
 * ------------------------------------------------------------------ */
export function WellHead({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh receiveShadow position={[0, 0.08, 0]}>
        <boxGeometry args={[9, 0.16, 9]} />
        <meshStandardMaterial color="#b9b2a4" roughness={0.95} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 1.4, 0]}>
        <boxGeometry args={[3.2, 2.5, 2.6]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
      </mesh>
      <mesh castShadow position={[0, 2.78, 0]}>
        <boxGeometry args={[3.5, 0.3, 2.9]} />
        <meshStandardMaterial color="#64748b" roughness={0.7} metalness={0.3} />
      </mesh>
      {/* riser from the borehole */}
      <mesh castShadow position={[2.1, 1.0, 0]}>
        <cylinderGeometry args={[0.17, 0.17, 2.0, 12]} />
        <meshStandardMaterial
          color="#94a3b8"
          metalness={0.55}
          roughness={0.4}
        />
      </mesh>
      <mesh castShadow position={[2.6, 2.0, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.17, 0.17, 1.2, 12]} />
        <meshStandardMaterial
          color="#94a3b8"
          metalness={0.55}
          roughness={0.4}
        />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------ *
 * Zone 2 — date palm grove on an irrigated pad.
 * ------------------------------------------------------------------ */
export function PalmGrove({ position = [0, 0, 0] }) {
  const palms = useMemo(() => {
    const rand = seeded(7)
    const out = []
    for (let col = 0; col < 3; col++) {
      for (let row = 0; row < 3; row++) {
        out.push({
          x: (col - 1) * 4.2 + (rand() - 0.5) * 0.7,
          z: (row - 1) * 5.2 + (rand() - 0.5) * 0.7,
          height: 7.6 + rand() * 2.6,
          seed: 11 + col * 3 + row,
        })
      }
    }
    return out
  }, [])

  return (
    <group position={position}>
      <mesh receiveShadow position={[0, 0.05, 0]}>
        <boxGeometry args={[13.5, 0.1, 17]} />
        <meshStandardMaterial color="#8d7a5c" roughness={1} />
      </mesh>
      {palms.map((p, i) => (
        <group key={i}>
          <mesh receiveShadow position={[p.x, 0.12, p.z]}>
            <cylinderGeometry args={[1.5, 1.5, 0.12, 14]} />
            <meshStandardMaterial color="#6f5f45" roughness={1} />
          </mesh>
          <Palm position={[p.x, 0.12, p.z]} height={p.height} seed={p.seed} />
        </group>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ *
 * Zone 3 — raised Salicornia beds.
 * ------------------------------------------------------------------ */
export function SalicorniaBeds({ position = [0, 0, 0], vigour = 1 }) {
  const rows = useMemo(() => {
    const rand = seeded(23)
    return Array.from({ length: 4 }, (_, r) => ({
      z: (r - 1.5) * 4.1,
      plants: Array.from({ length: 16 }, (__, p) => ({
        x: (p - 7.5) * 0.78,
        scale: 0.7 + rand() * 0.6,
      })),
    }))
  }, [])

  return (
    <group position={position}>
      {rows.map((row, r) => (
        <group key={r} position={[0, 0, row.z]}>
          <mesh receiveShadow castShadow position={[0, 0.22, 0]}>
            <boxGeometry args={[13.5, 0.44, 2.9]} />
            <meshStandardMaterial color="#9a8560" roughness={1} />
          </mesh>
          <mesh receiveShadow position={[0, 0.45, 0]}>
            <boxGeometry args={[12.9, 0.05, 2.4]} />
            <meshStandardMaterial color="#6b5a3e" roughness={1} />
          </mesh>
          {row.plants.map((plant, p) => (
            <mesh
              key={p}
              castShadow
              position={[plant.x, 0.48 + plant.scale * 0.22 * vigour, 0]}
              scale={[1, vigour, 1]}
            >
              <coneGeometry args={[0.2, plant.scale * 0.52, 6]} />
              <meshStandardMaterial color="#8fbf3f" roughness={0.8} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ *
 * Zone 4 — shrimp basin, 18 x 12 m with earth berms.
 * ------------------------------------------------------------------ */
export function ShrimpBasin({ filmTime, position = [0, 0, 0], level = 1, density = 1 }) {
  const water = useRef()

  useFrame(({ clock }) => {
    if (!water.current) return
    // Gentle swell so the surface does not read as a flat plastic slab.
    water.current.position.y = 0.52 + Math.sin((filmTime?.current ?? clock.elapsedTime) * 0.8) * 0.012
  })

  return (
    <group position={position}>
      {/* berm ring */}
      {[
        { args: [14, 1.1, 1.5], pos: [0, 0.55, 5.8] },
        { args: [14, 1.1, 1.5], pos: [0, 0.55, -5.8] },
        { args: [1.5, 1.1, 13], pos: [6.25, 0.55, 0] },
        { args: [1.5, 1.1, 13], pos: [-6.25, 0.55, 0] },
      ].map((b, i) => (
        <mesh key={i} castShadow receiveShadow position={b.pos}>
          <boxGeometry args={b.args} />
          <meshStandardMaterial color="#9b8763" roughness={1} />
        </mesh>
      ))}

      <mesh receiveShadow position={[0, 0.06, 0]}>
        <boxGeometry args={[12.6, 0.12, 11.4]} />
        <meshStandardMaterial color="#5c4f38" roughness={1} />
      </mesh>

      {/* Artemia tint the water amber-pink at density — see assets/Brine_Shrimp.
          Clearcoat gives the wet sheen a plain standard material cannot. */}
      <mesh ref={water} position={[0, 0.52, 0]} receiveShadow>
        <boxGeometry args={[12.5, Math.max(0.2, level * 0.85), 11.2]} />
        <meshPhysicalMaterial
          color={new THREE.Color('#1f7a6b').lerp(
            new THREE.Color('#c4683a'),
            density
          )}
          transparent
          opacity={0.9}
          roughness={0.08}
          metalness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.05}
          envMapIntensity={1.4}
        />
      </mesh>

      <ArtemiaSwarm filmTime={filmTime} density={density} level={level} />
    </group>
  )
}

/**
 * The swarm itself. Artemia are ~1 cm, so at site scale they read as a tint
 * and a shimmer rather than individual animals — which is why the basin looked
 * empty before. Up close (during the tour) the individual specks resolve.
 */
function ArtemiaSwarm({ filmTime, density = 1, level = 1 }) {
  const ref = useRef()
  const count = 420

  const { positions, phases } = useMemo(() => {
    const rand = seeded(57)
    const positions = new Float32Array(count * 3)
    const phases = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 11.6
      positions[i * 3 + 1] = 0.25 + rand() * 0.5
      positions[i * 3 + 2] = (rand() - 0.5) * 10.4
      phases[i] = rand() * Math.PI * 2
    }
    return { positions, phases }
  }, [])

  useFrame(({ clock }) => {
    const pts = ref.current
    if (!pts) return
    const t = (filmTime?.current ?? clock.elapsedTime)
    const arr = pts.geometry.attributes.position.array
    for (let i = 0; i < count; i++) {
      // Lazy drift, the way a brine shrimp cloud actually moves.
      arr[i * 3 + 1] =
        0.3 + Math.sin(t * 0.6 + phases[i]) * 0.14 + (i % 7) * 0.03
      arr[i * 3] += Math.sin(t * 0.3 + phases[i]) * 0.004
    }
    pts.geometry.attributes.position.needsUpdate = true
    pts.material.opacity = 0.35 + density * 0.5
    pts.visible = density > 0.05
  })

  return (
    <points ref={ref} position={[0, 0.45, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#e8a06a"
        size={0.16}
        sizeAttenuation
        transparent
        opacity={0.7}
        depthWrite={false}
      />
    </points>
  )
}

/* ------------------------------------------------------------------ *
 * Zone 5 — terraced solar salt pans with a growing crust.
 * ------------------------------------------------------------------ */
function SolarRack() {
  const grid = useMemo(() => {
    const p = []
    for (let x = -5; x <= 5; x += 1.25) p.push(x, 0.09, -1.8, x, 0.09, 1.8)
    for (let z = -1.8; z <= 1.8; z += 0.9) p.push(-5.5, 0.09, z, 5.5, 0.09, z)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
    return g
  }, [])
  useEffect(() => () => grid.dispose(), [grid])
  return (
    <group position={[0, 2, -8.8]}>
      {[-4.5, 4.5].map((x) => (
        <mesh key={x} castShadow position={[x, -1.1, 0]}>
          <boxGeometry args={[0.15, 2.2, 0.15]} />
          <meshStandardMaterial
            color="#8f9a93"
            metalness={0.4}
            roughness={0.5}
          />
        </mesh>
      ))}
      <group rotation-x={0.35}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[11.3, 0.13, 3.9]} />
          <meshStandardMaterial
            color="#72867c"
            metalness={0.5}
            roughness={0.4}
          />
        </mesh>
        <mesh position={[0, 0.075, 0]}>
          <boxGeometry args={[11, 0.025, 3.6]} />
          <meshPhysicalMaterial
            color="#294844"
            roughness={0.3}
            metalness={0.25}
            clearcoat={0.5}
          />
        </mesh>
        <lineSegments geometry={grid}>
          <lineBasicMaterial color="#a8b9ac" transparent opacity={0.65} />
        </lineSegments>
      </group>
    </group>
  )
}

export function SaltPans({ position = [0, 0, 0], crust = 0.5 }) {
  const pans = [
    { z: 4.6, brine: '#d8c766' },
    { z: 0, brine: '#e3d891' },
    { z: -4.6, brine: '#efe9c2' },
  ]

  return (
    <group position={position}>
      <SolarRack />
      {pans.map((pan, i) => (
        <group key={i} position={[0, 0, pan.z]}>
          <mesh castShadow receiveShadow position={[0, 0.16, 0]}>
            <boxGeometry args={[15, 0.32, 4.2]} />
            <meshStandardMaterial color="#b4a888" roughness={1} />
          </mesh>
          {/* shallow brine, only ankle deep */}
          <mesh receiveShadow position={[0, 0.34, 0]}>
            <boxGeometry args={[14.3, 0.1, 3.6]} />
            <meshPhysicalMaterial
              color={pan.brine}
              roughness={0.04}
              metalness={0.0}
              transparent
              opacity={0.88}
              clearcoat={1}
              clearcoatRoughness={0.02}
              envMapIntensity={1.8}
            />
          </mesh>
          {/* harvested crust ridges along the pan edge */}
          <mesh
            castShadow
            position={[0, 0.42 + crust * 0.1, 1.55]}
            scale={[1, crust, 1]}
          >
            <boxGeometry args={[13.6, 0.26, 0.5]} />
            <meshPhysicalMaterial
              color="#fbfbf7"
              roughness={0.45}
              sheen={0.6}
              sheenColor="#fff6e0"
              envMapIntensity={1.1}
            />
          </mesh>
          <mesh
            castShadow
            position={[0, 0.42 + crust * 0.1, -1.55]}
            scale={[1, crust, 1]}
          >
            <boxGeometry args={[13.6, 0.26, 0.5]} />
            <meshPhysicalMaterial
              color="#fbfbf7"
              roughness={0.45}
              sheen={0.6}
              sheenColor="#fff6e0"
              envMapIntensity={1.1}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ *
 * Zone 6 — flushed soil plots, furrowed and planted back.
 * ------------------------------------------------------------------ */
export function SoilPlots({ position = [0, 0, 0], health = 0.6 }) {
  const furrows = useMemo(
    () => Array.from({ length: 9 }, (_, i) => (i - 4) * 1.55),
    []
  )

  return (
    <group position={position}>
      <mesh receiveShadow position={[0, 0.04, 0]}>
        <boxGeometry args={[14, 0.08, 16]} />
        <meshStandardMaterial color="#7a6240" roughness={1} />
      </mesh>
      {furrows.map((z, i) => (
        <group key={i}>
          <mesh castShadow receiveShadow position={[0, 0.17, z]}>
            <boxGeometry args={[13.2, 0.26, 0.85]} />
            <meshStandardMaterial color="#6b5435" roughness={1} />
          </mesh>
          {i % 2 === 0 && (
            <mesh castShadow position={[0, 0.34, z]} scale={[1, health, 1]}>
              <boxGeometry args={[12.6, 0.3, 0.34]} />
              <meshStandardMaterial color="#4e8f3a" roughness={0.85} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ *
 * Pipe run between two zones, with droplets that move only while the
 * controlling pump is on.
 * ------------------------------------------------------------------ */
const DROPS = 5

/**
 * Above-ground transfer main on stanchions, running between any two ground
 * points. Carried at 2.1 m — above the 1.1 m basin berms — and 560 mm across,
 * which is a plausible farm transfer line and wide enough to read at site scale.
 *
 * The whole run is built along local +X and the group is yawed into place, so
 * the same component works for the linear, ring and block plans.
 */
export function FlowPipe({
  filmTime,
  from = [0, 0],
  to = [1, 0],
  y = 2.1,
  active = false,
  color = '#14b8a6',
  speed = 0.33,
}) {
  const dropsRef = useRef([])
  const tubeRef = useRef()
  const rotorRef = useRef()
  const lampRef = useRef()
  const flow = useRef(0)
  const phase = useRef(0)
  // Same reason as the tour clock: the frame loop must see the slider now.
  const speedRef = useRef(speed)
  speedRef.current = speed

  const dx = to[0] - from[0]
  const dz = to[1] - from[1]
  const length = Math.max(Math.hypot(dx, dz), 0.1)
  const midX = (from[0] + to[0]) / 2
  const midZ = (from[1] + to[1]) / 2
  // +X rotated by -angle around Y maps onto the (dx, dz) direction.
  const yaw = -Math.atan2(dz, dx)
  const half = length / 2

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    flow.current += ((active ? 1 : 0) - flow.current) * Math.min(dt * 5, 1)
    const f = filmTime ? Number(active) : flow.current

    if (tubeRef.current) tubeRef.current.material.emissiveIntensity = f * 0.45
    if (lampRef.current) {
      lampRef.current.material.emissiveIntensity = f * 3
      lampRef.current.material.color.set(f > 0.5 ? color : '#64748b')
    }
    const speedNow = speedRef.current
    // Default 0.33 used to spin at 14 rad/s. Keep that, and follow the slider.
    if (rotorRef.current) {
      const speed = f * speedNow * (14 / 0.33)
      rotorRef.current.rotation.x = filmTime ? filmTime.current * speed : rotorRef.current.rotation.x + dt * speed
    }
    phase.current = filmTime ? (filmTime.current * speedNow) % 1 : (phase.current + dt * speedNow) % 1

    dropsRef.current.forEach((drop, i) => {
      if (!drop) return
      const t = (phase.current + i / DROPS) % 1
      drop.position.x = -half + t * length
      drop.material.opacity = f
      drop.visible = f > 0.03
    })
  })

  return (
    <group position={[midX, 0, midZ]} rotation-y={yaw}>
      <mesh
        ref={tubeRef}
        castShadow
        position={[0, y, 0]}
        rotation-z={Math.PI / 2}
      >
        <cylinderGeometry args={[0.28, 0.28, length, 16]} />
        <meshPhysicalMaterial
          color="#496556"
          metalness={0.75}
          roughness={0.28}
          clearcoat={0.6}
          clearcoatRoughness={0.25}
          envMapIntensity={1.3}
          emissive={color}
          emissiveIntensity={0}
        />
      </mesh>

      {/* risers into each zone, so the run reads as plumbed in */}
      {[-half, half].map((x, i) => (
        <group key={`riser-${i}`}>
          <mesh castShadow position={[x, y / 2, 0]}>
            <cylinderGeometry args={[0.26, 0.26, y, 14]} />
            <meshStandardMaterial
              color="#496556"
              metalness={0.6}
              roughness={0.35}
            />
          </mesh>
          <mesh castShadow position={[x, y, 0]}>
            <sphereGeometry args={[0.34, 12, 12]} />
            <meshStandardMaterial
              color="#4a5663"
              metalness={0.65}
              roughness={0.3}
            />
          </mesh>
        </group>
      ))}

      {[-0.22, 0.22].map((f, i) => (
        <mesh key={i} castShadow position={[length * f, y / 2, 0]}>
          <boxGeometry args={[0.16, y, 0.16]} />
          <meshStandardMaterial
            color="#6b7280"
            roughness={0.8}
            metalness={0.25}
          />
        </mesh>
      ))}

      {/* pump skid at the inlet end: housing, spinning rotor, status lamp */}
      <group position={[-half + 1.5, 0, 0]}>
        <mesh castShadow receiveShadow position={[0, 0.55, 0]}>
          <boxGeometry args={[1.9, 1.1, 1.3]} />
          <meshStandardMaterial
            color="#cbd5e1"
            roughness={0.6}
            metalness={0.2}
          />
        </mesh>
        <mesh
          ref={rotorRef}
          castShadow
          position={[1.0, 0.75, 0]}
          rotation-z={Math.PI / 2}
        >
          <cylinderGeometry args={[0.42, 0.42, 0.34, 10]} />
          <meshStandardMaterial
            color="#475569"
            metalness={0.7}
            roughness={0.3}
          />
        </mesh>
        <mesh ref={lampRef} position={[0, 1.26, 0]}>
          <sphereGeometry args={[0.2, 12, 12]} />
          <meshStandardMaterial
            color="#64748b"
            emissive={color}
            emissiveIntensity={0}
          />
        </mesh>
      </group>

      {Array.from({ length: DROPS }, (_, i) => (
        <mesh
          key={i}
          ref={(el) => (dropsRef.current[i] = el)}
          position={[-half, y, 0]}
        >
          <sphereGeometry args={[0.36, 12, 12]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={1.1}
            transparent
            opacity={0}
          />
        </mesh>
      ))}
    </group>
  )
}
