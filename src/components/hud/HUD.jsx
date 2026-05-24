import { Crosshair } from './Crosshair'
import { HealthBar } from './HealthBar'
import { Hotbar } from './Hotbar'
import { WaveInfo } from './WaveInfo'
import { Minimap } from './Minimap'
import { KillFeed } from './KillFeed'
import { DamageOverlay } from './DamageOverlay'
import { useGameStore } from '../../store/useGameStore'

function ChestHint() {
  const near = useGameStore((s) => s.nearChest)
  if (!near) return null
  return (
    <div style={{
      position: 'fixed', bottom: '38%', left: '50%', transform: 'translateX(-50%)',
      fontFamily: "'Courier New', monospace", pointerEvents: 'none', zIndex: 30,
      animation: 'fadeIn .2s ease',
    }}>
      <div style={{
        padding: '8px 20px', border: '1px solid #ffcc00',
        background: 'rgba(0,0,0,.75)',
        color: '#ffcc00', fontSize: 14, letterSpacing: '0.25em',
        boxShadow: '0 0 16px rgba(255,200,0,.35)',
      }}>
        <span style={{ opacity: 0.6, marginRight: 10 }}>[ E ]</span>
        OPEN CHEST — AMMO + MEDKIT
      </div>
    </div>
  )
}

export function HUD({ playerRef }) {
  return (
    <>
      <DamageOverlay />
      <Crosshair />
      <HealthBar />
      <Hotbar />
      <WaveInfo />
      <ChestHint />
      <KillFeed />
      <Minimap playerRef={playerRef} />
    </>
  )
}
