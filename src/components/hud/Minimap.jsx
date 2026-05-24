import { useRef, useEffect } from 'react'
import { enemyRegistry } from '../../game/enemyRegistry'

const SIZE   = 140   // px
const RANGE  = 50    // world units shown
const SCALE  = SIZE / (RANGE * 2)

export function Minimap({ playerRef }) {
  const canvasRef = useRef()

  useEffect(() => {
    let rafId
    const loop = () => { draw(); rafId = requestAnimationFrame(loop) }
    rafId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafId)
  }, [])

  function draw() {
    const canvas = canvasRef.current
    if (!canvas || !playerRef?.current) return
    const ctx = canvas.getContext('2d')
    const cx = SIZE / 2, cy = SIZE / 2

    // Clear
    ctx.clearRect(0, 0, SIZE, SIZE)

    // Background
    ctx.fillStyle = 'rgba(0,10,15,0.82)'
    ctx.beginPath(); ctx.arc(cx, cy, SIZE / 2, 0, Math.PI * 2); ctx.fill()

    // Grid rings
    ctx.strokeStyle = 'rgba(0,255,200,0.08)'
    ctx.lineWidth = 1
    ;[0.33, 0.66, 1].forEach(r => {
      ctx.beginPath(); ctx.arc(cx, cy, (SIZE / 2) * r, 0, Math.PI * 2); ctx.stroke()
    })

    // Cross lines
    ctx.strokeStyle = 'rgba(0,255,200,0.06)'
    ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, SIZE); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(SIZE, cy); ctx.stroke()

    const pp = playerRef.current.translation()

    // Enemies
    for (const [, entry] of enemyRegistry) {
      const ep = entry.getPos()
      const dx = ep.x - pp.x
      const dz = ep.z - pp.z
      const mx = cx + dx * SCALE
      const mz = cy + dz * SCALE
      if (mx < 4 || mx > SIZE - 4 || mz < 4 || mz > SIZE - 4) {
        // Off-edge arrow indicator
        const angle = Math.atan2(dz, dx)
        const ex = cx + Math.cos(angle) * (SIZE / 2 - 6)
        const ez = cy + Math.sin(angle) * (SIZE / 2 - 6)
        ctx.fillStyle = '#ff2200'
        ctx.beginPath(); ctx.arc(ex, ez, 3, 0, Math.PI * 2); ctx.fill()
      } else {
        ctx.fillStyle = '#ff2200'
        ctx.shadowColor = '#ff2200'; ctx.shadowBlur = 4
        ctx.beginPath(); ctx.arc(mx, mz, 3.5, 0, Math.PI * 2); ctx.fill()
        ctx.shadowBlur = 0
      }
    }

    // Player dot
    ctx.fillStyle = '#00ffe0'
    ctx.shadowColor = '#00ffe0'; ctx.shadowBlur = 6
    ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill()
    ctx.shadowBlur = 0

    // Border ring
    ctx.strokeStyle = 'rgba(0,255,200,0.35)'
    ctx.lineWidth = 1.5
    ctx.beginPath(); ctx.arc(cx, cy, SIZE / 2 - 1, 0, Math.PI * 2); ctx.stroke()
  }

  return (
    <div style={{
      position: 'fixed', bottom: 16, right: 16, zIndex: 20,
      borderRadius: '50%', overflow: 'hidden',
      boxShadow: '0 0 12px rgba(0,255,200,0.25)',
      pointerEvents: 'none',
    }}>
      <canvas ref={canvasRef} width={SIZE} height={SIZE} />
      <div style={{
        position: 'absolute', top: 4, left: '50%', transform: 'translateX(-50%)',
        color: 'rgba(0,255,200,0.5)', fontSize: 8, fontFamily: 'monospace',
        letterSpacing: '0.2em', whiteSpace: 'nowrap',
      }}>RADAR</div>
    </div>
  )
}
