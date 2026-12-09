import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import './ThreeSimulator.css'

/**
 * 3D Closed-Loop Simulator using Three.js
 * Shows water flowing through 5 stages with real-time salinity feedback
 */
export default function ThreeSimulator({
  wellSalinity = 600,
  pumpStatus = {},
  sunHours = 10,
  farmCount = 1
}) {
  const containerRef = useRef(null)
  const sceneRef = useRef(null)
  const containersRef = useRef({})
  const particlesRef = useRef([])

  // Live props for the animation loop. Reading these from a ref keeps the
  // scene-building effect on [] deps — otherwise the object-valued pumpStatus
  // prop tears down and rebuilds the whole scene on every parent render.
  const propsRef = useRef({ wellSalinity, pumpStatus })
  propsRef.current = { wellSalinity, pumpStatus }

  useEffect(() => {
    if (!containerRef.current) return

    // Setup scene
    // Left transparent on purpose (renderer uses alpha) so the theme-aware CSS
    // background on .three-simulator shows through in both light and dark mode.
    const scene = new THREE.Scene()
    sceneRef.current = scene

    const camera = new THREE.PerspectiveCamera(
      75,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    )
    camera.position.set(0, 0, 8)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight)
    renderer.shadowMap.enabled = true
    containerRef.current.appendChild(renderer.domElement)

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
    directionalLight.position.set(5, 10, 5)
    directionalLight.castShadow = true
    directionalLight.shadow.mapSize.width = 2048
    directionalLight.shadow.mapSize.height = 2048
    scene.add(directionalLight)

    // Pull scene colours from the stylesheet so the canvas tracks whatever
    // palette and light/dark mode the document is currently in.
    const readVar = (name) =>
      getComputedStyle(document.documentElement).getPropertyValue(name).trim()

    const labels = []

    // Create containers (5 stages)
    const stages = [
      { name: 'palms', label: 'Palms', x: -6, color: 0x10b981, factor: 1.1 },
      { name: 'salicornia', label: 'Salicornia', x: -3, color: 0x84cc16, factor: 1.3 },
      { name: 'shrimp', label: 'Shrimp', x: 0, color: 0xf59e0b, factor: 1.6 },
      { name: 'salt', label: 'Salt', x: 3, color: 0xfbbf24, factor: 2.0 },
      { name: 'soil', label: 'Soil', x: 6, color: 0xa16207, factor: 0.5 }
    ]

    stages.forEach(stage => {
      // Container box
      const geometry = new THREE.BoxGeometry(1.2, 1.5, 1.2)
      const material = new THREE.MeshStandardMaterial({
        color: stage.color,
        metalness: 0.3,
        roughness: 0.4,
        emissive: stage.color,
        emissiveIntensity: 0.2
      })
      const container = new THREE.Mesh(geometry, material)
      container.position.x = stage.x
      container.castShadow = true
      container.receiveShadow = true
      scene.add(container)

      // Label
      const canvas = document.createElement('canvas')
      canvas.width = 256
      canvas.height = 128
      const ctx = canvas.getContext('2d')
      const texture = new THREE.CanvasTexture(canvas)

      const drawLabel = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.fillStyle = readVar('--text-primary') || '#1a1a1a'
        ctx.font = 'bold 32px Arial'
        ctx.textAlign = 'center'
        ctx.fillText(stage.label, 128, 70)
        texture.needsUpdate = true
      }
      drawLabel()
      labels.push(drawLabel)
      const spriteGeometry = new THREE.PlaneGeometry(1.5, 0.75)
      // transparent: true, or the texture's alpha-0 region renders as a black box
      const spriteMaterial = new THREE.MeshBasicMaterial({ map: texture, transparent: true })
      const sprite = new THREE.Mesh(spriteGeometry, spriteMaterial)
      sprite.position.set(stage.x, -1.2, 0)
      scene.add(sprite)

      containersRef.current[stage.name] = {
        mesh: container,
        color: stage.color,
        factor: stage.factor,
        isPump: stage.name === 'shrimp' || stage.name === 'salt'
      }
    })

    // Water particles
    const particleGeometry = new THREE.BufferGeometry()
    const particleCount = 100
    const positions = new Float32Array(particleCount * 3)

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 20
      positions[i + 1] = (Math.random() - 0.5) * 20
      positions[i + 2] = (Math.random() - 0.5) * 2
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    const particleMaterial = new THREE.PointsMaterial({
      color: new THREE.Color(readVar('--accent') || '#0d9488'),
      size: 0.1,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.6
    })

    const particles = new THREE.Points(particleGeometry, particleMaterial)
    scene.add(particles)
    particlesRef.current = {
      mesh: particles,
      velocity: new Float32Array(particleCount * 3).fill(0).map(() => (Math.random() - 0.5) * 0.05)
    }

    // Animation loop
    let animationId
    const animate = () => {
      animationId = requestAnimationFrame(animate)

      // Animate containers with pump glow, easing toward the live prop values
      const live = propsRef.current
      Object.entries(containersRef.current).forEach(([key, container]) => {
        const isPumping = live.pumpStatus?.[key] || false
        const targetIntensity = isPumping ? 0.5 : 0.1
        const currentIntensity = container.mesh.material.emissiveIntensity
        container.mesh.material.emissiveIntensity += (targetIntensity - currentIntensity) * 0.1

        // Taller tank = saltier stage, so the salinity slider is legible in 3D
        const stageSalinity = live.wellSalinity * container.factor
        const targetScale = 0.6 + 0.9 * Math.min(stageSalinity / 2000, 1)
        container.mesh.scale.y += (targetScale - container.mesh.scale.y) * 0.08

        container.mesh.rotation.x += 0.001
        container.mesh.rotation.y += 0.002
      })

      // Animate particles
      const positions = particlesRef.current.mesh.geometry.attributes.position.array
      for (let i = 0; i < positions.length; i += 3) {
        positions[i] += particlesRef.current.velocity[i]
        positions[i + 1] += particlesRef.current.velocity[i + 1]
        positions[i + 2] += particlesRef.current.velocity[i + 2]

        // Wrap around
        if (Math.abs(positions[i]) > 10) positions[i] = -positions[i]
        if (Math.abs(positions[i + 1]) > 10) positions[i + 1] = -positions[i + 1]
      }
      particlesRef.current.mesh.geometry.attributes.position.needsUpdate = true

      // Rotate particles
      particlesRef.current.mesh.rotation.z += 0.0005

      renderer.render(scene, camera)
    }
    animate()

    // Track the container itself, not just the window — the canvas also has to
    // re-fit when the dashboard grid reflows at a breakpoint.
    const handleResize = () => {
      const width = containerRef.current?.clientWidth || 0
      const height = containerRef.current?.clientHeight || 0
      if (!width || !height) return
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
    }

    const observer = new ResizeObserver(handleResize)
    observer.observe(containerRef.current)
    handleResize()

    // Re-read scene colours when the OS flips between light and dark.
    const applyThemeColors = () => {
      particleMaterial.color.set(readVar('--accent') || '#0d9488')
      labels.forEach((draw) => draw())
    }

    const schemeQuery = window.matchMedia('(prefers-color-scheme: dark)')
    schemeQuery.addEventListener('change', applyThemeColors)

    return () => {
      observer.disconnect()
      schemeQuery.removeEventListener('change', applyThemeColors)
      cancelAnimationFrame(animationId)
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return (
    <div className="three-simulator">
      <div ref={containerRef} className="simulator-canvas" />
      <div className="simulator-info">
        <p>💧 Salinity: {wellSalinity} ppm</p>
        <p>☀️ Sun: {sunHours} hours</p>
        <p>🌾 Farms: {farmCount}</p>
      </div>
    </div>
  )
}
