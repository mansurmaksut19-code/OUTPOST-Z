import { useGameStore } from '../store/gameStore'

export default function HUD() {
  const playerHP = useGameStore((s) => s.playerHP)
  const playerMaxHP = useGameStore((s) => s.playerMaxHP)
  const playerAmmo = useGameStore((s) => s.playerAmmo)
  const playerMaxAmmo = useGameStore((s) => s.playerMaxAmmo)
  const isDamaged = useGameStore((s) => s.isDamaged)
  const isGameOver = useGameStore((s) => s.isGameOver)
  const wave = useGameStore((s) => s.wave)
  const restartGame = useGameStore((s) => s.restartGame)
  const allies = useGameStore((s) => s.allies)
  const boss = useGameStore((s) => s.boss)

  const hpPercent = playerHP / playerMaxHP
  const ammoPercent = playerAmmo / playerMaxAmmo

  return (
    <>
      {/* Damage flash overlay */}
      {isDamaged && (
        <div style={{
          position: 'fixed', inset: 0, pointerEvents: 'none',
          background: 'rgba(255,0,0,0.25)', zIndex: 50,
          animation: 'fadeOut 0.4s ease-out forwards',
        }} />
      )}

      {/* Crosshair */}
      {!isGameOver && (
        <div style={{
          position: 'fixed', top: '50%', left: '50%',
          transform: 'translate(-50%,-50%)',
          width: 20, height: 20,
          pointerEvents: 'none', zIndex: 100,
        }}>
          <div style={{
            position: 'absolute', top: '50%', left: 0, right: 0,
            height: 2, background: 'rgba(0,255,255,0.8)',
            transform: 'translateY(-50%)',
          }} />
          <div style={{
            position: 'absolute', left: '50%', top: 0, bottom: 0,
            width: 2, background: 'rgba(0,255,255,0.8)',
            transform: 'translateX(-50%)',
          }} />
          <div style={{
            position: 'absolute', top: '50%', left: '50%',
            transform: 'translate(-50%,-50%)',
            width: 3, height: 3, borderRadius: '50%',
            background: '#00ffff', boxShadow: '0 0 6px #00ffff',
          }} />
        </div>
      )}

      {/* Bottom HUD */}
      {!isGameOver && (
        <div style={{
          position: 'fixed', bottom: 24, left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex', gap: 32, alignItems: 'flex-end',
          pointerEvents: 'none', zIndex: 100,
        }}>
          {/* HP */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <span style={{ color: '#00ffff', fontSize: 11, fontFamily: 'monospace', letterSpacing: 2 }}>HP</span>
            <div style={{
              width: 160, height: 10,
              background: 'rgba(0,0,0,0.6)', border: '1px solid #00ffff',
            }}>
              <div style={{
                height: '100%', width: `${hpPercent * 100}%`,
                background: hpPercent > 0.5 ? '#00ff88' : hpPercent > 0.25 ? '#ffaa00' : '#ff2200',
                boxShadow: `0 0 8px ${hpPercent > 0.5 ? '#00ff88' : '#ff2200'}`,
                transition: 'width 0.2s, background 0.3s',
              }} />
            </div>
            <span style={{ color: '#00ffff', fontSize: 12, fontFamily: 'monospace' }}>
              {playerHP} / {playerMaxHP}
            </span>
          </div>

          {/* Ammo */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <span style={{ color: '#00ffff', fontSize: 11, fontFamily: 'monospace', letterSpacing: 2 }}>AMMO</span>
            <div style={{
              width: 120, height: 10,
              background: 'rgba(0,0,0,0.6)', border: '1px solid #00ffff',
            }}>
              <div style={{
                height: '100%', width: `${ammoPercent * 100}%`,
                background: '#00aaff',
                boxShadow: '0 0 8px #00aaff',
                transition: 'width 0.1s',
              }} />
            </div>
            <span style={{ color: '#00ffff', fontSize: 12, fontFamily: 'monospace' }}>
              {playerAmmo} / {playerMaxAmmo}
            </span>
          </div>
        </div>
      )}

      {/* Wave indicator */}
      {!isGameOver && (
        <div style={{
          position: 'fixed', top: 20, right: 24,
          color: '#00ffff', fontFamily: 'monospace',
          fontSize: 14, letterSpacing: 3,
          textShadow: '0 0 10px #00ffff',
          pointerEvents: 'none', zIndex: 100,
        }}>
          WAVE {wave}
        </div>
      )}

      {/* Ally status */}
      {!isGameOver && (
        <div style={{
          position: 'fixed', top: 20, left: 24,
          display: 'flex', flexDirection: 'column', gap: 8,
          pointerEvents: 'none', zIndex: 100,
        }}>
          {allies.map((a, i) => (
            <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{
                color: a.alive ? '#4488ff' : '#444',
                fontFamily: 'monospace', fontSize: 11, letterSpacing: 1,
              }}>
                BOT-{i + 1}
              </span>
              <div style={{
                width: 80, height: 6,
                background: 'rgba(0,0,0,0.6)', border: '1px solid #4488ff44',
              }}>
                <div style={{
                  height: '100%',
                  width: a.alive ? `${(a.hp / a.maxHp) * 100}%` : '0%',
                  background: '#4488ff',
                  boxShadow: '0 0 6px #4488ff',
                }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Boss HP bar */}
      {boss?.alive && !isGameOver && (
        <div style={{
          position: 'fixed', top: 20, left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
          pointerEvents: 'none', zIndex: 100,
        }}>
          <span style={{
            color: '#ff2200', fontFamily: 'monospace', fontSize: 12,
            letterSpacing: 4, textShadow: '0 0 12px #ff0000',
          }}>
            ⚠ BOSS ⚠
          </span>
          <div style={{
            width: 280, height: 14,
            background: 'rgba(0,0,0,0.8)', border: '1px solid #ff2200',
          }}>
            <div style={{
              height: '100%',
              width: `${(boss.hp / boss.maxHp) * 100}%`,
              background: 'linear-gradient(90deg, #ff0000, #ff6600)',
              boxShadow: '0 0 12px #ff2200',
              transition: 'width 0.15s',
            }} />
          </div>
          <span style={{ color: '#ff4400', fontFamily: 'monospace', fontSize: 12 }}>
            {boss.hp} / {boss.maxHp}
          </span>
        </div>
      )}

      {/* Click to start */}
      {!isGameOver && (
        <div style={{
          position: 'fixed', bottom: 100, left: '50%',
          transform: 'translateX(-50%)',
          color: 'rgba(0,255,255,0.5)', fontFamily: 'monospace',
          fontSize: 11, letterSpacing: 3,
          pointerEvents: 'none', zIndex: 100,
        }}>
          CLICK TO AIM · WASD TO MOVE · LMB TO SHOOT
        </div>
      )}

      {/* Game Over screen */}
      {isGameOver && (
        <div style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.85)',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          zIndex: 200,
        }}>
          <div style={{
            color: '#ff2200', fontFamily: 'monospace',
            fontSize: 56, fontWeight: 'bold',
            letterSpacing: 10,
            textShadow: '0 0 30px #ff0000, 0 0 60px #ff0000',
            marginBottom: 16,
          }}>
            GAME OVER
          </div>
          <div style={{
            color: '#ff6600', fontFamily: 'monospace',
            fontSize: 18, letterSpacing: 4, marginBottom: 48,
            textShadow: '0 0 10px #ff4400',
          }}>
            OUTPOST FALLEN
          </div>
          <button
            onClick={restartGame}
            style={{
              background: 'transparent',
              border: '2px solid #00ffff',
              color: '#00ffff',
              fontFamily: 'monospace',
              fontSize: 16,
              letterSpacing: 6,
              padding: '14px 48px',
              cursor: 'pointer',
              textShadow: '0 0 10px #00ffff',
              boxShadow: '0 0 20px #00ffff44',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#00ffff22'
              e.target.style.boxShadow = '0 0 30px #00ffff88'
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'transparent'
              e.target.style.boxShadow = '0 0 20px #00ffff44'
            }}
          >
            RESTART
          </button>
        </div>
      )}

      <style>{`
        @keyframes fadeOut {
          from { opacity: 1; }
          to { opacity: 0; }
        }
      `}</style>
    </>
  )
}
