import { useRef, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody, CapsuleCollider } from '@react-three/rapier'
import * as THREE from 'three'
import { useGameStore } from '../store/gameStore'
import SoldierModel from './PlayerModel'
import Tracer from './Tracer'

const FOLLOW_DISTANCE = 6
const SEARCH_RADIUS = 15
const FIRE_RATE = 1200 // ms
const ALLY_SPEED = 5

export default function AllyBot({ allyId, spawnPosition }) {
  const rigidRef = useRef()
  const groupRef = useRef()
  const lastShot = useRef(0)
  const lastTargetUpdate = useRef(0)
  const currentTarget = useRef(null)
  const [tracers, setTracers] = useState([])
  const deathTimer = useRef(null)

  const ally = useGameStore((s) => s.allies.find((a) => a.id === allyId))
  const playerPosition = useGameStore((s) => s.playerPosition)
  const zombies = useGameStore((s) => s.zombies)
  const boss = useGameStore((s) => s.boss)
  const damageZombie = useGameStore((s) => s.damageZombie)
  const killZombie = useGameStore((s) => s.killZombie)
  const damageBoss = useGameStore((s) => s.damageBoss)
  const addEffect = useGameStore((s) => s.addEffect)

  const isDead = !ally?.alive

  // Death cleanup
  useEffect(() => {
    if (isDead && rigidRef.current) {
      deathTimer.current = setTimeout(() => {
        // Bot stays as corpse visually, revival handled by wave system
      }, 3000)
    }
    return () => clearTimeout(deathTimer.current)
  }, [isDead])

  useFrame((state, delta) => {
    if (!rigidRef.current || isDead || !ally) return

    const rb = rigidRef.current
    const pos = rb.translation()
    const botPos = new THREE.Vector3(pos.x, pos.y, pos.z)
    const pPos = new THREE.Vector3(...playerPosition)

    // --- Follow player logic ---
    const distToPlayer = botPos.distanceTo(pPos)
    let moveDir = new THREE.Vector3()

    if (distToPlayer > FOLLOW_DISTANCE) {
      moveDir.copy(pPos).sub(botPos)
      moveDir.y = 0
      if (moveDir.length() > 0.1) moveDir.normalize()
    }

    // --- Combat: find nearest zombie every 60 frames ---
    const now = Date.now()
    if (now - lastTargetUpdate.current > 600) {
      lastTargetUpdate.current = now
      let nearest = null
      let minDist = SEARCH_RADIUS

      for (const z of zombies) {
        if (!z.alive) continue
        const zPos = new THREE.Vector3(...z.position)
        const d = botPos.distanceTo(zPos)
        if (d < minDist) {
          minDist = d
          nearest = z
        }
      }

      if (!nearest && boss?.alive) {
        const bPos = new THREE.Vector3(...boss.position)
        if (botPos.distanceTo(bPos) < SEARCH_RADIUS) {
          nearest = { ...boss, isBoss: true }
        }
      }

      currentTarget.current = nearest
    }

    // Face & shoot target
    if (currentTarget.current && groupRef.current) {
      const tPos = new THREE.Vector3(...currentTarget.current.position)
      const lookDir = tPos.clone().sub(botPos)
      lookDir.y = 0
      if (lookDir.length() > 0.1) {
        const angle = Math.atan2(lookDir.x, lookDir.z)
        groupRef.current.rotation.y = THREE.MathUtils.lerp(
          groupRef.current.rotation.y,
          angle,
          delta * 8
        )
      }

      // Shoot
      if (now - lastShot.current > FIRE_RATE) {
        lastShot.current = now

        const dir = tPos.clone().sub(botPos).normalize()
        const tracerId = now
        setTracers((prev) => [
          ...prev,
          {
            id: tracerId,
            from: [botPos.x, botPos.y + 1.2, botPos.z],
            to: tPos.toArray(),
            color: '#4444ff',
          },
        ])
        setTimeout(() => setTracers((p) => p.filter((t) => t.id !== tracerId)), 150)

        addEffect('muzzleflash', [botPos.x, botPos.y + 1.2, botPos.z], '#4444ff')

        if (currentTarget.current.isBoss) {
          damageBoss(8)
        } else {
          const z = currentTarget.current
          damageZombie(z.id, 8)
          if (z.hp - 8 <= 0) {
            killZombie(z.id)
            currentTarget.current = null
          }
        }
      }
    } else if (groupRef.current) {
      // Face player when no target
      const lookDir = pPos.clone().sub(botPos)
      lookDir.y = 0
      if (lookDir.length() > 0.1) {
        const angle = Math.atan2(lookDir.x, lookDir.z)
        groupRef.current.rotation.y = THREE.MathUtils.lerp(
          groupRef.current.rotation.y,
          angle,
          delta * 4
        )
      }
    }

    // Apply velocity
    const vel = rb.linvel()
    rb.setLinvel(
      { x: moveDir.x * ALLY_SPEED, y: vel.y, z: moveDir.z * ALLY_SPEED },
      true
    )

    // Sync visual group to physics
    if (groupRef.current) {
      groupRef.current.position.set(pos.x, pos.y - 0.9, pos.z)
    }
  })

  if (!ally) return null

  return (
    <>
      <RigidBody
        ref={rigidRef}
        position={spawnPosition}
        enabledRotations={[false, false, false]}
        linearDamping={5}
        colliders={false}
        mass={60}
      >
        <CapsuleCollider args={[0.5, 0.4]} />
      </RigidBody>

      <group ref={groupRef} position={spawnPosition}>
        <SoldierModel
          neonColor={isDead ? '#111133' : '#0044ff'}
          showAntenna
          scale={1}
        />
        {/* HP bar */}
        {!isDead && (
          <group position={[0, 2.4, 0]}>
            <mesh>
              <boxGeometry args={[0.8, 0.08, 0.01]} />
              <meshStandardMaterial color="#333" />
            </mesh>
            <mesh position={[-(0.4 - (ally.hp / ally.maxHp) * 0.4), 0, 0.01]}>
              <boxGeometry args={[(ally.hp / ally.maxHp) * 0.8, 0.07, 0.01]} />
              <meshStandardMaterial color="#00aaff" emissive="#00aaff" emissiveIntensity={2} />
            </mesh>
          </group>
        )}
        {/* Death effect - dim */}
        {isDead && (
          <mesh position={[0, 0.05, 0]}>
            <boxGeometry args={[0.5, 0.1, 0.5]} />
            <meshStandardMaterial color="#111" transparent opacity={0.5} />
          </mesh>
        )}
      </group>

      {tracers.map((t) => (
        <Tracer key={t.id} from={t.from} to={t.to} color={t.color} />
      ))}
    </>
  )
}
