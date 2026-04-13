import { useEffect, useRef, useState } from 'react'
import { Interactive } from '@react-three/xr'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

interface DialogPageProps {
  text: string
  position: THREE.Vector3
  onDismiss: () => void
}

export default function StandingStone({ text, position, onDismiss }: DialogPageProps) {
  const groupRef = useRef<THREE.Group>(null)
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null)
  const { gl, camera } = useThree()
  
  useEffect(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 512
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      ctx.strokeStyle = '#6ee7b7'
      ctx.lineWidth = 10
      ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40)

      ctx.fillStyle = '#1e293b'
      ctx.font = 'bold 50px ui-sans-serif, system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      
      const words = text.split(' ')
      let line = ''
      let y = 120
      
      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' '
        const metrics = ctx.measureText(testLine)
        if (metrics.width > canvas.width - 100 && n > 0) {
          ctx.fillText(line, canvas.width / 2, y)
          line = words[n] + ' '
          y += 80
        } else {
          line = testLine
        }
      }
      ctx.fillText(line, canvas.width / 2, y)
      
      // Add dismissal hint
      ctx.font = '30px sans-serif'
      ctx.fillStyle = '#64748b'
      ctx.fillText('(Click to close)', canvas.width / 2, canvas.height - 60)

      const tex = new THREE.CanvasTexture(canvas)
      tex.needsUpdate = true
      setTexture(tex)
    }
  }, [text])

  useFrame(() => {
    // Dynamically look directly at the active camera frame-by-frame perfectly!
    if (groupRef.current) {
      const activeCamera = gl.xr.isPresenting ? gl.xr.getCamera() : camera
      groupRef.current.lookAt(activeCamera.position)
    }
  })

  if (!texture) return null

  return (
    <Interactive onSelect={onDismiss}>
      <group ref={groupRef} position={position} onClick={onDismiss}>
        {/* Floating Paper Body */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.5, 0.75, 0.05]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>

        {/* Text Texture projected slightly forward */}
        <mesh position={[0, 0, 0.026]}>
          <planeGeometry args={[1.4, 0.7]} />
          <meshBasicMaterial map={texture} transparent alphaTest={0.05} />
        </mesh>
      </group>
    </Interactive>
  )
}
