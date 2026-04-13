import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const IDLE_TIMEOUT_MS = 2 * 60 * 1000 // 2 minutes

/**
 * Tracks user activity (controller movement, clicks, head movement).
 * After 2 minutes of inactivity, hard-refreshes the page to reset
 * everything back to the splash screen for the next user.
 */
export default function IdleReset() {
  const lastActivityRef = useRef(Date.now())
  const lastHeadPosRef = useRef(new THREE.Vector3())
  const { camera } = useThree()

  // Track DOM-level interactions (clicks, touches, controller triggers)
  useEffect(() => {
    const resetTimer = () => {
      lastActivityRef.current = Date.now()
    }

    const events = ['click', 'touchstart', 'pointerdown', 'pointermove', 'keydown']
    events.forEach(e => window.addEventListener(e, resetTimer, { passive: true }))

    return () => {
      events.forEach(e => window.removeEventListener(e, resetTimer))
    }
  }, [])

  // Track head movement in VR + check timeout every frame
  useFrame(() => {
    const now = Date.now()

    // Detect head movement (camera position change > threshold)
    const currentPos = camera.position
    const dist = currentPos.distanceTo(lastHeadPosRef.current)
    if (dist > 0.02) {
      // Head moved significantly — reset timer
      lastActivityRef.current = now
      lastHeadPosRef.current.copy(currentPos)
    }

    // Check if we've been idle too long
    if (now - lastActivityRef.current > IDLE_TIMEOUT_MS) {
      // Hard refresh — this exits VR, reloads the page, and puts
      // the user back at the splash/onboarding screen
      window.location.reload()
    }
  })

  return null
}
