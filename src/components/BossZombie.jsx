import { useRef, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody, CapsuleCollider } from '@react-three/rapier'
import * as THREE from 'three'
import { useGameStore } from '../store/gameStore'

const BOSS_SPEED = 3
const BOSS_DAMAGE = 30
const BOSS_ATTACK_RANGE = 2.5
const BOSS_ATTACK_INTERVAL = 1500
const BOSS_SCALE = 3

// Boss model - giant mutant with energy cracks
function BossModel({ hitFlash, hpPercent }) {
  const red = '#5c0000'
  const black = '#0a0505'
  const emissive = '#ff0000'
  const crackColor = '#ff4400'
  const intensity = hitFlash ? 10 : 4

  return (
    <group>
      {/* Massive legs */}
      <mesh position={[-0.35, 0.75, 0]}>
        <boxGeometry args={[0.5, 1.2, 0.48]} />
        <meshStandardMaterial color={black} roughness={0.9} />
      </mesh>
      <mesh position={[0.35, 0.75, 0]}>
        <boxGeometry args={[0.5, 1.2, 0.48]} />
        <meshStandardMaterial color={black} roughness={0.9} />
      </mesh>

      {/* Huge body */}
      <mesh position={[0, 2.1, 0]}>
        <boxGeometry args={[1.4, 1.2, 0.8]} />
        <meshStandardMaterial color={red} roughness={0.7} />
      </mesh>

      {/* Energy cracks on body */}
      <mesh position={[0.2, 2.2, 0.41]}>
        <boxGeometry args={[0.08, 0.6, 0.02]} />
        <meshStandardMaterial color={crackColor} emissive={crackColor} emissiveIntensity={intensity} />
      </mesh>
      <mesh position={[-0.3, 2.0, 0.41]}>
        <boxGeometry args={[0.06, 0.8, 0.02]} />
        <meshStandardMaterial color={crackColor} emissive={crackColor} emissiveIntensity={intensity} />
      </mesh>
      <mesh position={[0, 2.4, 0.41]} rotation={[0, 0, 0.4]}>
        <boxGeometry args={[0.5, 0.06, 0.02]} />
        <meshStandardMaterial color={crackColor} emissive={crackColor} emissiveIntensity={intensity} />
      </mesh>

      {/* Enormous shoulders */}
      <mesh position={[-0.96, 2.3, 0]}>
        <boxGeometry args={[0.52, 0.55, 0.6]} />
        <meshStandardMaterial color={black} roughness={0.8} />
      </mesh>
      <mesh position={[0.96, 2.3, 0]}>
        <boxGeometry args={[0.52, 0.55, 0.6]} />
        <meshStandardMaterial color={black} roughness={0.8} />
      </mesh>

      {/* Shoulder cracks */}
      <mesh position={[-0.96, 2.38, 0.31]}>
        <boxGeometry args={[0.04, 0.3, 0.02]} />
        <meshStandardMaterial color={crackColor} emissive={crackColor} emissiveIntensity={intensity} />
      </mesh>
      <mesh position={[0.96, 2.38, 0.31]}>
        <boxGeometry args={[0.04, 0.3, 0.02]} />
        <meshStandardMaterial color={crackColor} emissive={crackColor} emissiveIntensity={intensity} />
      </mesh>

      {/* Thick arms */}
      <mesh position={[-0.96, 1.5, 0]}>
        <boxGeometry args={[0.44, 0.9, 0.44]} />
        <meshStandardMaterial color={black} roughness={0.9} />
      </mesh>
      <mesh position={[0.96, 1.5, 0]}>
        <boxGeometry args={[0.44, 0.9, 0.44]} />
        <meshStandardMaterial color={black} roughness={0.9} />
      </mesh>

      {/* Fists */}
      <mesh position={[-0.96, 0.9, 0.1]}>
        <boxGeometry args={[0.38, 0.36, 0.5]} />
        <meshStandardMaterial color={red} roughness={0.8} />
      </mesh>
      <mesh position={[0.96, 0.9, 0.1]}>
        <boxGeometry args={[0.38, 0.36, 0.5]} />
        <meshStandardMaterial color={red} roughness={0.8} />
      </mesh>

      {/* Neck */}
      <mesh position={[0, 2.82, 0]}>
        <boxGeometry args={[0.36, 0.22, 0.36]} />
        <meshStandardMaterial color={red} />
      </mesh>

      {/* Giant head */}
      <mesh position={[0, 3.18, 0]}>
        <boxGeometry args={[0.78, 0.72, 0.72]} />
        <meshStandardMaterial color={red} roughness={0.8} />
      </mesh>

      {/* Glowing eyes - HUGE */}
      <mesh position={[-0.2, 3.22, 0.37]}>
        <boxGeometry args={[0.2, 0.16, 0.04]} />
        <meshStandardMaterial
          color={emissive}
          emissive={emissive}
          emissiveIntensity={intensity + 2}
        />
      </mesh>
      <mesh position={[0.2, 3.22, 0.37]}>
        <boxGeometry args={[0.2, 0.16, 0.04]} />
        <meshStandardMaterial
          color={emissive}
          emissive={emissive}
          emissiveIntensity={intensity + 2}
        />
      </mesh>

      {/* Head cracks */}
      <mesh position={[0.1, 3.3, 0.37]}>
        <boxGeometry args={[0.05, 0.28, 0.02]} />
        <meshStandardMaterial color={crackColor} emissive={crackColor} emissiveIntensity={intensity} />
      </mesh>
      <mesh position={[-0.15, 3.0, 0.37]}>
        <boxGeometry args={[0.04, 0.2, 0.02]} />
        <meshStandardMaterial color={crackColor} emissive={crackColor} emissiveIntensity={intensity} />
      </mesh>

      {/* Hit flash */}
      {hitFlash && (
        <mesh position={[0, 2.0, 0]}>
          <boxGeometry args={[1.5, 3.5, 1.0]} />
          <meshStandardMaterial color="#ff2200" emissive="#ff2200" emissiveIntensity={8} transparent opacity={0.4} />
        </mesh>
      )}

      {/* Pulsing red glow */}
      <pointLight color="#ff0000" intensity={3 * (0.7 + 0.3 * hpPercent)} distance={8} decay={2} position={[0, 2, 0]} />
      <pointLight color="#ff4400" intensity={1.5} distance={12} decay={1.5} position={[0, 3, 0]} />
    </group>
  )
}

// Massive death explosion
function BossDeathExplosion({ position }) {
  const groupRef = useRef()
  const elapsed = useRef(0)
  const count = 55

  const debris = Array.from({ length: count }, (_, i) => ({
    id: i,
    vel: new THREE.Vector3(
      (Math.random() - 0.5) * 18,
      Math.random() * 14 + 4,
      (Math.random() - 0.5) * 18
    ),
    pos: new THREE.Vector3(
      (Math.random() - 0.5) * 2,
      Math.random() * 2,
      (Math.random() - 0.5) * 2
    ),
    size: 0.1 + Math.random() * 0.35,
    rot: new THREE.Vector3(Math.random(), Math.random(), Math.random()),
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
      children[i].rotation.x += d.rot.x * delta * 4
      children[i].rotation.z += d.rot.z * delta * 4
      const fade = Math.max(0, 1 - elapsed.current / 2.0)
      children[i].material.opacity = fade
    })
  })

  return (
    <group ref={groupRef} position={position}>
      {debris.map((d) => (
        <mesh key={d.id} position={d.pos.toArray()}>
          <boxGeometry args={[d.size, d.size, d.size]} />
          <meshStandardMaterial
            color={d.id % 3 === 0 ? '#ff0000' : d.id % 3 === 1 ? '#ff6600' : '#ff2200'}
            emissive="#ff3300"
            emissiveIntensity={5}
            transparent
            opacity={1}
          />
        </mesh>
      ))}
      <pointLight color="#ff2200" intensity={20} distance={20} decay={1} />
      <pointLight color="#ff6600" intensity={10} distance={30} decay={1} />
    </group>
  )
}

export default function BossZombie() {
  const rigidRef = useRef()
  const groupRef = useRef()
  const lastAttack = useRef(0)
  const [hitFlash, setHitFlash] = useState(false)
  const [dead, setDead] = useState(false)
  const [showExplosion, setShowExplosion] = useState(false)
  const deathPos = useRef([0, 2, 20])

  const boss = useGameStore((s) => s.boss)
  const playerPosition = useGameStore((s) => s.playerPosition)
  const damagePlayer = useGameStore((s) => s.damagePlayer)
  const killBoss = useGameStore((s) => s.killBoss)
  const addEffect = useGameStore((s) => s.addEffect)
  const addAmmo = useGameStore((s) => s.addAmmo)

  const prevHp = useRef(boss?.hp ?? 300)

  useEffect(() => {
    if (!boss) return
    if (boss.hp < prevHp.current) {
      setHitFlash(true)
      setTimeout(() => setHitFlash(false), 100)
    }
    prevHp.current = boss.hp
  }, [boss?.hp])

  useEffect(() => {
    if (boss && boss.hp <= 0 && !dead) {
      setDead(true)
      setShowExplosion(true)
      if (rigidRef.current) {
        const p = rigidRef.current.translation()
        deathPos.current = [p.x, p.y, p.z]
      }
      addEffect('boss_explosion', deathPos.current, '#ff0000')
      addAmmo(30) // Guaranteed loot
      setTimeout(() => {
        killBoss()
        setShowExplosion(false)
      }, 2500)
    }
  }, [boss?.hp, dead, killBoss, addEffect, addAmmo])

  useFrame((_, delta) => {
    if (!rigidRef.current || dead || !boss?.alive) return

    const rb = rigidRef.current
    const pos = rb.translation()
    const bPos = new THREE.Vector3(pos.x, pos.y, pos.z)
    const pPos = new THREE.Vector3(...playerPosition)

    const dir = pPos.clone().sub(bPos)
    dir.y = 0
    const dist = dir.length()

    if (dist > BOSS_ATTACK_RANGE) {
      dir.normalize()
      const vel = rb.linvel()
      rb.setLinvel({ x: dir.x * BOSS_SPEED, y: vel.y, z: dir.z * BOSS_SPEED }, true)
    } else {
      const vel = rb.linvel()
      rb.setLinvel({ x: 0, y: vel.y, z: 0 }, true)

      const now = Date.now()
      if (now - lastAttack.current > BOSS_ATTACK_INTERVAL) {
        lastAttack.current = now
        damagePlayer(BOSS_DAMAGE)
      }
    }

    // Face player
    if (groupRef.current && dir.length() > 0.1) {
      const normDir = dir.clone().normalize()
      const angle = Math.atan2(normDir.x, normDir.z)
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        angle,
        delta * 6
      )
    }

    // Sync model
    if (groupRef.current) {
      groupRef.current.position.set(pos.x, pos.y - 0.9 * BOSS_SCALE, pos.z)
    }
  })

  if (!boss && !showExplosion) return null

  const hpPercent = boss ? boss.hp / boss.maxHp : 0

  return (
    <>
      {!dead && boss?.alive && (
        <RigidBody
          ref={rigidRef}
          position={boss.position}
          enabledRotations={[false, false, false]}
          linearDamping={3}
          colliders={false}
          mass={400}
        >
          <CapsuleCollider args={[1.5, 1.2]} />
        </RigidBody>
      )}

      {!dead && boss?.alive && (
        <group ref={groupRef} position={boss.position} scale={[BOSS_SCALE, BOSS_SCALE, BOSS_SCALE]}>
          <BossModel hitFlash={hitFlash} hpPercent={hpPercent} />
        </group>
      )}

      {/* Boss HP bar - large UI-style */}
      {!dead && boss?.alive && (
        <group position={[boss.position[0], boss.position[1] + 12, boss.position[2]]}>
          <mesh>
            <boxGeometry args={[3.5, 0.25, 0.01]} />
            <meshStandardMaterial color="#330000" />
          </mesh>
          <mesh position={[-(1.75 - hpPercent * 1.75), 0, 0.01]}>
            <boxGeometry args={[hpPercent * 3.5, 0.22, 0.01]} />
            <meshStandardMaterial color="#ff2200" emissive="#ff0000" emissiveIntensity={3} />
          </mesh>
        </group>
      )}

      {showExplosion && <BossDeathExplosion position={deathPos.current} />}
    </>
  )
}
