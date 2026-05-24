import { useRef, useEffect } from 'react'
import { effects } from '../../game/gameEffects'

export function DamageOverlay() {
  const divRef    = useRef()
  const reloadRef = useRef()
  const reloadBarRef = useRef()

  useEffect(() => {
    let rafId
    const tick = () => { update(); rafId = requestAnimationFrame(tick) }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [])

  function update() {
    // Hit flash — red vignette
    if (divRef.current) {
      if (effects.hitFlash > 0.01) {
        effects.hitFlash *= 0.88
        divRef.current.style.opacity = effects.hitFlash
        divRef.current.style.display = 'block'
      } else {
        effects.hitFlash = 0
        divRef.current.style.display = 'none'
      }
    }

    // Reload bar
    if (reloadRef.current && reloadBarRef.current) {
      if (effects.reloading) {
        const remaining = Math.max(0, effects.reloadEnd - Date.now())
        const pct = Math.max(0, 1 - remaining / 2000)
        reloadRef.current.style.display = 'block'
        reloadBarRef.current.style.width = (pct * 100) + '%'
      } else {
        reloadRef.current.style.display = 'none'
      }
    }
  }

  return (
    <>
      {/* Red damage vignette */}
      <div ref={divRef} style={{
        display: 'none',
        position: 'fixed', inset: 0, zIndex: 25,
        background: 'radial-gradient(ellipse at center, transparent 30%, rgba(200,0,0,0.6) 100%)',
        pointerEvents: 'none',
      }} />

      {/* Reload progress bar */}
      <div ref={reloadRef} style={{
        display: 'none',
        position: 'fixed', bottom: '20%', left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 25, pointerEvents: 'none',
        fontFamily: "'Courier New', monospace",
        textAlign: 'center',
      }}>
        <div style={{ color: '#ffcc44', fontSize: 11, letterSpacing: '0.3em', marginBottom: 4 }}>
          RELOADING
        </div>
        <div style={{
          width: 120, height: 4,
          background: 'rgba(255,200,0,.15)',
          border: '1px solid rgba(255,200,0,.3)',
        }}>
          <div ref={reloadBarRef} style={{
            height: '100%', width: '0%',
            background: '#ffcc44',
            boxShadow: '0 0 6px #ffcc44',
            transition: 'width 0.05s linear',
          }} />
        </div>
      </div>
    </>
  )
}
