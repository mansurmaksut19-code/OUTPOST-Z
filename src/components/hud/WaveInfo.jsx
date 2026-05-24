import { useGameStore } from '../../store/useGameStore'

export function WaveInfo() {
  const wave = useGameStore((s) => s.wave)
  const waveStatus = useGameStore((s) => s.waveStatus)
  const lootTimer = useGameStore((s) => s.lootTimer)
  const enemiesRemaining = useGameStore((s) => s.enemiesRemaining)

  const isBossWave = wave % 10 === 0

  return (
    <div className="fixed top-5 right-5 z-20 text-right select-none pointer-events-none">
      <div
        className="font-mono text-sm tracking-widest uppercase mb-1"
        style={{ color: isBossWave ? '#ff2200' : '#00ffff', textShadow: isBossWave ? '0 0 14px #ff0000' : '0 0 10px #00ffff' }}
      >
        {isBossWave ? '⚠ BOSS WAVE' : `WAVE ${wave}`}
      </div>

      {waveStatus === 'loot_phase' ? (
        <div className="font-mono text-xs text-yellow-400/80 tracking-widest">
          LOOT PHASE — {lootTimer}s
          <div className="mt-1 w-32 h-1.5 bg-black/50 border border-yellow-400/20 rounded-full overflow-hidden ml-auto">
            <div
              className="h-full rounded-full transition-all duration-1000"
              style={{ width: `${(lootTimer / 15) * 100}%`, backgroundColor: '#facc15', boxShadow: '0 0 6px #facc15' }}
            />
          </div>
        </div>
      ) : (
        <div className="font-mono text-xs text-red-400/80 tracking-widest">
          ENEMIES: {enemiesRemaining}
        </div>
      )}
    </div>
  )
}
