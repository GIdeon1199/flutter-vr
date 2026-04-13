import { useRef, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Interactive } from '@react-three/xr'
import * as THREE from 'three'

interface ButterflyProps {
  id: number
  position: [number, number, number]
  onCatch: (id: number) => void
}

/**
 * Loads an image and removes any near-white / checkerboard background
 * by making those pixels transparent via canvas pixel manipulation.
 */
function useTransparentTexture(url: string): THREE.CanvasTexture | null {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null)

  useEffect(() => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0)

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const data = imageData.data

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i]
        const g = data[i + 1]
        const b = data[i + 2]

        // Detect checkerboard: it alternates between white (#fff) and light gray (#ccc)
        // Remove any pixel where R, G, B are all above 180 and within 30 of each other (grayish/white)
        const max = Math.max(r, g, b)
        const min = Math.min(r, g, b)
        const saturation = max - min

        if (r > 170 && g > 170 && b > 170 && saturation < 35) {
          data[i + 3] = 0 // set alpha to 0
        }
      }

      ctx.putImageData(imageData, 0, 0)

      const tex = new THREE.CanvasTexture(canvas)
      tex.needsUpdate = true
      setTexture(tex)
    }
    img.src = url
  }, [url])

  return texture
}

export default function Butterfly({ id, position, onCatch }: ButterflyProps) {
  const groupRef = useRef<THREE.Group>(null)
  const meshRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const [timeOffset] = useState(Math.random() * 100)
  const origin = useRef(new THREE.Vector3(...position)).current

  const texture = useTransparentTexture('/butterfly.png')

  useFrame((state) => {
    if (!groupRef.current || !meshRef.current) return
    const t = state.clock.elapsedTime + timeOffset

    // Simulate wing-flapping by oscillating the X scale
    const flap = 0.4 + Math.abs(Math.sin(t * 8)) * 0.6
    meshRef.current.scale.x = flap

    // Flight path — lazy drifting figure-8
    groupRef.current.position.x = origin.x + Math.sin(t * 0.8) * 2.5
    groupRef.current.position.z = origin.z + Math.cos(t * 0.6) * 2.5
    groupRef.current.position.y = origin.y + Math.sin(t * 1.5) * 0.6

    // Billboard: always face the camera
    groupRef.current.quaternion.copy(state.camera.quaternion)
  })

  const handleSelect = () => {
    onCatch(id)
  }

  if (!texture) return null

  return (
    <Interactive onHover={() => setHovered(true)} onBlur={() => setHovered(false)} onSelect={handleSelect}>
      <group ref={groupRef} position={position} onClick={handleSelect}>
        {/* Invisible hitbox for reliable raycasting */}
        <mesh visible={false}>
          <sphereGeometry args={[0.6]} />
          <meshBasicMaterial />
        </mesh>

        {/* The actual butterfly sprite */}
        <mesh ref={meshRef} scale={hovered ? 1.4 : 1}>
          <planeGeometry args={[1.2, 1.2]} />
          <meshBasicMaterial
            map={texture}
            transparent={true}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>
    </Interactive>
  )
}
