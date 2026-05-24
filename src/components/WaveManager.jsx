import { useEffect, useRef } from 'react'
import { useGameStore } from '../store/gameStore'

export default function WaveManager() {
  const wave = useGameStore((s) => s.wave)
  const waveActive = useGameStore((s) => s.waveActive)
  const zombies = useGameStore((s) => s.zombies)
  const boss = useGameStore((s) => s.boss)
  const isGameOver = useGameStore((s) => s.isGameOver)
  const startWave = useGameStore((s) => s.startWave)
  const endWave = useGameStore((s) => s.endWave)
  const reviveAllies = useGameStore((s) => s.reviveAllies)

  const nextWaveTimer = useRef(null)

  useEffect(() => {
    if (isGameOver) {
      clearTimeout(nextWaveTimer.current)
      return
    }

    // Start first wave after 2s
    if (!waveActive && wave === 1) {
      nextWaveTimer.current = setTimeout(() => startWave(1), 2000)
      return () => clearTimeout(nextWaveTimer.current)
    }
  }, [isGameOver])

  useEffect(() => {
    if (!waveActive || isGameOver) return
    const allDead = zombies.length === 0 && (!boss || !boss.alive)
    if (allDead) {
      endWave()
    }
  }, [zombies.length, boss, waveActive, isGameOver])

  useEffect(() => {
    if (!waveActive && wave > 0 && !isGameOver) {
      // Between waves: revive allies, then start next wave
      reviveAllies()
      nextWaveTimer.current = setTimeout(() => {
        startWave(wave + 1)
      }, 5000)
    }
    return () => clearTimeout(nextWaveTimer.current)
  }, [waveActive])

  return null
}
