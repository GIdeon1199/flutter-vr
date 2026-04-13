import { Canvas } from '@react-three/fiber'
import { XR, VRButton } from '@react-three/xr'
import { Suspense } from 'react'
import FlutterWorld from './components/FlutterWorld'

export default function App() {
  return (
    <>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: translateX(-50%) scale(1); }
          50% { opacity: 0.8; transform: translateX(-50%) scale(1.05); }
        }
        html, body, #root {
          margin: 0;
          padding: 0;
          width: 100%;
          height: 100%;
          overflow: hidden;
          background: #1a1a3e;
        }
      `}</style>

      {/* Title overlay — no pointer events so it never blocks */}
      <div style={{
        position: 'absolute', zIndex: 10, width: '100%',
        textAlign: 'center', paddingTop: '8vh',
        pointerEvents: 'none',
        fontFamily: 'Georgia, serif', color: 'white',
        textShadow: '0 4px 30px rgba(0,0,0,0.6)',
      }}>
        <div style={{ fontSize: '3rem', fontWeight: 'bold' }}>Flutter</div>
        <div style={{ fontSize: '1rem', opacity: 0.7, fontStyle: 'italic' }}>a poetry experience</div>
      </div>

      {/* Big obvious VR button at the bottom */}
      <VRButton style={{
        position: 'absolute',
        bottom: '12vh',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 1000,
        padding: '18px 48px',
        fontSize: '1.3rem',
        fontFamily: 'Georgia, serif',
        fontWeight: 'bold',
        color: '#1a1a3e',
        background: 'rgba(255, 255, 255, 0.95)',
        border: '2px solid rgba(255, 224, 160, 0.6)',
        borderRadius: '40px',
        cursor: 'pointer',
        boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
        animation: 'pulse 2.5s ease-in-out infinite',
      }} />

      <Canvas camera={{ position: [0, 1.6, 3] }}>
        <XR>
          <Suspense fallback={null}>
            <FlutterWorld inVR={false} />
          </Suspense>
        </XR>
      </Canvas>
    </>
  )
}
