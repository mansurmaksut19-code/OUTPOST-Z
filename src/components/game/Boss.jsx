import { useRef, useEffect, useState, useCallback } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { useGameStore } from '../../store/useGameStore'
import { DeathParticles } from './DeathParticles'
import { registerEnemy, unregisterEnemy } from '../../game/enemyRegistry'

function BossModel({ hitFlash }) {
  const red = '#6b0000'
  const black = '#080808'
  const eye = '#ff0000'
  const crack = '#ff4400'
  const ei = hitFlash ? 12 : 5

  return (
    <group>
      {/* Legs */}
      <mesh position={[-0.38, 0.68, 0]}>
        <boxGeometry args={[0.52, 1.1, 0.5]} />
        <meshStandardMaterial color={black} />
      </mesh>
      <mesh position={[0.38, 0.68, 0]}>
        <boxGeometry args={[0.52, 1.1, 0.5]} />
        <meshStandardMaterial color={black} />
      </mesh>
      {/* Body */}
      <mesh position={[0, 2.0, 0]}>
        <boxGeometry args={[1.45, 1.2, 0.82]} />
        <meshStandardMaterial color={red} roughness={0.7} />
      </mesh>
      {/* Energy cracks */}
      <mesh position={[0.22, 2.15, 0.42]}>
        <boxGeometry args={[0.07, 0.65, 0.02]} />
        <meshStandardMaterial color={crack} emissive={crack} emissiveIntensity={ei} />
      </mesh>
      <mesh position={[-0.28, 1.92, 0.42]}>
        <boxGeometry args={[0.05, 0.85, 0.02]} />
        <meshStandardMaterial color={crack} emissive={crack} emissiveIntensity={ei} />
      </mesh>
      <mesh position={[0, 2.42, 0.42]} rotation={[0, 0, 0.4]}>
        <boxGeometry args={[0.52, 0.055, 0.02]} />
        <meshStandardMaterial color={crack} emissive={crack} emissiveIntensity={ei} />
      </mesh>
      {/* Shoulders */}
      <mesh position={[-1.0, 2.25, 0]}>
        <boxGeometry args={[0.55, 0.58, 0.62]} />
        <meshStandardMaterial color={black} />
      </mesh>
      <mesh position={[1.0, 2.25, 0]}>
        <boxGeometry args={[0.55, 0.58, 0.62]} />
        <meshStandardMaterial color={black} />
      </mesh>
      {/* Arms */}
      <mesh position={[-1.0, 1.42, 0]}>
        <boxGeometry args={[0.46, 0.95, 0.46]} />
        <meshStandardMaterial color={black} />
      </mesh>
      <mesh position={[1.0, 1.42, 0]}>
        <boxGeometry args={[0.46, 0.95, 0.46]} />
        <meshStandardMaterial color={black} />
      </mesh>
      {/* Fists */}
      <mesh position={[-1.0, 0.82, 0.12]}>
        <boxGeometry args={[0.4, 0.38, 0.52]} />
        <meshStandardMaterial color={red} roughness={0.7} />
      </mesh>
      <mesh position={[1.0, 0.82, 0.12]}>
        <boxGeometry args={[0.4, 0.38, 0.52]} />
        <meshStandardMaterial color={red} roughness={0.7} />
      </mesh>
      {/* Neck */}
      <mesh position={[0, 2.72, 0]}>
        <boxGeometry args={[0.38, 0.22, 0.38]} />
        <meshStandardMaterial color={red} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 3.1, 0]}>
        <boxGeometry args={[0.82, 0.75, 0.75]} />
        <meshStandardMaterial color={red} roughness={0.8} />
      </mesh>
      {/* Eyes */}
      <mesh position={[-0.22, 3.15, 0.39]}>
        <boxGeometry args={[0.2, 0.18, 0.04]} />
        <meshStandardMaterial color={eye} emissive={eye} emissiveIntensity={ei + 2} />
      </mesh>
      <mesh position={[0.22, 3.15, 0.39]}>
        <boxGeometry args={[0.2, 0.18, 0.04]} />
        <meshStandardMaterial color={eye} emissive={eye} emissiveIntensity={ei + 2} />
      </mesh>
      {/* Head crack */}
      <mesh position={[0.1, 3.28, 0.39]}>
        <boxGeometry args={[0.05, 0.3, 0.02]} />
        <meshStandardMaterial color={crack} emissive={crack} emissiveIntensity={ei} />
      </mesh>
    </group>
  )
}

const BOSS_SCALE = 3
const BOSS_SPEED = 3
const BOSS_DAMAGE = 30

export function Boss({ id, spawnPoint, targetRef, onDeath }) {
  const rigidBodyRef = useRef()
  const groupRef = useRef()
  const lastAttack = useRef(0)
  const [hp, setHp] = useState(300)
  const [hitFlash, setHitFlash] = useState(false)
  const [dead, setDead] = useState(false)
  const [showParticles, setShowParticles] = useState(false)
  const deathPos = useRef([0, 1.5, 0])

  useEffect(() => {
    const onHit = (damage) => {
      setHp((prev) => {
        const next = prev - damage
        if (next <= 0) {
          const pos = rigidBodyRef.current?.translation()
          if (pos) deathPos.current = [pos.x, pos.y + 2, pos.z]
          setDead(true)
          setShowParticles(true)
          unregisterEnemy(id)
          useGameStore.getState().addToInventory({ type: 'ammo', count: 60 })
          useGameStore.getState().heal(50)
        } else {
          setHitFlash(true)
          setTimeout(() => setHitFlash(false), 80)
        }
        return next
      })
    }
    const getPos = () => {
      if (!rigidBodyRef.current) return { x: 0, y: 0, z: 0 }
      return rigidBodyRef.current.translation()
    }
    registerEnemy(id, getPos, onHit, 2.8)
    return () => unregisterEnemy(id)
  }, [id])

  useFrame((_, delta) => {
    if (!rigidBodyRef.current || dead || !targetRef?.current) return
    const pos = rigidBodyRef.current.translation()
    const target = targetRef.current.translation()
    const dx = target.x - pos.x
    const dz = target.z - pos.z
    const dist = Math.sqrt(dx * dx + dz * dz)

    if (dist > BOSS_SCALE * 1.2) {
      const nx = (dx / dist) * BOSS_SPEED
      const nz = (dz / dist) * BOSS_SPEED
      rigidBodyRef.current.setLinvel({ x: nx, y: rigidBodyRef.current.linvel().y, z: nz }, true)
    } else {
      rigidBodyRef.current.setLinvel({ x: 0, y: rigidBodyRef.current.linvel().y, z: 0 }, true)
      const now = Date.now()
      if (now - lastAttack.current > 1600) {
        lastAttack.current = now
        useGameStore.getState().takeDamage(BOSS_DAMAGE)
      }
    }

    if (groupRef.current) {
      groupRef.current.position.set(pos.x, pos.y - 0.85 * BOSS_SCALE, pos.z)
      if (dist > 0.3) groupRef.current.rotation.y = Math.atan2(dx, dz)
    }
  })

  const handleDone = useCallback(() => {
    setShowParticles(false)
    onDeath(id, deathPos.current)
  }, [id, onDeath])

  return (
    <>
      {!dead && (
        <RigidBody
          ref={rigidBodyRef}
          type="dynamic"
          position={spawnPoint}
          colliders="capsule"
          enabledRotations={[false, false, false]}
          linearDamping={3}
          mass={400}
        >
          <mesh visible={false}>
            <capsuleGeometry args={[1.0, 2.5, 4, 8]} />
          </mesh>
        </RigidBody>
      )}
      {!dead && (
        <group ref={groupRef} position={spawnPoint} scale={[BOSS_SCALE, BOSS_SCALE, BOSS_SCALE]}>
          <BossModel hitFlash={hitFlash} />
          {/* Boss HP bar */}
          <group position={[0, 4.2, 0]}>
            <mesh>
              <boxGeometry args={[1.2, 0.08, 0.01]} />
              <meshStandardMaterial color="#330000" />
            </mesh>
            <mesh position={[-(0.6 - (hp / 300) * 0.6), 0, 0.01]}>
              <boxGeometry args={[(hp / 300) * 1.2, 0.07, 0.01]} />
              <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={3} />
            </mesh>
          </group>
        </group>
      )}
      {showParticles && (
        <DeathParticles position={deathPos.current} color="#ff2200" count={55} onDone={handleDone} />
      )}
    </>
  )
}
