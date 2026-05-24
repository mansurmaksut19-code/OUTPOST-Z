import { useGameStore } from '../store/gameStore';
import { useState, useEffect } from 'react';

export function UI() {
  const { hp, maxHp, ammo, wave, currentWeapon, isDamaged, isGameOver, zombiesAlive, zombiesTotal, restartGame, missionState, objective, eventMessage, countdownTimer } = useGameStore();
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    const onLock = () => setIsLocked(true);
    const onUnlock = () => setIsLocked(false);
    document.addEventListener('pointerlockchange', onLock);
    document.addEventListener('pointerlockchange', onUnlock);
    const onChange = () => setIsLocked(!!document.pointerLockElement);
    document.addEventListener('pointerlockchange', onChange);
    return () => {
      document.removeEventListener('pointerlockchange', onLock);
      document.removeEventListener('pointerlockchange', onUnlock);
      document.removeEventListener('pointerlockchange', onChange);
    };
  }, []);

  useEffect(() => {
    if (isLocked && missionState === 'START_SCREEN') {
      useGameStore.getState().setMissionState('WAVE_DEFENSE', 'Survive the Waves');
    }
  }, [isLocked, missionState]);

  return (
    <>
      {/* Damage overlay */}
      {isDamaged && (
        <div style={{
          position: 'fixed', inset: 0, pointerEvents: 'none',
          background: 'rgba(255,0,0,0.25)',
          animation: 'fadeOut 0.3s forwards',
          zIndex: 10,
        }} />
      )}

      {/* Game Over */}
      {isGameOver && (
        <div style={{
          position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          background: 'rgba(0,0,0,0.85)', zIndex: 100,
          fontFamily: "'Orbitron', 'Courier New', monospace",
          pointerEvents: 'all',
        }}>
          <div style={{
            fontSize: '5rem', fontWeight: 900, color: '#ff0040',
            textShadow: '0 0 30px #ff0040, 0 0 60px #ff0040',
            letterSpacing: '0.2em', marginBottom: '2rem',
            animation: 'pulse 1s infinite',
          }}>GAME OVER</div>
          <div style={{ color: '#888', fontSize: '1.2rem', marginBottom: '3rem', letterSpacing: '0.1em' }}>
            You survived wave {wave}
          </div>
          <button
            onClick={restartGame}
            style={{
              padding: '1rem 3rem', fontSize: '1.3rem',
              background: 'transparent', border: '2px solid #00ffcc',
              color: '#00ffcc', cursor: 'pointer', letterSpacing: '0.15em',
              fontFamily: 'inherit', textTransform: 'uppercase',
              boxShadow: '0 0 20px #00ffcc, inset 0 0 20px rgba(0,255,204,0.1)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => e.target.style.background = 'rgba(0,255,204,0.15)'}
            onMouseLeave={e => e.target.style.background = 'transparent'}
          >
            RESTART
          </button>
        </div>
      )}

      {/* HUD */}
      {!isGameOver && !['START_SCREEN'].includes(missionState) && (
        <>
          {/* Crosshair */}
          <div style={{
            position: 'fixed', top: '50%', left: '50%',
            transform: 'translate(-50%,-50%)',
            width: 20, height: 20, pointerEvents: 'none', zIndex: 5,
          }}>
            <div style={{ position:'absolute', top:'50%', left:0, right:0, height:2, background:'rgba(0,255,204,0.8)', transform:'translateY(-50%)' }} />
            <div style={{ position:'absolute', left:'50%', top:0, bottom:0, width:2, background:'rgba(0,255,204,0.8)', transform:'translateX(-50%)' }} />
          </div>

          {/* Bottom HUD bar */}
          <div style={{
            position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
            display: 'flex', gap: '3rem', alignItems: 'center',
            fontFamily: "'Orbitron', 'Courier New', monospace",
            background: 'rgba(0,0,0,0.6)',
            border: '1px solid rgba(0,255,204,0.3)',
            padding: '0.8rem 2.5rem', borderRadius: 4,
            backdropFilter: 'blur(8px)',
            zIndex: 5,
          }}>
            {/* HP */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <span style={{ color: '#888', fontSize: '0.65rem', letterSpacing: '0.2em' }}>HEALTH</span>
              <div style={{ width: 120, height: 8, background: '#1a0000', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{
                  width: `${(hp / maxHp) * 100}%`, height: '100%',
                  background: hp > 50 ? '#00ff88' : hp > 25 ? '#ffaa00' : '#ff2200',
                  boxShadow: `0 0 8px ${hp > 50 ? '#00ff88' : hp > 25 ? '#ffaa00' : '#ff2200'}`,
                  transition: 'width 0.15s',
                }} />
              </div>
              <span style={{ color: hp > 50 ? '#00ff88' : hp > 25 ? '#ffaa00' : '#ff2200', fontSize: '0.9rem', fontWeight: 700 }}>
                {hp} / {maxHp}
              </span>
            </div>

            {/* Wave */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <span style={{ color: '#888', fontSize: '0.65rem', letterSpacing: '0.2em' }}>WAVE</span>
              <span style={{ color: '#ff0040', fontSize: '2rem', fontWeight: 900, lineHeight: 1,
                textShadow: '0 0 12px #ff0040' }}>{wave}</span>
              <span style={{ color: '#666', fontSize: '0.65rem' }}>
                {zombiesAlive} / {zombiesTotal} enemies
              </span>
            </div>

            {/* Ammo & Weapon */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <span style={{ color: '#888', fontSize: '0.65rem', letterSpacing: '0.2em' }}>{currentWeapon?.name || 'WEAPON'}</span>
              <span style={{
                color: '#00aaff',
                fontSize: '1.6rem', fontWeight: 900,
                textShadow: `0 0 10px #00aaff`,
              }}>
                {ammo}<span style={{ fontSize: '0.9rem', color: '#444' }}> / ∞</span>
              </span>
            </div>
          </div>

          {/* Wave notification top */}
          <div style={{
            position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
            color: '#ff0040', fontFamily: "'Orbitron', 'Courier New', monospace",
            fontSize: '0.8rem', letterSpacing: '0.3em', textTransform: 'uppercase',
            textShadow: '0 0 10px #ff0040', zIndex: 5,
            pointerEvents: 'none',
          }}>
            ◈ OUTPOST Z — WAVE {wave} ◈
          </div>

          {/* Objective top right */}
          {objective && (
            <div style={{
              position: 'fixed', top: 20, right: 30,
              color: '#00ffcc', fontFamily: "'Orbitron', 'Courier New', monospace",
              fontSize: '0.9rem', letterSpacing: '0.1em', textAlign: 'right',
              textShadow: '0 0 10px rgba(0,255,204,0.5)', zIndex: 5,
            }}>
              OBJECTIVE<br/>
              <span style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700 }}>{objective}</span>
            </div>
          )}

          {/* General Event Message (midgame events + wave clear + countdown) */}
          {eventMessage && missionState !== 'BASE_ENTRY_COUNTDOWN' && (
            <div style={{
              position: 'fixed', top: '22%', left: '50%', transform: 'translate(-50%, 0)',
              color: eventMessage.includes('ВОЛНА') ? '#00ffcc' : '#ff2200',
              fontFamily: "'Orbitron', 'Courier New', monospace",
              textAlign: 'center', zIndex: 10, pointerEvents: 'none',
              textShadow: eventMessage.includes('ВОЛНА') ? '0 0 20px #00ffcc' : '0 0 20px #ff2200',
              animation: 'pulse 1.5s infinite',
              fontSize: '1.3rem', letterSpacing: '0.15em',
              maxWidth: '80vw',
            }}>
              {eventMessage}
            </div>
          )}

          {/* Base Entry Overlay */}
          {missionState === 'BASE_ENTRY_COUNTDOWN' && (
            <div style={{
              position: 'fixed', top: '20%', left: '50%', transform: 'translate(-50%, 0)',
              color: '#ff2200', fontFamily: "'Orbitron', 'Courier New', monospace",
              textAlign: 'center', zIndex: 10,
              textShadow: '0 0 20px #ff2200',
              animation: 'pulse 1s infinite'
            }}>
              <div style={{ fontSize: '1.5rem', letterSpacing: '0.1em' }}>
                {eventMessage || 'КАРАНТИННЫЙ ПРОТОКОЛ АКТИВИРОВАН'}
              </div>
              {countdownTimer > 0 && countdownTimer <= 15 && (
                <div style={{ fontSize: '4rem', fontWeight: 900, marginTop: '1rem' }}>
                  {countdownTimer}
                </div>
              )}
            </div>
          )}

          {/* Boss Warning */}
          {missionState === 'BOSS_FIGHT' && !eventMessage && (
            <div style={{
              position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
              color: '#ff2200', fontFamily: "'Orbitron', 'Courier New', monospace",
              fontSize: '0.85rem', letterSpacing: '0.25em',
              textShadow: '0 0 15px #ff2200', zIndex: 5, pointerEvents: 'none',
              animation: 'pulse 1s infinite',
            }}>
              ⚠ НУЛЕВОЙ ПАЦИЕНТ ⚠
            </div>
          )}

          {/* Extraction banner */}
          {missionState === 'EXTRACTION' && (
            <div style={{
              position: 'fixed', top: '30%', left: '50%', transform: 'translateX(-50%)',
              color: '#00ff44', fontFamily: "'Orbitron', 'Courier New', monospace",
              textAlign: 'center', zIndex: 10, pointerEvents: 'none',
            }}>
              <div style={{ fontSize: '2rem', fontWeight: 900, letterSpacing: '0.2em', textShadow: '0 0 30px #00ff44' }}>
                ЭКСТРАКЦИЯ ДОСТУПНА
              </div>
              <div style={{ fontSize: '1rem', color: '#88ffaa', marginTop: '0.5rem', letterSpacing: '0.1em' }}>
                Направляйтесь к вертолётной площадке
              </div>
            </div>
          )}

          {/* Click to play prompt — hide when mouse locked */}
          {!isLocked && missionState !== 'START_SCREEN' && (
            <div style={{
              position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, calc(-50% + 60px))',
              color: '#00ffcc', fontFamily: "'Orbitron', 'Courier New', monospace",
              fontSize: '0.85rem', letterSpacing: '0.2em', textAlign: 'center',
              textShadow: '0 0 10px #00ffcc', zIndex: 5, pointerEvents: 'none',
              opacity: 0.8,
            }}>
              ▶ CLICK TO CAPTURE MOUSE
            </div>
          )}
        </>
      )}

      {/* START SCREEN */}
      {missionState === 'START_SCREEN' && !isLocked && (
        <div style={{
          position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          background: 'rgba(0,0,0,0.9)', zIndex: 200, fontFamily: "'Orbitron', 'Courier New', monospace",
          pointerEvents: 'none', // Let clicks pass to canvas to capture pointer!
        }}>
          <div style={{ fontSize: '5rem', fontWeight: 900, color: '#fff', textShadow: '0 0 20px #fff', letterSpacing: '0.2em' }}>OUTPOST Z</div>
          <div style={{
            marginTop: '4rem', padding: '1rem 3rem', fontSize: '1.2rem',
            border: '2px solid #00ffcc', color: '#00ffcc', letterSpacing: '0.2em',
            boxShadow: '0 0 20px rgba(0, 255, 204, 0.2), inset 0 0 10px rgba(0,255,204,0.1)',
            animation: 'pulse 1.5s infinite',
          }}>
            CLICK ANYWHERE TO START
          </div>
        </div>
      )}

      {/* MISSION COMPLETE screen */}
      {missionState === 'ENDING' && (
        <div style={{
          position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          background: 'linear-gradient(to bottom, rgba(0,10,0,0.97), rgba(0,0,0,0.99))',
          zIndex: 200, fontFamily: "'Orbitron', 'Courier New', monospace",
          pointerEvents: 'all',
        }}>
          <div style={{
            fontSize: '3.5rem', fontWeight: 900, color: '#00ff44', letterSpacing: '0.3em',
            textShadow: '0 0 20px #00ff44, 0 0 60px #00ff44',
            animation: 'fadeIn 1s ease-in', marginBottom: '1.5rem',
          }}>
            MISSION COMPLETE
          </div>
          <div style={{ color: '#88ffaa', fontSize: '1.1rem', letterSpacing: '0.2em', marginBottom: '0.5rem' }}>
            THREAT NEUTRALIZED
          </div>
          <div style={{ color: '#88ffaa', fontSize: '1.1rem', letterSpacing: '0.2em', marginBottom: '0.5rem' }}>
            QUARANTINE LIFTED
          </div>
          <div style={{ color: '#00ffcc', fontSize: '1.1rem', letterSpacing: '0.2em', marginBottom: '3rem' }}>
            HUMANITY SECURED
          </div>
          <div style={{ color: '#888', fontSize: '0.8rem', letterSpacing: '0.5em', marginBottom: '3rem' }}>
            ARCTIC FACILITY "AVANGARD" — OPERATION CLEAN SECTOR
          </div>
          <button
            onClick={restartGame}
            style={{
              padding: '1rem 3rem', fontSize: '1.1rem',
              background: 'transparent', border: '2px solid #00ff44',
              color: '#00ff44', cursor: 'pointer', letterSpacing: '0.15em',
              fontFamily: 'inherit', textTransform: 'uppercase',
              boxShadow: '0 0 20px #00ff44, inset 0 0 20px rgba(0,255,68,0.1)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => e.target.style.background = 'rgba(0,255,68,0.15)'}
            onMouseLeave={e => e.target.style.background = 'transparent'}
          >
            PLAY AGAIN
          </button>
        </div>
      )}

      <style>{`
        @keyframes fadeOut { from { opacity: 1 } to { opacity: 0 } }
        @keyframes fadeIn { 0% { opacity: 0 } 100% { opacity: 1 } }
        @keyframes pulse { 0% { opacity: 0.5; transform: scale(0.95) } 50% { opacity: 1; transform: scale(1.05) } 100% { opacity: 0.5; transform: scale(0.95) } }
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&display=swap');
      `}</style>
    </>
  );
}
