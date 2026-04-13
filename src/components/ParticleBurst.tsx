import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface ParticleBurstProps {
  position: THREE.Vector3
  onComplete: () => void
}

/**
 * A burst of golden sparkle particles that expand outward
 * from where a butterfly was caught, then fade away.
 */
export default function ParticleBurst({ position, onComplete }: ParticleBurstProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const startTime = useRef(Date.now())
  const count = 40

  const particles = useMemo(() => {
    return Array.from({ length: count }).map(() => {
      // Random direction in a sphere
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const speed = 1.5 + Math.random() * 2.5
      return {
        vx: Math.sin(phi) * Math.cos(theta) * speed,
        vy: Math.sin(phi) * Math.sin(theta) * speed,
        vz: Math.cos(phi) * speed,
        scale: 0.02 + Math.random() * 0.04,
      }
    })
  }, [])

  useFrame(() => {
    if (!meshRef.current) return
    const elapsed = (Date.now() - startTime.current) / 1000
    
    // Auto-remove after 1.2 seconds
    if (elapsed > 1.2) {
      onComplete()
      return
    }

    const fade = Math.max(0, 1 - elapsed / 1.2)

    particles.forEach((p, i) => {
      dummy.position.set(
        position.x + p.vx * elapsed,
        position.y + p.vy * elapsed - 0.5 * elapsed * elapsed, // gravity
        position.z + p.vz * elapsed
      )
      dummy.scale.setScalar(p.scale * fade)
      dummy.updateMatrix()
      meshRef.current!.setMatrixAt(i, dummy.matrix)
    })
    meshRef.current.instanceMatrix.needsUpdate = true

    // Fade opacity
    const mat = meshRef.current.material as THREE.MeshBasicMaterial
    mat.opacity = fade
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color="#ffe4a0" transparent opacity={1} depthWrite={false} />
    </instancedMesh>
  )
}
