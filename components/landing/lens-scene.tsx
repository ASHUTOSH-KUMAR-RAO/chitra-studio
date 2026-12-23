"use client"

import { useEffect, useMemo, useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import * as THREE from "three"

const BLADES = 7
const OPENING = 0.62
const EDGE = 1.22
/** How far each blade sweeps round from the opening to the barrel. */
const SWIRL = 0.95

// The placeholder footage: a slow dusk over drifting ridges, drawn per pixel.
const VERTEX = `varying vec2 v; void main() { v = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
const FRAGMENT = `
uniform float t;
varying vec2 v;
float ridge(float x, float base, float a, float f, float speed) {
  float p = x * f + t * speed;
  return base + a * (sin(p) + 0.5 * sin(p * 2.3 + 1.7) + 0.25 * sin(p * 4.7));
}
void main() {
  vec3 sky = mix(vec3(0.95, 0.62, 0.40), vec3(0.05, 0.20, 0.24), smoothstep(-0.15, 0.6, v.y));
  vec2 sun = vec2(0.14 * sin(t * 0.12), 0.06 + 0.07 * sin(t * 0.17));
  float d = distance(v, sun);
  sky += vec3(0.35, 0.18, 0.06) * exp(-d * 5.0);
  sky = mix(sky, vec3(1.0, 0.88, 0.68), smoothstep(0.17, 0.16, d));
  sky += 0.05 * smoothstep(0.6, 1.0, sin(v.y * 26.0 + sin(v.x * 3.0 + t * 0.3) * 2.0)) * smoothstep(0.1, 0.5, v.y);
  vec3 c = sky;
  c = mix(c, vec3(0.45, 0.33, 0.30), smoothstep(0.006, 0.0, v.y - ridge(v.x, -0.07, 0.07, 3.0, 0.10)));
  c = mix(c, vec3(0.13, 0.22, 0.23), smoothstep(0.006, 0.0, v.y - ridge(v.x, -0.22, 0.08, 4.0, 0.22)));
  c = mix(c, vec3(0.03, 0.09, 0.10), smoothstep(0.006, 0.0, v.y - ridge(v.x, -0.40, 0.09, 2.6, 0.42)));
  gl_FragColor = vec4(c, 1.0);
}`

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

function Footage() {
  const material = useRef<THREE.ShaderMaterial>(null)
  const uniforms = useMemo(() => ({ t: { value: 0 } }), [])
  useFrame((_, delta) => {
    material.current!.uniforms.t.value += Math.min(delta, 0.1)
  })
  return (
    <mesh position-z={-0.2}>
      <circleGeometry args={[1.18, 64]} />
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={VERTEX} fragmentShader={FRAGMENT} />
    </mesh>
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

function Lens() {
  const group = useRef<THREE.Group>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const blades = useBlades()

  useEffect(() => {
    function onMove(event: PointerEvent) {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => window.removeEventListener("pointermove", onMove)
  }, [])

  useFrame(() => {
    const lens = group.current!
    lens.rotation.y += (pointer.current.x * 0.14 - lens.rotation.y) * 0.04
    lens.rotation.x += (pointer.current.y * 0.1 - lens.rotation.x) * 0.04
  })

  return (
    <group ref={group}>
      {/* Backs the gaps between the rings, so the page never shows through. */}
      <mesh position-z={-0.3}>
        <circleGeometry args={[1.45, 96]} />
        <meshBasicMaterial color="#141414" />
      </mesh>
      <Footage />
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
      <Ring radius={1.45} tube={0.1} color="#2a2a2a" />
      {Array.from({ length: 72 }, (_, i) => (
        <mesh key={i} position={[1.555 * Math.cos((i / 72) * Math.PI * 2), 1.555 * Math.sin((i / 72) * Math.PI * 2), -0.02]} rotation-z={(i / 72) * Math.PI * 2}>
          <boxGeometry args={[0.05, 0.035, 0.14]} />
          <meshStandardMaterial color="#333333" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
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
export default function LensScene({ running, visible, onReady }: { running: boolean; visible: boolean; onReady: () => void }) {
  return (
    <Canvas
      flat
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 6], fov: 32 }}
      gl={{ antialias: true, alpha: true }}
      // Nothing is drawn while off screen or paused.
      frameloop={running && visible ? "always" : visible ? "demand" : "never"}
      onCreated={onReady}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 4, 5]} intensity={2.4} />
      <directionalLight position={[-4, -3, 3]} intensity={1.4} color="#f09a66" />
      <Lens />
    </Canvas>
  )
}
