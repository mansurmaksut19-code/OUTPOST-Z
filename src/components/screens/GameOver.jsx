import { useState, useEffect } from 'react'
import { useGameStore } from '../../store/useGameStore'

export function GameOver() {
  const startGame = useGameStore((s) => s.startGame)
  const wave      = useGameStore((s) => s.wave)
  const score     = useGameStore((s) => s.score)
  const kills     = useGameStore((s) => s.kills)
  const highScore = useGameStore((s) => s.highScore)
  const [glitch, setGlitch] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setGlitch(true)
      setTimeout(() => setGlitch(false), 80)
    }, 2200)
    return () => clearInterval(interval)
  }, [])

  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center z-30 select-none"
      style={{ background: 'rgba(0,0,0,0.88)', pointerEvents: 'auto' }}
    >
      {/* Scanlines */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 4px)',
          zIndex: 1,
        }}
      />

      <div className="relative z-10 text-center">
        <h1
          className="text-7xl font-black uppercase tracking-[0.2em] font-mono"
          style={{
            color: '#ff2200',
            textShadow: '0 0 30px #ff0000, 0 0 60px #ff0000',
            transform: glitch ? `translate(${(Math.random() - 0.5) * 6}px, ${(Math.random() - 0.5) * 3}px)` : 'none',
            transition: 'transform 0.05s',
          }}
        >
          GAME OVER
        </h1>

        <p
          className="mt-3 font-mono text-lg tracking-[0.4em] uppercase"
          style={{ color: '#ff6600', textShadow: '0 0 10px #ff4400' }}
        >
          Outpost Fallen
        </p>

        <div className="mt-6 font-mono text-sm text-cyan-400/60 tracking-widest">
          SURVIVED TO WAVE {wave}
        </div>

        <div className="mt-4 flex gap-8 justify-center font-mono">
          <div className="text-center">
            <div style={{ color: '#00ffe0', fontSize: 24, fontWeight: 900,
              textShadow: '0 0 12px rgba(0,255,200,.5)' }}>
              {score.toLocaleString()}
            </div>
            <div style={{ color: 'rgba(0,255,200,.4)', fontSize: 9, letterSpacing: '0.3em' }}>SCORE</div>
          </div>
          <div className="text-center">
            <div style={{ color: '#ff4444', fontSize: 24, fontWeight: 900,
              textShadow: '0 0 12px rgba(255,50,50,.5)' }}>
              {kills}
            </div>
            <div style={{ color: 'rgba(255,80,80,.4)', fontSize: 9, letterSpacing: '0.3em' }}>KILLS</div>
          </div>
          <div className="text-center">
            <div style={{ color: '#ffcc00', fontSize: 24, fontWeight: 900,
              textShadow: '0 0 12px rgba(255,200,0,.5)' }}>
              {highScore.toLocaleString()}
            </div>
            <div style={{ color: 'rgba(255,200,0,.4)', fontSize: 9, letterSpacing: '0.3em' }}>BEST</div>
          </div>
        </div>

        <div className="mt-10 flex gap-4 justify-center">
          <button
            onClick={() => startGame('solo')}
            className="px-10 py-4 border border-red-500 text-red-400 font-mono font-bold
                       uppercase tracking-widest text-sm rounded-lg
                       hover:bg-red-500/10 transition-all
                       hover:shadow-[0_0_25px_rgba(255,50,0,0.4)]"
          >
            ↺ Retry Solo
          </button>
          <button
            onClick={() => startGame('squad')}
            className="px-10 py-4 border border-blue-500 text-blue-400 font-mono font-bold
                       uppercase tracking-widest text-sm rounded-lg
                       hover:bg-blue-500/10 transition-all
                       hover:shadow-[0_0_25px_rgba(0,100,255,0.4)]"
          >
            ◈ Retry Squad
          </button>
        </div>
      </div>
    </div>
  )
}
