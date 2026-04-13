import { useRef, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { PoemTheme } from '../data/poems'

interface EnvironmentProps {
  theme: PoemTheme
}

// ─── Sky Dome with themed gradient + gentle breathing ───
function SkyDome({ colors }: { colors: string[] }) {
  const meshRef = useRef<THREE.Mesh>(null)

  useEffect(() => {
    if (!meshRef.current) return
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 512
    const ctx = canvas.getContext('2d')!
    const gradient = ctx.createLinearGradient(0, 0, 0, 512)
    colors.forEach((color, i) => {
      gradient.addColorStop(i / (colors.length - 1), color)
    })
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 1, 512)
    const tex = new THREE.CanvasTexture(canvas)
    tex.needsUpdate = true
    const mat = meshRef.current.material as THREE.MeshBasicMaterial
    if (mat.map) mat.map.dispose()
    mat.map = tex
    mat.needsUpdate = true
  }, [colors])

  // Gentle sky rotation — makes clouds/atmosphere feel alive
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.003
    }
  })

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[80, 32, 32]} />
      <meshBasicMaterial side={THREE.BackSide} depthWrite={false} />
    </mesh>
  )
}

// ─── Imperative Fog Manager (avoids R3F crash on re-mount) ───
function FogManager({ color, near = 25, far = 70 }: { color: string; near?: number; far?: number }) {
  const { scene } = useThree()
  
  useEffect(() => {
    scene.fog = new THREE.Fog(color, near, far)
    return () => { scene.fog = null }
  }, [scene, color, near, far])

  return null
}

// ─── Stylized Tree ───
function Tree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.15, 0.25, 3, 8]} />
        <meshStandardMaterial color="#5c3d2e" roughness={1} />
      </mesh>
      <mesh position={[0, 3.5, 0]}>
        <sphereGeometry args={[1.8, 16, 12]} />
        <meshStandardMaterial color="#4a8c3f" roughness={0.9} />
      </mesh>
      <mesh position={[0.5, 4.0, 0.3]}>
        <sphereGeometry args={[1.2, 12, 10]} />
        <meshStandardMaterial color="#5ba84e" roughness={0.9} />
      </mesh>
      <mesh position={[-0.4, 3.8, -0.2]}>
        <sphereGeometry args={[1.0, 12, 10]} />
        <meshStandardMaterial color="#3d7a32" roughness={0.9} />
      </mesh>
    </group>
  )
}

// ─── Wildflower Patch ───
function Flowers({ center, count = 20, radius = 2 }: { center: [number, number, number]; count?: number; radius?: number }) {
  const flowers = useMemo(() => {
    const COLORS = ['#e74c8b', '#c084fc', '#f97316', '#fbbf24', '#f43f5e', '#a855f7', '#fff']
    return Array.from({ length: count }).map((_, i) => {
      const angle = Math.random() * Math.PI * 2
      const r = Math.random() * radius
      return {
        pos: [center[0] + Math.cos(angle) * r, center[1], center[2] + Math.sin(angle) * r] as [number, number, number],
        color: COLORS[i % COLORS.length],
        height: 0.15 + Math.random() * 0.25,
        petalSize: 0.03 + Math.random() * 0.04
      }
    })
  }, [center, count, radius])

  return (
    <group>
      {flowers.map((f, i) => (
        <group key={i} position={f.pos}>
          <mesh position={[0, f.height / 2, 0]}>
            <cylinderGeometry args={[0.008, 0.008, f.height, 4]} />
            <meshStandardMaterial color="#3d7a32" />
          </mesh>
          <mesh position={[0, f.height, 0]}>
            <sphereGeometry args={[f.petalSize, 6, 6]} />
            <meshBasicMaterial color={f.color} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// ─── Floating Particles ───
function FloatingParticles({ count = 200, color = '#ffe4a0' }: { count?: number; color?: string }) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const particles = useMemo(() => {
    return Array.from({ length: count }).map(() => ({
      x: (Math.random() - 0.5) * 40,
      y: 0.5 + Math.random() * 6,
      z: (Math.random() - 0.5) * 40,
      speed: 0.2 + Math.random() * 0.5,
      offset: Math.random() * Math.PI * 2,
      scale: 0.02 + Math.random() * 0.04
    }))
  }, [count])

  useFrame((state) => {
    if (!meshRef.current) return
    const t = state.clock.elapsedTime
    particles.forEach((p, i) => {
      dummy.position.set(
        p.x + Math.sin(t * p.speed + p.offset) * 0.5,
        p.y + Math.sin(t * p.speed * 1.3 + p.offset) * 0.3,
        p.z + Math.cos(t * p.speed * 0.7 + p.offset) * 0.5
      )
      dummy.scale.setScalar(p.scale * (0.7 + Math.sin(t * 2 + p.offset) * 0.3))
      dummy.updateMatrix()
      meshRef.current!.setMatrixAt(i, dummy.matrix)
    })
    meshRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color={color} transparent opacity={0.8} depthWrite={false} />
    </instancedMesh>
  )
}

// ─── Ground Fog Layer ───
function GroundFog({ color = '#ffe8cc' }: { color?: string }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    if (ref.current) {
      const mat = ref.current.material as THREE.MeshBasicMaterial
      mat.opacity = 0.12 + Math.sin(state.clock.elapsedTime * 0.3) * 0.04
    }
  })

  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.3, 0]}>
      <planeGeometry args={[80, 80]} />
      <meshBasicMaterial color={color} transparent opacity={0.15} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  )
}

// ─── Ground ───
function Ground({ color = '#5a9a50' }: { color?: string }) {
  const meshRef = useRef<THREE.Mesh>(null)

  useEffect(() => {
    if (!meshRef.current) return
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 512
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 300; i++) {
      const x = Math.random() * 512
      const y = Math.random() * 512
      const r = 10 + Math.random() * 40
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.06)'
      ctx.fill()
    }
    const tex = new THREE.CanvasTexture(canvas)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(8, 8)
    tex.needsUpdate = true
    const mat = meshRef.current.material as THREE.MeshStandardMaterial
    if (mat.map) mat.map.dispose()
    mat.map = tex
    mat.needsUpdate = true
  }, [color])

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
      <planeGeometry args={[100, 100]} />
      <meshStandardMaterial roughness={1} />
    </mesh>
  )
}

// ─── Tree positions ───
const TREES: { pos: [number, number, number]; scale: number }[] = [
  { pos: [-15, 0, -12], scale: 1.2 },
  { pos: [18, 0, -15], scale: 1.0 },
  { pos: [-20, 0, 5], scale: 0.9 },
  { pos: [22, 0, 8], scale: 1.3 },
  { pos: [-10, 0, -20], scale: 0.8 },
  { pos: [12, 0, 20], scale: 1.1 },
  { pos: [-25, 0, -18], scale: 0.7 },
  { pos: [28, 0, -5], scale: 0.85 },
]

const FLOWER_CLUSTERS: [number, number, number][] = [
  [-3, 0, -4], [4, 0, -2], [-5, 0, 3], [2, 0, 5],
  [-7, 0, -1], [6, 0, -6], [-2, 0, 7], [8, 0, 2],
  [-8, 0, -7], [3, 0, -8], [-4, 0, 6], [7, 0, 7],
]

// ─── Main Environment Export ───
export default function Environment({ theme }: EnvironmentProps) {
  return (
    <>
      <SkyDome colors={theme.sky} />
      <Ground color={theme.ground} />
      <GroundFog color={theme.fog} />
      <FogManager color={theme.fog} />

      <ambientLight intensity={0.5} color={theme.ambient} />
      <directionalLight position={[10, 15, -5]} intensity={1.5} color={theme.lightColor} castShadow />
      <directionalLight position={[-8, 10, 8]} intensity={0.3} color={theme.lightColor2} />

      {TREES.map((t, i) => (
        <Tree key={`tree-${i}`} position={t.pos} scale={t.scale} />
      ))}

      {FLOWER_CLUSTERS.map((c, i) => (
        <Flowers key={`flowers-${i}`} center={c} count={15} radius={1.5} />
      ))}

      <FloatingParticles count={250} color={theme.particleColor} />
    </>
  )
}
