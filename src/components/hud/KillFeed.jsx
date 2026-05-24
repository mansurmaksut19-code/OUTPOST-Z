import { useGameStore } from '../../store/useGameStore'
import { playStreak } from '../../game/soundSystem'
import { useRef, useEffect } from 'react'

const STREAK_LABELS = {
  2: 'DOUBLE KILL',
  3: 'TRIPLE KILL',
  4: 'QUAD KILL',
  5: 'KILLING SPREE',
  7: 'RAMPAGE',
  10: 'UNSTOPPABLE',
}

export function KillFeed() {
  const score     = useGameStore((s) => s.score)
  const kills     = useGameStore((s) => s.kills)
  const streak    = useGameStore((s) => s.killStreak)
  const highScore = useGameStore((s) => s.highScore)
  const prevStreak = useRef(0)

  // Play streak sound when streak milestone hit
  useEffect(() => {
    if (streak >= 2 && streak !== prevStreak.current && STREAK_LABELS[streak]) {
      playStreak()
    }
    prevStreak.current = streak
  }, [streak])

  const streakLabel = STREAK_LABELS[streak] || (streak >= 11 ? 'GODLIKE' : null)

  return (
    <div style={{
      position: 'fixed', top: 16, right: 16, zIndex: 20,
      fontFamily: "'Courier New', monospace",
      pointerEvents: 'none', textAlign: 'right',
      userSelect: 'none',
    }}>
      {/* Score */}
      <div style={{ color: '#00ffe0', fontSize: 22, fontWeight: 900,
        textShadow: '0 0 12px rgba(0,255,200,.5)', letterSpacing: '0.1em' }}>
        {score.toLocaleString()}
      </div>
      <div style={{ color: 'rgba(0,255,200,.4)', fontSize: 9, letterSpacing: '0.3em' }}>
        SCORE
      </div>

      {/* Kills */}
      <div style={{ color: '#ff4444', fontSize: 13, marginTop: 6,
        textShadow: '0 0 8px rgba(255,50,50,.5)', letterSpacing: '0.15em' }}>
        ✕ {kills} KILLS
      </div>

      {/* High score */}
      <div style={{ color: 'rgba(255,200,0,.4)', fontSize: 9,
        letterSpacing: '0.2em', marginTop: 2 }}>
        BEST: {highScore.toLocaleString()}
      </div>

      {/* Streak banner */}
      {streakLabel && (
        <div style={{
          marginTop: 10, padding: '5px 12px',
          border: '1px solid #ff6600',
          background: 'rgba(255,80,0,.12)',
          color: '#ff6600', fontSize: 11,
          letterSpacing: '0.25em', fontWeight: 700,
          boxShadow: '0 0 16px rgba(255,80,0,.3)',
          animation: 'fadeIn .15s ease',
        }}>
          {streakLabel}
        </div>
      )}
    </div>
  )
}
