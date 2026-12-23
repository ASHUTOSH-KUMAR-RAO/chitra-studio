"use client"

import { useEffect, useMemo, useRef } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import * as THREE from "three"

const BLADES = 7
const OPENING = 0.62
const EDGE = 1.22
/** How far each blade sweeps round from the opening to the barrel. */
const SWIRL = 0.95
const RIDGES = 180

const polar = (radius: number, angle: number) =>
  new THREE.Vector2(radius * Math.cos(angle), radius * Math.sin(angle))

const WIDEST = 1.19

/** One aperture blade: they tile the barrel around a seven-sided opening. */
function blade(index: number, opening: number) {
  const a = (index / BLADES) * Math.PI * 2
  const b = ((index + 1) / BLADES) * Math.PI * 2
  const points = [
    polar(opening, a),
    polar(opening, b),
    polar(EDGE, b + SWIRL),
    polar(EDGE, (a + b) / 2 + SWIRL),
    polar(EDGE, a + SWIRL),
  ]
  return {
    face: new THREE.ShapeGeometry(new THREE.Shape(points)),
    outline: new THREE.BufferGeometry().setFromPoints(points),
  }
}

const opened = (open: number) => OPENING + (WIDEST - OPENING) * open

function Blades({ open }: { open: React.RefObject<number> }) {
  const group = useRef<THREE.Group>(null)
  const drawn = useRef(OPENING)
  const resting = useMemo(() => Array.from({ length: BLADES }, (_, i) => blade(i, OPENING)), [])
  const invalidate = useThree((state) => state.invalidate)

  // The page sets how far it is open. A new frame only when that changed, which
  // is never once it has left the screen.
  useEffect(() => {
    let frame = 0
    const check = () => {
      frame = 0
      if (Math.abs(opened(open.current) - drawn.current) >= 0.001) invalidate()
    }
    // A frame later, after the page's own scroll work has set the new value.
    const wake = () => {
      frame ||= requestAnimationFrame(check)
    }
    window.addEventListener("scroll", wake, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", wake)
    }
  }, [invalidate, open])

  useFrame(() => {
    const opening = opened(open.current)
    if (Math.abs(opening - drawn.current) < 0.001) return
    drawn.current = opening
    group.current!.children.forEach((child, i) => {
      const [face, outline] = child.children as [THREE.Mesh, THREE.LineLoop]
      const next = blade(i, opening)
      face.geometry.dispose()
      outline.geometry.dispose()
      face.geometry = next.face
      outline.geometry = next.outline
    })
  })

  return (
    <group ref={group}>
      {resting.map(({ face, outline }, i) => (
        <group key={i} position-z={i * 0.002}>
          <mesh geometry={face}>
            <meshStandardMaterial color={i % 2 ? "#262626" : "#2e2e2e"} metalness={0.7} roughness={0.42} />
          </mesh>
          <lineLoop geometry={outline} position-z={0.001}>
            <lineBasicMaterial color="#5a5a5a" />
          </lineLoop>
        </group>
      ))}
    </group>
  )
}

/** Fine, shallow ridges round the barrel: a focus ring to turn. */
function FocusRidges() {
  const mesh = useRef<THREE.InstancedMesh>(null)
  useEffect(() => {
    const at = new THREE.Object3D()
    for (let i = 0; i < RIDGES; i++) {
      const angle = (i / RIDGES) * Math.PI * 2
      at.position.set(1.438 * Math.cos(angle), 1.438 * Math.sin(angle), 0.058)
      at.rotation.z = angle
      at.updateMatrix()
      mesh.current!.setMatrixAt(i, at.matrix)
    }
    mesh.current!.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, RIDGES]}>
      <boxGeometry args={[0.075, 0.009, 0.025]} />
      <meshStandardMaterial color="#444444" metalness={0.65} roughness={0.35} />
    </instancedMesh>
  )
}

function Ring({ radius, tube, z = 0, color, glow = 0 }: { radius: number; tube: number; z?: number; color: string; glow?: number }) {
  return (
    <mesh position-z={z}>
      <torusGeometry args={[radius, tube, 24, 128]} />
      <meshStandardMaterial color={color} metalness={0.55} roughness={0.38} emissive={color} emissiveIntensity={glow} />
    </mesh>
  )
}

function Lens({ follow, open }: { follow: boolean; open: React.RefObject<number> }) {
  const group = useRef<THREE.Group>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => {
    if (!follow) return
    function onMove(event: PointerEvent) {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1
      // Fully open, it no longer tilts, and it is off screen or nearly so.
      if (open.current < 1) invalidate()
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => window.removeEventListener("pointermove", onMove)
  }, [follow, invalidate, open])

  useFrame(() => {
    const lens = group.current!
    const flat = 1 - open.current
    const y = pointer.current.x * 0.14 * flat - lens.rotation.y
    const x = pointer.current.y * 0.1 * flat - lens.rotation.x
    lens.rotation.y += y * 0.06
    lens.rotation.x += x * 0.06
    // Keep drawing only until the tilt settles.
    if (Math.abs(x) + Math.abs(y) > 0.002) invalidate()
  })

  return (
    <group ref={group}>
      {/* Backs the gaps between the rings; the middle stays open onto the scene. */}
      <mesh position-z={-0.3}>
        <ringGeometry args={[1.18, 1.48, 96]} />
        <meshBasicMaterial color="#141414" />
      </mesh>
      <Blades open={open} />
      <Ring radius={1.24} tube={0.07} z={0.04} color="#1b1b1b" />
      <Ring radius={1.34} tube={0.016} z={0.09} color="#f09a66" glow={0.35} />
      <Ring radius={1.43} tube={0.065} color="#2a2a2a" />
      <FocusRidges />
      {/* Two faint reflections stand in for the front glass. */}
      {[
        [0.98, 1.9, 0.9, 0.16],
        [0.84, 5.2, 0.5, 0.08],
      ].map(([radius, start, length, opacity]) => (
        <mesh key={start} position-z={0.14}>
          <ringGeometry args={[radius, radius + 0.045, 48, 1, start, length]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={opacity} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

/**
 * Times the frames drawn back to back, and lowers the resolution a step on a
 * device that cannot keep up with them.
 */
function Quality() {
  const setDpr = useThree((state) => state.setDpr)
  const seen = useRef({ last: 0, total: 0, count: 0, steps: [1, 0.75] })

  useFrame(() => {
    const now = performance.now()
    const at = seen.current
    const gap = now - at.last
    at.last = now
    // A longer gap is the lens resting, not a slow frame.
    if (gap > 100) return
    at.total += gap
    if (++at.count < 30) return
    if (at.total / at.count > 24 && at.steps.length) setDpr(at.steps.shift()!)
    at.total = at.count = 0
  })

  return null
}

/** The landing page's one 3D moment. Loaded only on devices that can carry it. */
export default function LensScene({
  follow,
  open,
  onReady,
}: {
  follow: boolean
  open: React.RefObject<number>
  onReady: () => void
}) {
  return (
    <Canvas
      flat
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6], fov: 32 }}
      gl={{ antialias: true, alpha: true }}
      // Draws only when something changes, so it is idle off screen and paused.
      frameloop="demand"
      onCreated={onReady}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 4, 5]} intensity={2.4} />
      <directionalLight position={[-4, -3, 3]} intensity={1.4} color="#f09a66" />
      <Lens follow={follow} open={open} />
      <Quality />
    </Canvas>
  )
}
