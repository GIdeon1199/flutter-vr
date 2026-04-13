import { useEffect, useRef, useState, useMemo } from 'react'
import { Interactive } from '@react-three/xr'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

interface PoemDisplayProps {
  title: string
  lines: string[]
  poemNumber: number
  totalPoems: number
  onDismiss: () => void
}

export default function PoemDisplay({ title, lines, poemNumber, totalPoems, onDismiss }: PoemDisplayProps) {
  const groupRef = useRef<THREE.Group>(null)
  const { gl, camera } = useThree()
  const [revealCount, setRevealCount] = useState(0)
  const [fullyRevealed, setFullyRevealed] = useState(false)

  // Animate lines appearing one by one
  useEffect(() => {
    if (revealCount < lines.length) {
      const timer = setTimeout(() => {
        setRevealCount(prev => prev + 1)
      }, 600)
      return () => clearTimeout(timer)
    } else {
      const timer = setTimeout(() => setFullyRevealed(true), 800)
      return () => clearTimeout(timer)
    }
  }, [revealCount, lines.length])

  // Build the poem card texture
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 768
    const ctx = canvas.getContext('2d')!

    // Background card
    ctx.fillStyle = 'rgba(15, 20, 40, 0.92)'
    ctx.beginPath()
    ctx.roundRect(30, 30, canvas.width - 60, canvas.height - 60, 24)
    ctx.fill()

    // Decorative border
    ctx.strokeStyle = '#ffe0a0'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(50, 50, canvas.width - 100, canvas.height - 100, 16)
    ctx.stroke()

    // Title
    ctx.fillStyle = '#ffe0a0'
    ctx.font = 'bold 48px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.fillText(`"${title}"`, canvas.width / 2, 80)

    // Poem number
    ctx.fillStyle = 'rgba(255, 224, 160, 0.5)'
    ctx.font = '24px Georgia, serif'
    ctx.fillText(`${poemNumber} / ${totalPoems}`, canvas.width / 2, 140)

    // Poem lines
    ctx.fillStyle = '#ffffff'
    ctx.font = 'italic 34px Georgia, serif'
    let y = 200

    for (let i = 0; i < revealCount; i++) {
      const line = lines[i]
      const words = line.split(' ')
      let currentLine = ''
      for (const word of words) {
        const test = currentLine + word + ' '
        if (ctx.measureText(test).width > canvas.width - 160) {
          ctx.fillText(currentLine.trim(), canvas.width / 2, y)
          currentLine = word + ' '
          y += 42
        } else {
          currentLine = test
        }
      }
      ctx.fillText(currentLine.trim(), canvas.width / 2, y)
      y += 55
    }

    const tex = new THREE.CanvasTexture(canvas)
    tex.needsUpdate = true
    return tex
  }, [revealCount, title, lines, poemNumber, totalPoems])

  // Build a separate "Next" button texture
  const buttonTexture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 128
    const ctx = canvas.getContext('2d')!

    // Button background
    ctx.fillStyle = '#ffe0a0'
    ctx.beginPath()
    ctx.roundRect(20, 15, canvas.width - 40, canvas.height - 30, 30)
    ctx.fill()

    // Button text
    ctx.fillStyle = '#1a1a3e'
    ctx.font = 'bold 42px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const nextText = poemNumber < totalPoems ? '▶  Next Poem' : '✦  Restart'
    ctx.fillText(nextText, canvas.width / 2, canvas.height / 2)

    const tex = new THREE.CanvasTexture(canvas)
    tex.needsUpdate = true
    return tex
  }, [poemNumber, totalPoems])

  // Head-track: smoothly follow the camera so it's always in front of you
  useFrame(() => {
    if (!groupRef.current) return
    const activeCamera = gl.xr.isPresenting ? gl.xr.getCamera() : camera

    // Target position: 1.5m in front of the camera
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(activeCamera.quaternion)
    const targetPos = activeCamera.position.clone().add(forward.multiplyScalar(1.5))

    // Smooth lerp so it doesn't jitter
    groupRef.current.position.lerp(targetPos, 0.08)

    // Always face the camera
    groupRef.current.lookAt(activeCamera.position)
  })

  return (
    <group ref={groupRef}>
      {/* Poem card */}
      <mesh position={[0, 0.15, 0]}>
        <planeGeometry args={[2.2, 1.65]} />
        <meshBasicMaterial map={texture} transparent side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      {/* "Next Poem" button — separate clickable mesh, only shown when fully revealed */}
      {fullyRevealed && (
        <Interactive onSelect={onDismiss}>
          <mesh position={[0, -0.85, 0.01]} onClick={onDismiss}>
            <planeGeometry args={[1.0, 0.25]} />
            <meshBasicMaterial map={buttonTexture} transparent side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </Interactive>
      )}
    </group>
  )
}
