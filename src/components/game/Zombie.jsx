import { useRef, useEffect, useState, useCallback } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { useGameStore } from '../../store/useGameStore'
import { DeathParticles } from './DeathParticles'
import { registerEnemy, unregisterEnemy } from '../../game/enemyRegistry'
import { playZombieDeath } from '../../game/soundSystem'
import { playPlayerHit } from '../../game/soundSystem'

// Black zombie model with green glowing eyes and outstretched arms
function ZombieModel({ hitFlash }) {
  const body  = hitFlash ? '#ff2200' : '#111111'
  const skin  = hitFlash ? '#ff4400' : '#1a1a0a'
  const eye   = '#00ff44'
  const ei    = 8

  return (
    <group>
      {/* Left leg */}
      <mesh position={[-0.18, 0.42, 0]}>
        <boxGeometry args={[0.24, 0.80, 0.24]} />
        <meshStandardMaterial color={body} roughness={0.9} />
      </mesh>
      {/* Right leg */}
      <mesh position={[0.18, 0.42, 0]}>
        <boxGeometry args={[0.24, 0.80, 0.24]} />
        <meshStandardMaterial color={body} roughness={0.9} />
      </mesh>
      {/* Torso */}
      <mesh position={[0, 1.08, 0]}>
        <boxGeometry args={[0.64, 0.62, 0.34]} />
        <meshStandardMaterial color={body} roughness={0.8} />
      </mesh>
      {/* Left arm — outstretched forward (zombie pose) */}
      <mesh position={[-0.52, 1.10, 0.32]} rotation={[-0.9, 0, 0.15]}>
        <boxGeometry args={[0.20, 0.56, 0.20]} />
        <meshStandardMaterial color={skin} roughness={0.9} />
      </mesh>
      {/* Right arm — outstretched forward */}
      <mesh position={[0.52, 1.10, 0.32]} rotation={[-0.9, 0, -0.15]}>
        <boxGeometry args={[0.20, 0.56, 0.20]} />
        <meshStandardMaterial color={skin} roughness={0.9} />
      </mesh>
      {/* Neck */}
      <mesh position={[0, 1.48, 0]}>
        <boxGeometry args={[0.18, 0.14, 0.18]} />
        <meshStandardMaterial color={skin} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.72, 0]}>
        <boxGeometry args={[0.40, 0.38, 0.36]} />
        <meshStandardMaterial color={skin} roughness={0.9} />
      </mesh>
      {/* Left eye glow */}
      <mesh position={[-0.10, 1.75, 0.19]}>
        <boxGeometry args={[0.08, 0.06, 0.02]} />
        <meshStandardMaterial color={eye} emissive={eye} emissiveIntensity={ei} />
      </mesh>
      {/* Right eye glow */}
      <mesh position={[0.10, 1.75, 0.19]}>
        <boxGeometry args={[0.08, 0.06, 0.02]} />
        <meshStandardMaterial color={eye} emissive={eye} emissiveIntensity={ei} />
      </mesh>
      {/* Hit flash overlay */}
      {hitFlash && (
        <mesh position={[0, 0.95, 0]}>
          <boxGeometry args={[0.75, 1.90, 0.45]} />
          <meshStandardMaterial color="#ff0000" emissive="#ff0000"
            emissiveIntensity={8} transparent opacity={0.5} depthWrite={false} />
        </mesh>
      )}
    </group>
  )
}

export function Zombie({ id, spawnPoint, wave = 1, targetRef, onDeath }) {
  const rigidBodyRef = useRef()
  const groupRef = useRef()
  const lastAttack = useRef(0)
  const [hp, setHp] = useState(Math.floor(100 * Math.pow(1.2, wave - 1)))
  const [hitFlash, setHitFlash] = useState(false)
  const [dead, setDead] = useState(false)
  const [showParticles, setShowParticles] = useState(false)
  const deathPos = useRef([0, 0.5, 0])

  const speed = Math.min(3 * Math.pow(1.08, wave - 1), 6)

  useEffect(() => {
    const onHit = (damage) => {
      setHp((prev) => {
        const next = prev - damage
        if (next <= 0) {
          const pos = rigidBodyRef.current?.translation()
          if (pos) deathPos.current = [pos.x, pos.y, pos.z]
          setDead(true)
          setShowParticles(true)
          unregisterEnemy(id)
          playZombieDeath()
          useGameStore.getState().addKill(wave)
        } else {
          setHitFlash(true)
          setTimeout(() => setHitFlash(false), 100)
        }
        return next
      })
    }
    const getPos = () => {
      if (!rigidBodyRef.current) return { x: 0, y: 0, z: 0 }
      return rigidBodyRef.current.translation()
    }
    registerEnemy(id, getPos, onHit, 0.9)
    return () => unregisterEnemy(id)
  }, [id])

  useFrame((_, delta) => {
    if (!rigidBodyRef.current || dead || !targetRef?.current) return
    const pos = rigidBodyRef.current.translation()
    const target = targetRef.current.translation()
    const dx = target.x - pos.x
    const dz = target.z - pos.z
    const dist = Math.sqrt(dx * dx + dz * dz)

    if (dist > 1.3) {
      const nx = (dx / dist) * speed
      const nz = (dz / dist) * speed
      rigidBodyRef.current.setLinvel({ x: nx, y: rigidBodyRef.current.linvel().y, z: nz }, true)
    } else {
      rigidBodyRef.current.setLinvel({ x: 0, y: rigidBodyRef.current.linvel().y, z: 0 }, true)
      const now = Date.now()
      if (now - lastAttack.current > 1000) {
        lastAttack.current = now
        useGameStore.getState().takeDamage(10)
        playPlayerHit()
      }
    }

    if (groupRef.current) {
      groupRef.current.position.set(pos.x, pos.y - 0.85, pos.z)
      if (dist > 0.2) {
        groupRef.current.rotation.y = Math.atan2(dx, dz)
      }
    }
  })

  const handleParticlesDone = useCallback(() => {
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
        >
          <mesh visible={false}>
            <capsuleGeometry args={[0.35, 0.8, 4, 8]} />
          </mesh>
        </RigidBody>
      )}
      {!dead && (
        <group ref={groupRef} position={spawnPoint}>
          <ZombieModel hitFlash={hitFlash} />
          {/* HP bar — above head */}
          <group position={[0, 2.1, 0]}>
            <mesh>
              <boxGeometry args={[0.65, 0.065, 0.01]} />
              <meshStandardMaterial color="#330000" />
            </mesh>
            <mesh position={[-(0.325 - (Math.max(0, hp) / Math.floor(100 * Math.pow(1.2, wave - 1))) * 0.325), 0, 0.01]}>
              <boxGeometry args={[(Math.max(0, hp) / Math.floor(100 * Math.pow(1.2, wave - 1))) * 0.65, 0.055, 0.01]} />
              <meshStandardMaterial color="#ff2200" emissive="#ff2200" emissiveIntensity={2} />
            </mesh>
          </group>
        </group>
      )}
      {showParticles && (
        <DeathParticles
          position={deathPos.current}
          color="#ff2200"
          count={14}
          onDone={handleParticlesDone}
        />
      )}
    </>
  )
}
