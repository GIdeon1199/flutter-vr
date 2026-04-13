import { useRef, useMemo, useState, useEffect } from 'react'
import { Interactive } from '@react-three/xr'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import POEMS from '../data/poems'

interface CompletionProps {
  onRestart: () => void
}

export default function Completion({ onRestart }: CompletionProps) {
  const groupRef = useRef<THREE.Group>(null)
  const { gl, camera } = useThree()
  const [showButton, setShowButton] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setShowButton(true), 3000)
    return () => clearTimeout(timer)
  }, [])

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 900
    const ctx = canvas.getContext('2d')!

    // Background
    ctx.fillStyle = 'rgba(10, 12, 30, 0.95)'
    ctx.beginPath()
    ctx.roundRect(20, 20, canvas.width - 40, canvas.height - 40, 28)
    ctx.fill()

    // Golden border
    ctx.strokeStyle = '#ffe0a0'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.roundRect(40, 40, canvas.width - 80, canvas.height - 80, 20)
    ctx.stroke()

    // Trophy icon
    ctx.font = '100px serif'
    ctx.textAlign = 'center'
    ctx.fillText('🏆', canvas.width / 2, 140)

    // Title
    ctx.fillStyle = '#ffe0a0'
    ctx.font = 'bold 52px Georgia, serif'
    ctx.fillText('Journey Complete', canvas.width / 2, 210)

    // Subtitle
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
    ctx.font = 'italic 28px Georgia, serif'
    ctx.fillText('You collected all 10 poems', canvas.width / 2, 260)

    // Poem titles list
    ctx.fillStyle = '#ffffff'
    ctx.font = '26px Georgia, serif'
    POEMS.forEach((poem, i) => {
      const y = 320 + i * 42
      ctx.fillStyle = 'rgba(255, 224, 160, 0.6)'
      ctx.fillText(`${i + 1}.`, canvas.width / 2 - 180, y)
      ctx.fillStyle = '#ffffff'
      ctx.fillText(poem.title, canvas.width / 2 + 20, y)
    })

    // Thank you
    ctx.fillStyle = 'rgba(255, 224, 160, 0.5)'
    ctx.font = 'italic 24px Georgia, serif'
    ctx.fillText('Thank you for pausing to notice.', canvas.width / 2, canvas.height - 70)

    const tex = new THREE.CanvasTexture(canvas)
    tex.needsUpdate = true
    return tex
  }, [])

  const buttonTexture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 128
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#ffe0a0'
    ctx.beginPath()
    ctx.roundRect(20, 15, canvas.width - 40, canvas.height - 30, 30)
    ctx.fill()
    ctx.fillStyle = '#1a1a3e'
    ctx.font = 'bold 42px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('✦  Begin Again', canvas.width / 2, canvas.height / 2)
    const tex = new THREE.CanvasTexture(canvas)
    tex.needsUpdate = true
    return tex
  }, [])

  // Head-track
  useFrame(() => {
    if (!groupRef.current) return
    const activeCamera = gl.xr.isPresenting ? gl.xr.getCamera() : camera
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(activeCamera.quaternion)
    const targetPos = activeCamera.position.clone().add(forward.multiplyScalar(1.6))
    groupRef.current.position.lerp(targetPos, 0.06)
    groupRef.current.lookAt(activeCamera.position)
  })

  return (
    <group ref={groupRef}>
      {/* Main card */}
      <mesh position={[0, 0.15, 0]}>
        <planeGeometry args={[2.2, 1.95]} />
        <meshBasicMaterial map={texture} transparent side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      {/* Restart button */}
      {showButton && (
        <Interactive onSelect={onRestart}>
          <mesh position={[0, -1.0, 0.01]} onClick={onRestart}>
            <planeGeometry args={[1.0, 0.25]} />
            <meshBasicMaterial map={buttonTexture} transparent side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </Interactive>
      )}
    </group>
  )
}
