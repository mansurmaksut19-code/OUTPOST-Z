import { useRef, useEffect } from 'react'
import { useGameStore } from '../../store/useGameStore'
import { playerStamina } from '../game/Player'

const s = {
  wrap: {
    position: 'fixed', bottom: 90, left: 16, zIndex: 20,
    width: 220, pointerEvents: 'none', userSelect: 'none',
    fontFamily: "'Courier New', monospace",
  },
  label: {
    fontSize: 11, letterSpacing: 3, textTransform: 'uppercase',
    marginBottom: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  },
  track: {
    height: 10, background: 'rgba(0,0,0,0.7)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: 6, overflow: 'hidden', marginBottom: 12,
  },
  fill: (pct, color) => ({
    height: '100%', width: `${pct}%`,
    background: color, borderRadius: 6,
    boxShadow: `0 0 8px ${color}`,
    transition: 'width 0.2s',
  }),
  num: { fontSize: 14, fontWeight: 'bold' },
}

export function HealthBar() {
  const hp   = useGameStore((st) => st.playerHP)
  const ammo = useGameStore((st) => st.ammo)
  const hpColor   = hp > 60 ? '#22c55e' : hp > 30 ? '#f59e0b' : '#ef4444'
  const ammoColor = ammo > 20 ? '#38bdf8' : ammo > 5 ? '#f59e0b' : '#ef4444'

  // Stamina — direct DOM update via rAF (useFrame not allowed outside Canvas)
  const staminaFillRef  = useRef()
  const staminaLabelRef = useRef()
  useEffect(() => {
    let rafId
    const tick = () => {
      if (staminaFillRef.current) {
        const pct = playerStamina.value
        const ex  = playerStamina.exhausted
        const col = ex ? '#ff4400' : pct > 50 ? '#f59e0b' : '#ffcc00'
        staminaFillRef.current.style.width      = pct + '%'
        staminaFillRef.current.style.background = col
        staminaFillRef.current.style.boxShadow  = `0 0 8px ${col}`
        if (staminaLabelRef.current)
          staminaLabelRef.current.textContent = ex ? 'EXHAUSTED' : `${Math.round(pct)}%`
      }
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [])

  return (
    <div style={s.wrap}>
      {/* HP row */}
      <div style={{ ...s.label, color: hpColor }}>
        <span>❤ HP</span>
        <span style={s.num}>{hp} / 100</span>
      </div>
      <div style={s.track}>
        <div style={s.fill(hp, hpColor)} />
      </div>

      {/* Ammo row */}
      <div style={{ ...s.label, color: ammoColor }}>
        <span>🔫 AMMO</span>
        <span style={{ ...s.num, color: '#fff', textShadow: `0 0 8px ${ammoColor}` }}>
          {ammo}
        </span>
      </div>
      <div style={s.track}>
        <div style={s.fill(Math.min(100, (ammo / 90) * 100), ammoColor)} />
      </div>

      {/* Stamina row — DOM-updated */}
      <div style={{ ...s.label, color: '#f59e0b' }}>
        <span>⚡ STAMINA</span>
        <span ref={staminaLabelRef} style={s.num}>100%</span>
      </div>
      <div style={s.track}>
        <div ref={staminaFillRef} style={s.fill(100, '#f59e0b')} />
      </div>
    </div>
  )
}
