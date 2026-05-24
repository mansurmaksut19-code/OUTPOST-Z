import { useEffect, useRef, useState, useCallback } from 'react'
import { useGameStore } from '../../store/useGameStore'
import { Zombie } from './Zombie'
import { Boss } from './Boss'
import { LootItem } from './LootItem'

const SPAWN_POINTS = [
  // North (in front of player)
  [-8, 1, -6], [0, 1, -6], [8, 1, -6],
  // East & West sides
  [-14, 1, 10], [3, 1, 10],
  // Diagonals further out
  [-15, 1, -8], [15, 1, -8],
  [-15, 1, 25], [15, 1, 25],
  // Far spawns for later waves
  [0, 1, -18], [-20, 1, 0], [20, 1, 0],
]

let lootIdCounter = 0

export function WaveSystem({ playerRef }) {
  const waveStatus = useGameStore((s) => s.waveStatus)
  const wave = useGameStore((s) => s.wave)
  const gameState = useGameStore((s) => s.gameState)
  const tickLootTimer = useGameStore((s) => s.tickLootTimer)
  const enemyKilled = useGameStore((s) => s.enemyKilled)
  const intervalRef = useRef(null)

  const [enemies, setEnemies] = useState([])
  const [lootItems, setLootItems] = useState([])

  // Loot phase countdown
  useEffect(() => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null }
    if (gameState !== 'playing' || waveStatus !== 'loot_phase') return

    intervalRef.current = setInterval(() => { tickLootTimer() }, 1000)
    return () => { if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null } }
  }, [waveStatus, gameState])

  // Spawn enemies when combat phase starts
  useEffect(() => {
    if (waveStatus !== 'combat_phase') return
    const isBossWave = wave % 10 === 0
    const count = isBossWave ? 0 : 5 + wave * 2

    const newEnemies = Array.from({ length: count }, (_, i) => ({
      id: `zombie-${wave}-${i}-${Date.now()}`,
      spawnPoint: SPAWN_POINTS[i % SPAWN_POINTS.length],
      isBoss: false,
    }))

    if (isBossWave) {
      newEnemies.push({
        id: `boss-${wave}-${Date.now()}`,
        spawnPoint: [0, 2, -35],
        isBoss: true,
      })
    }

    setEnemies(newEnemies)
  }, [waveStatus, wave])

  const handleEnemyDeath = useCallback((id, position) => {
    setEnemies((prev) => prev.filter((e) => e.id !== id))
    enemyKilled()

    // Loot drop ~25%
    if (Math.random() < 0.25) {
      const types = ['medkit', 'ammo', 'ammo']
      const type = types[Math.floor(Math.random() * types.length)]
      const lootId = `loot-${++lootIdCounter}`
      setLootItems((prev) => [
        ...prev,
        { id: lootId, position: [position[0], position[1] + 0.3, position[2]], type },
      ])
    }
  }, [enemyKilled])

  const removeLoot = useCallback((id) => {
    setLootItems((prev) => prev.filter((l) => l.id !== id))
  }, [])

  // Clear enemies on new loot phase
  useEffect(() => {
    if (waveStatus === 'loot_phase') setEnemies([])
  }, [waveStatus])

  return (
    <>
      {enemies.map((e) =>
        e.isBoss ? (
          <Boss
            key={e.id}
            id={e.id}
            spawnPoint={e.spawnPoint}
            targetRef={playerRef}
            onDeath={handleEnemyDeath}
          />
        ) : (
          <Zombie
            key={e.id}
            id={e.id}
            spawnPoint={e.spawnPoint}
            wave={wave}
            targetRef={playerRef}
            onDeath={handleEnemyDeath}
          />
        )
      )}
      {lootItems.map((l) => (
        <LootItem
          key={l.id}
          id={l.id}
          position={l.position}
          type={l.type}
          onPickup={removeLoot}
        />
      ))}
    </>
  )
}
