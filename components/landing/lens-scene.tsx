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

/** Aperture blades that tile the barrel and leave a seven-sided opening. */
function useBlades() {
  return useMemo(
    () =>
      Array.from({ length: BLADES }, (_, i) => {
        const a = (i / BLADES) * Math.PI * 2
        const b = ((i + 1) / BLADES) * Math.PI * 2
        const points = [
          polar(OPENING, a),
          polar(OPENING, b),
          polar(EDGE, b + SWIRL),
          polar(EDGE, (a + b) / 2 + SWIRL),
          polar(EDGE, a + SWIRL),
        ]
        return {
          face: new THREE.ShapeGeometry(new THREE.Shape(points)),
          outline: new THREE.BufferGeometry().setFromPoints(points),
        }
      }),
    []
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

function Lens({ follow }: { follow: boolean }) {
  const group = useRef<THREE.Group>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const blades = useBlades()
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => {
    if (!follow) return
    function onMove(event: PointerEvent) {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1
      invalidate()
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => window.removeEventListener("pointermove", onMove)
  }, [follow, invalidate])

  useFrame(() => {
    const lens = group.current!
    const y = pointer.current.x * 0.14 - lens.rotation.y
    const x = pointer.current.y * 0.1 - lens.rotation.x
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
      {blades.map(({ face, outline }, i) => (
        <group key={i} position-z={i * 0.002}>
          <mesh geometry={face}>
            <meshStandardMaterial color={i % 2 ? "#262626" : "#2e2e2e"} metalness={0.7} roughness={0.42} />
          </mesh>
          <lineLoop geometry={outline} position-z={0.001}>
            <lineBasicMaterial color="#5a5a5a" />
          </lineLoop>
        </group>
      ))}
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

/** The landing page's one 3D moment. Loaded only on devices that can carry it. */
export default function LensScene({ follow, onReady }: { follow: boolean; onReady: () => void }) {
  return (
    <Canvas
      flat
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 6], fov: 32 }}
      gl={{ antialias: true, alpha: true }}
      // Draws only when something changes, so it is idle off screen and paused.
      frameloop="demand"
      onCreated={onReady}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 4, 5]} intensity={2.4} />
      <directionalLight position={[-4, -3, 3]} intensity={1.4} color="#f09a66" />
      <Lens follow={follow} />
    </Canvas>
  )
}
