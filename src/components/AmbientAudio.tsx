import { useEffect, useRef } from 'react'

/**
 * Procedural ambient soundscape using Web Audio API.
 * Generates: soft filtered wind noise + gentle pentatonic chime melody.
 * No external audio files needed.
 */
export default function AmbientAudio() {
  const ctxRef = useRef<AudioContext | null>(null)
  const startedRef = useRef(false)

  useEffect(() => {
    // WebXR requires audio to start from a user gesture, so we
    // listen for the first interaction and then start
    const startAudio = () => {
      if (startedRef.current) return
      startedRef.current = true

      const ctx = new AudioContext()
      ctxRef.current = ctx

      // ─── Wind (filtered white noise) ───
      const bufferSize = ctx.sampleRate * 4
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const output = noiseBuffer.getChannelData(0)
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.15
      }
      const windSource = ctx.createBufferSource()
      windSource.buffer = noiseBuffer
      windSource.loop = true

      const windFilter = ctx.createBiquadFilter()
      windFilter.type = 'lowpass'
      windFilter.frequency.value = 400
      windFilter.Q.value = 1

      const windGain = ctx.createGain()
      windGain.gain.value = 0.12

      windSource.connect(windFilter)
      windFilter.connect(windGain)
      windGain.connect(ctx.destination)
      windSource.start()

      // Gentle wind modulation
      const modulateWind = () => {
        if (!ctxRef.current) return
        const freq = 250 + Math.sin(Date.now() * 0.0003) * 150
        windFilter.frequency.setTargetAtTime(freq, ctx.currentTime, 0.5)
        requestAnimationFrame(modulateWind)
      }
      modulateWind()

      // ─── Gentle chime melody (pentatonic) ───
      const NOTES = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25] // C major pentatonic + octave
      
      const playChime = () => {
        if (!ctxRef.current || ctx.state === 'closed') return

        const freq = NOTES[Math.floor(Math.random() * NOTES.length)]
        const osc = ctx.createOscillator()
        osc.type = 'sine'
        osc.frequency.value = freq

        const gain = ctx.createGain()
        gain.gain.setValueAtTime(0, ctx.currentTime)
        gain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 0.3)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 3)

        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(ctx.currentTime)
        osc.stop(ctx.currentTime + 3)

        // Schedule next chime randomly between 2-6 seconds
        const nextDelay = 2000 + Math.random() * 4000
        setTimeout(playChime, nextDelay)
      }

      // Start first chime after a short delay
      setTimeout(playChime, 1500)
    }

    // Listen for ANY user interaction to unlock audio
    const events = ['click', 'touchstart', 'pointerdown']
    events.forEach(e => document.addEventListener(e, startAudio, { once: false }))

    return () => {
      events.forEach(e => document.removeEventListener(e, startAudio))
      if (ctxRef.current && ctxRef.current.state !== 'closed') {
        ctxRef.current.close()
      }
    }
  }, [])

  // This component is invisible — audio only
  return null
}
