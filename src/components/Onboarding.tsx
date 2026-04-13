import { useState, useEffect, useRef, useMemo } from 'react'
import { Interactive } from '@react-three/xr'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

interface OnboardingProps {
  onComplete: () => void
}

const SLIDES = [
  {
    title: 'Welcome to Flutter',
    body: 'A poetry experience in VR',
    hint: 'Tap to continue →',
    icon: '🦋'
  },
  {
    title: 'Find the Butterflies',
    body: 'Look around you — colorful\nbutterflies are fluttering nearby.\nPoint your controller at one.',
    hint: 'Tap to continue →',
    icon: '👀'
  },
  {
    title: 'Catch Them',
    body: 'Click or squeeze the trigger\nto catch a butterfly.\nEach one carries a line of poetry.',
    hint: 'Tap to continue →',
    icon: '🎯'
  },
  {
    title: 'Read the Poem',
    body: 'After catching all butterflies,\nthe full poem assembles before you.\nTap "Next Poem" to continue.',
    hint: 'Tap to begin! →',
    icon: '📜'
  },
]

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [slideIndex, setSlideIndex] = useState(0)
  const groupRef = useRef<THREE.Group>(null)
  const { gl, camera } = useThree()

  const slide = SLIDES[slideIndex]
  const isLast = slideIndex === SLIDES.length - 1

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 768
    const ctx = canvas.getContext('2d')!

    // Background
    ctx.fillStyle = 'rgba(10, 12, 30, 0.93)'
    ctx.beginPath()
    ctx.roundRect(30, 30, canvas.width - 60, canvas.height - 60, 28)
    ctx.fill()

    // Border
    ctx.strokeStyle = 'rgba(255, 224, 160, 0.4)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(50, 50, canvas.width - 100, canvas.height - 100, 20)
    ctx.stroke()

    // Icon
    ctx.font = '120px serif'
    ctx.textAlign = 'center'
    ctx.fillText(slide.icon, canvas.width / 2, 200)

    // Title
    ctx.fillStyle = '#ffe0a0'
    ctx.font = 'bold 56px Georgia, serif'
    ctx.textBaseline = 'top'
    ctx.fillText(slide.title, canvas.width / 2, 260)

    // Body
    ctx.fillStyle = '#ffffff'
    ctx.font = '36px Georgia, serif'
    const bodyLines = slide.body.split('\n')
    bodyLines.forEach((line, i) => {
      ctx.fillText(line, canvas.width / 2, 350 + i * 50)
    })

    // Progress dots
    const dotY = 560
    SLIDES.forEach((_, i) => {
      ctx.beginPath()
      ctx.arc(canvas.width / 2 - ((SLIDES.length - 1) * 15) + i * 30, dotY, 8, 0, Math.PI * 2)
      ctx.fillStyle = i === slideIndex ? '#ffe0a0' : 'rgba(255,255,255,0.2)'
      ctx.fill()
    })

    // Hint
    ctx.fillStyle = 'rgba(255, 224, 160, 0.6)'
    ctx.font = '30px Georgia, serif'
    ctx.fillText(slide.hint, canvas.width / 2, 620)

    const tex = new THREE.CanvasTexture(canvas)
    tex.needsUpdate = true
    return tex
  }, [slideIndex])

  const handleTap = () => {
    if (isLast) {
      onComplete()
    } else {
      setSlideIndex(prev => prev + 1)
    }
  }

  // Head-track
  useFrame(() => {
    if (!groupRef.current) return
    const activeCamera = gl.xr.isPresenting ? gl.xr.getCamera() : camera
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(activeCamera.quaternion)
    const targetPos = activeCamera.position.clone().add(forward.multiplyScalar(1.5))
    groupRef.current.position.lerp(targetPos, 0.08)
    groupRef.current.lookAt(activeCamera.position)
  })

  return (
    <Interactive onSelect={handleTap}>
      <group ref={groupRef} onClick={handleTap}>
        <mesh>
          <planeGeometry args={[2.2, 1.65]} />
          <meshBasicMaterial map={texture} transparent side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>
    </Interactive>
  )
}
