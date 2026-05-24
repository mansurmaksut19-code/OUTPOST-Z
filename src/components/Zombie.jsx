import { useRef, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody, CapsuleCollider } from '@react-three/rapier'
import * as THREE from 'three'
import { useGameStore } from '../store/gameStore'

const ATTACK_RANGE = 1.4
const ATTACK_INTERVAL = 1000
const TARGET_UPDATE_INTERVAL = 1000
const ZOMBIE_DAMAGE = 10
const ZOMBIE_SPEED = 3.5

// Low-poly zombie model
function ZombieModel({ hitFlash }) {
  const red = '#8b0000'
  const darkRed = '#3d0000'
  const black = '#0a0a0a'
  const emissive = '#ff0000'
  const emissiveIntensity = hitFlash ? 8 : 3

  return (
    <group>
      {/* Legs */}
      <mesh position={[-0.18, 0.4, 0]}>
        <boxGeometry args={[0.24, 0.52, 0.24]} />
        <meshStandardMaterial color={black} />
      </mesh>
      <mesh position={[0.18, 0.4, 0]}>
        <boxGeometry args={[0.24, 0.52, 0.24]} />
        <meshStandardMaterial color={black} />
      </mesh>

      {/* Body */}
      <mesh position={[0, 1.0, 0]}>
        <boxGeometry args={[0.62, 0.58, 0.34]} />
        <meshStandardMaterial color={red} roughness={0.8} />
      </mesh>

      {/* Arms - slightly longer, hunched */}
      <mesh position={[-0.46, 0.88, 0.08]} rotation={[0, 0, 0.3]}>
        <boxGeometry args={[0.2, 0.52, 0.2]} />
        <meshStandardMaterial color={black} />
      </mesh>
      <mesh position={[0.46, 0.88, 0.08]} rotation={[0, 0, -0.3]}>
        <boxGeometry args={[0.2, 0.52, 0.2]} />
        <meshStandardMaterial color={black} />
      </mesh>

      {/* Neck */}
      <mesh position={[0, 1.38, 0]}>
        <boxGeometry args={[0.18, 0.12, 0.18]} />
        <meshStandardMaterial color={darkRed} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.6, 0]}>
        <boxGeometry args={[0.36, 0.34, 0.34]} />
        <meshStandardMaterial color={red} roughness={0.9} />
      </mesh>

      {/* Eyes - glowing red */}
      <mesh position={[-0.1, 1.63, 0.18]}>
        <boxGeometry args={[0.08, 0.06, 0.02]} />
        <meshStandardMaterial
          color={emissive}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
      <mesh position={[0.1, 1.63, 0.18]}>
        <boxGeometry args={[0.08, 0.06, 0.02]} />
        <meshStandardMaterial
          color={emissive}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* Hit flash overlay */}
      {hitFlash && (
        <mesh position={[0, 1.0, 0]}>
          <boxGeometry args={[0.65, 0.6, 0.36]} />
          <meshStandardMaterial color="#ff4444" emissive="#ff4444" emissiveIntensity={5} transparent opacity={0.5} />
        </mesh>
      )}

      <pointLight color="#ff0000" intensity={0.5} distance={2} decay={2} />
    </group>
  )
}

// Death debris explosion
function DeathExplosion({ position }) {
  const pieces = useRef([])
  const groupRef = useRef()
  const elapsed = useRef(0)

  const debris = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    vel: new THREE.Vector3(
      (Math.random() - 0.5) * 8,
      Math.random() * 6 + 2,
      (Math.random() - 0.5) * 8
    ),
    pos: new THREE.Vector3(0, 0, 0),
    rot: new THREE.Vector3(Math.random(), Math.random(), Math.random()).normalize(),
  }))

  useFrame((_, delta) => {
    elapsed.current += delta
    if (!groupRef.current) return
    const children = groupRef.current.children
    debris.forEach((d, i) => {
      if (!children[i]) return
      d.vel.y -= 9.8 * delta
      d.pos.addScaledVector(d.vel, delta)
      children[i].position.copy(d.pos)
      children[i].rotation.x += d.rot.x * delta * 5
      children[i].rotation.z += d.rot.z * delta * 5
      const fade = Math.max(0, 1 - elapsed.current / 1.2)
      children[i].material.opacity = fade
    })
  })

  return (
    <group ref={groupRef} position={position}>
      {debris.map((d) => (
        <mesh key={d.id}>
          <boxGeometry args={[0.12 + Math.random() * 0.1, 0.12 + Math.random() * 0.1, 0.12]} />
          <meshStandardMaterial
            color="#ff2200"
            emissive="#ff4400"
            emissiveIntensity={4}
            transparent
            opacity={1}
          />
        </mesh>
      ))}
      <pointLight color="#ff3300" intensity={8} distance={6} decay={2} />
    </group>
  )
}

export default function Zombie({ zombieId, initialPosition, waveSpeed = 1 }) {
  const rigidRef = useRef()
  const groupRef = useRef()
  const lastAttack = useRef(0)
  const lastTargetUpdate = useRef(0)
  const currentTarget = useRef('player')
  const [hitFlash, setHitFlash] = useState(false)
  const [dead, setDead] = useState(false)
  const [showExplosion, setShowExplosion] = useState(false)
  const deathPos = useRef([0, 0, 0])

  const zombie = useGameStore((s) => s.zombies.find((z) => z.id === zombieId))
  const playerPosition = useGameStore((s) => s.playerPosition)
  const allies = useGameStore((s) => s.allies)
  const damagePlayer = useGameStore((s) => s.damagePlayer)
  const damageAlly = useGameStore((s) => s.damageAlly)
  const killZombie = useGameStore((s) => s.killZombie)
  const addEffect = useGameStore((s) => s.addEffect)

  const speed = ZOMBIE_SPEED * waveSpeed

  // Watch for death via HP changes
  useEffect(() => {
    if (zombie && zombie.hp <= 0 && !dead) {
      setDead(true)
      setShowExplosion(true)
      if (rigidRef.current) {
        const p = rigidRef.current.translation()
        deathPos.current = [p.x, p.y, p.z]
      }
      addEffect('explosion', deathPos.current, '#ff2200')
      setTimeout(() => {
        killZombie(zombieId)
        setShowExplosion(false)
      }, 1400)
    }
  }, [zombie?.hp, dead, zombieId, killZombie, addEffect])

  // Hit flash
  const triggerHitFlash = () => {
    setHitFlash(true)
    setTimeout(() => setHitFlash(false), 120)
  }

  useFrame((_, delta) => {
    if (!rigidRef.current || dead || !zombie) return

    const rb = rigidRef.current
    const pos = rb.translation()
    const zPos = new THREE.Vector3(pos.x, pos.y, pos.z)
    const now = Date.now()

    // Update target every second
    if (now - lastTargetUpdate.current > TARGET_UPDATE_INTERVAL) {
      lastTargetUpdate.current = now
      let minDist = Infinity
      let target = 'player'
      const pDist = zPos.distanceTo(new THREE.Vector3(...playerPosition))
      if (pDist < minDist) { minDist = pDist; target = 'player' }
      for (const a of allies) {
        if (!a.alive) continue
        const aDist = zPos.distanceTo(new THREE.Vector3(...a.position))
        if (aDist < minDist) { minDist = aDist; target = a.id }
      }
      currentTarget.current = target
    }

    // Get target position
    let targetPos
    if (currentTarget.current === 'player') {
      targetPos = new THREE.Vector3(...playerPosition)
    } else {
      const a = allies.find((a) => a.id === currentTarget.current)
      targetPos = a ? new THREE.Vector3(...a.position) : new THREE.Vector3(...playerPosition)
    }

    // Move towards target
    const dir = targetPos.clone().sub(zPos)
    dir.y = 0
    const dist = dir.length()

    if (dist > ATTACK_RANGE) {
      dir.normalize()
      const vel = rb.linvel()
      rb.setLinvel({ x: dir.x * speed, y: vel.y, z: dir.z * speed }, true)

      // Face movement direction
      if (groupRef.current && dir.length() > 0.1) {
        const angle = Math.atan2(dir.x, dir.z)
        groupRef.current.rotation.y = THREE.MathUtils.lerp(
          groupRef.current.rotation.y,
          angle,
          delta * 10
        )
      }
    } else {
      rb.setLinvel({ x: 0, y: rb.linvel().y, z: 0 }, true)

      // Attack
      if (now - lastAttack.current > ATTACK_INTERVAL) {
        lastAttack.current = now
        if (currentTarget.current === 'player') {
          damagePlayer(ZOMBIE_DAMAGE)
        } else {
          damageAlly(currentTarget.current, ZOMBIE_DAMAGE)
        }
      }
    }

    // Sync model
    if (groupRef.current) {
      groupRef.current.position.set(pos.x, pos.y - 0.9, pos.z)
    }
  })

  if (!zombie && !showExplosion) return null

  return (
    <>
      {!dead && zombie && (
        <RigidBody
          ref={rigidRef}
          position={initialPosition}
          enabledRotations={[false, false, false]}
          linearDamping={4}
          colliders={false}
          mass={50}
        >
          <CapsuleCollider args={[0.45, 0.35]} />
        </RigidBody>
      )}

      {!dead && (
        <group ref={groupRef} position={initialPosition}>
          <ZombieModel hitFlash={hitFlash} />
          {/* HP bar */}
          {zombie && (
            <group position={[0, 2.1, 0]}>
              <mesh>
                <boxGeometry args={[0.7, 0.07, 0.01]} />
                <meshStandardMaterial color="#330000" />
              </mesh>
              <mesh position={[-(0.35 - (zombie.hp / zombie.maxHp) * 0.35), 0, 0.01]}>
                <boxGeometry args={[(zombie.hp / zombie.maxHp) * 0.7, 0.06, 0.01]} />
                <meshStandardMaterial color="#ff2200" emissive="#ff2200" emissiveIntensity={2} />
              </mesh>
            </group>
          )}
        </group>
      )}

      {showExplosion && <DeathExplosion position={deathPos.current} />}
    </>
  )
}
