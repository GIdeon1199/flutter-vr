import { useState, useMemo, useRef, useCallback } from 'react'
import * as THREE from 'three'
import { useThree, useFrame } from '@react-three/fiber'
import Butterfly from './Butterfly'
import StandingStone from './StandingStone'
import PoemDisplay from './PoemDisplay'
import Environment from './Environment'
import Onboarding from './Onboarding'
import AmbientAudio from './AmbientAudio'
import ParticleBurst from './ParticleBurst'
import Completion from './Completion'
import IdleReset from './IdleReset'
import { Controllers, Hands } from '@react-three/xr'
import POEMS from '../data/poems'

type GamePhase = 'onboarding' | 'hunting' | 'line-popup' | 'full-poem' | 'complete'

function generateButterflies(lineCount: number) {
  return Array.from({ length: lineCount }).map((_, i) => {
    const radius = 4 + Math.random() * 4
    const angle = (i / lineCount) * Math.PI * 2 + (Math.random() * 0.6 - 0.3)
    return {
      id: i,
      position: [
        Math.cos(angle) * radius,
        1 + Math.random() * 2.5,
        Math.sin(angle) * radius
      ] as [number, number, number]
    }
  })
}

export default function FlutterWorld({ inVR }: { inVR: boolean }) {
  const { gl, camera } = useThree()
  const [poemIndex, setPoemIndex] = useState(0)
  const [phase, setPhase] = useState<GamePhase>('onboarding')
  const [collectedCount, setCollectedCount] = useState(0)
  const [activePopup, setActivePopup] = useState<{ id: number; line: string; position: THREE.Vector3 } | null>(null)
  const [activeButterflies, setActiveButterflies] = useState(() => generateButterflies(POEMS[0].lines.length))
  const [renderKey, setRenderKey] = useState(0)
  const [bursts, setBursts] = useState<{ id: number; position: THREE.Vector3 }[]>([])

  const currentPoem = POEMS[poemIndex % POEMS.length]

  // ─── Title texture with progress dots ───
  const titleTexture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 320
    const ctx = canvas.getContext('2d')!
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Title
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 64px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.shadowColor = 'rgba(0,0,0,0.6)'
    ctx.shadowBlur = 12
    ctx.fillText(`"${currentPoem.title}"`, canvas.width / 2, 70)
    ctx.shadowBlur = 0

    // Poem counter
    ctx.font = '30px Georgia, serif'
    ctx.fillStyle = '#ffe0a0'
    ctx.fillText(`Poem ${(poemIndex % POEMS.length) + 1} of ${POEMS.length}`, canvas.width / 2, 130)

    // Progress dots — one per butterfly line
    const totalDots = currentPoem.lines.length
    const dotSpacing = 32
    const dotsStartX = canvas.width / 2 - ((totalDots - 1) * dotSpacing) / 2
    const dotY = 200

    for (let i = 0; i < totalDots; i++) {
      const caught = i < collectedCount
      ctx.beginPath()
      ctx.arc(dotsStartX + i * dotSpacing, dotY, caught ? 12 : 8, 0, Math.PI * 2)
      ctx.fillStyle = caught ? '#ffe0a0' : 'rgba(255,255,255,0.25)'
      ctx.fill()
      if (caught) {
        // Glow ring
        ctx.strokeStyle = 'rgba(255, 224, 160, 0.4)'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.arc(dotsStartX + i * dotSpacing, dotY, 16, 0, Math.PI * 2)
        ctx.stroke()
      }
    }

    // Remaining text
    const remaining = totalDots - collectedCount
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
    ctx.font = '24px Georgia, serif'
    ctx.fillText(remaining > 0 ? `${remaining} butterfl${remaining === 1 ? 'y' : 'ies'} remaining` : 'All caught!', canvas.width / 2, 260)

    const tex = new THREE.CanvasTexture(canvas)
    tex.needsUpdate = true
    return tex
  }, [poemIndex, collectedCount])

  // ─── Handlers ───
  const handleCatch = useCallback((id: number) => {
    // Get position for particle burst before removing
    const bf = activeButterflies.find(b => b.id === id)
    if (bf) {
      setBursts(prev => [...prev, { id: renderKey * 100 + id, position: new THREE.Vector3(...bf.position) }])
    }

    setActiveButterflies(prev => prev.filter(b => b.id !== id))
    setCollectedCount(prev => prev + 1)

    const line = currentPoem.lines[id]
    const activeCamera = gl.xr.isPresenting ? gl.xr.getCamera() : camera
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(activeCamera.quaternion)
    const spawnPos = activeCamera.position.clone().add(forward.multiplyScalar(1.2))

    setActivePopup({ id, line, position: spawnPos })
    setPhase('line-popup')
  }, [currentPoem, gl, camera, activeButterflies, renderKey])

  const handleDismissLine = useCallback(() => {
    setActivePopup(null)
    setCollectedCount(current => {
      if (current >= currentPoem.lines.length) {
        setTimeout(() => setPhase('full-poem'), 500)
      } else {
        setPhase('hunting')
      }
      return current
    })
  }, [currentPoem.lines.length])

  const handleDismissPoem = useCallback(() => {
    const nextIndex = (poemIndex + 1) % POEMS.length

    // If we've completed all poems, show completion screen
    if (poemIndex + 1 >= POEMS.length) {
      setPhase('complete')
      return
    }

    const nextPoem = POEMS[nextIndex]
    setPoemIndex(nextIndex)
    setPhase('hunting')
    setCollectedCount(0)
    setActivePopup(null)
    setActiveButterflies(generateButterflies(nextPoem.lines.length))
    setRenderKey(prev => prev + 1)
    setBursts([])
  }, [poemIndex])

  const handleRestart = useCallback(() => {
    setPoemIndex(0)
    setPhase('hunting')
    setCollectedCount(0)
    setActivePopup(null)
    setActiveButterflies(generateButterflies(POEMS[0].lines.length))
    setRenderKey(prev => prev + 1)
    setBursts([])
  }, [])

  const handleOnboardingComplete = useCallback(() => {
    setPhase('hunting')
  }, [])

  const removeBurst = useCallback((id: number) => {
    setBursts(prev => prev.filter(b => b.id !== id))
  }, [])

  // Billboard the title
  const titleRef = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    if (titleRef.current) {
      titleRef.current.quaternion.copy(state.camera.quaternion)
    }
  })

  return (
    <>
      {/* Ambient audio — always running */}
      <AmbientAudio />

      {/* Auto-reset after 2min idle — showcase mode */}
      <IdleReset />

      {/* Themed environment */}
      <Environment theme={currentPoem.theme} />
      <Controllers />
      <Hands />

      {/* ─── ONBOARDING ─── */}
      {phase === 'onboarding' && (
        <Onboarding onComplete={handleOnboardingComplete} />
      )}

      {/* ─── HUNTING / LINE POPUP ─── */}
      {(phase === 'hunting' || phase === 'line-popup') && (
        <mesh ref={titleRef} position={[0, 5.5, -8]}>
          <planeGeometry args={[7, 2.2]} />
          <meshBasicMaterial map={titleTexture} transparent depthWrite={false} />
        </mesh>
      )}

      {phase === 'hunting' && activeButterflies.map(b => (
        <Butterfly key={`bf-${renderKey}-${b.id}`} id={b.id} position={b.position} onCatch={handleCatch} />
      ))}

      {/* Particle bursts from caught butterflies */}
      {bursts.map(burst => (
        <ParticleBurst
          key={`burst-${burst.id}`}
          position={burst.position}
          onComplete={() => removeBurst(burst.id)}
        />
      ))}

      {/* Individual line popup */}
      {phase === 'line-popup' && activePopup && (
        <StandingStone
          key={`line-${renderKey}-${activePopup.id}`}
          text={activePopup.line}
          position={activePopup.position}
          onDismiss={handleDismissLine}
        />
      )}

      {/* ─── FULL POEM ─── */}
      {phase === 'full-poem' && (
        <PoemDisplay
          key={`poem-${renderKey}`}
          title={currentPoem.title}
          lines={currentPoem.lines}
          poemNumber={(poemIndex % POEMS.length) + 1}
          totalPoems={POEMS.length}
          onDismiss={handleDismissPoem}
        />
      )}

      {/* ─── COMPLETION ─── */}
      {phase === 'complete' && (
        <Completion onRestart={handleRestart} />
      )}
    </>
  )
}
