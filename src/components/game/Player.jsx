import { useRef, useEffect, useCallback, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RigidBody, CapsuleCollider } from '@react-three/rapier'
import * as THREE from 'three'
import { useGameStore } from '../../store/useGameStore'
import { useKeyboard } from '../../hooks/useKeyboard'
import { useMouseWheel } from '../../hooks/useMouseWheel'
import { enemyRegistry } from '../../game/enemyRegistry'
import { BulletTracer } from './BulletTracer'
import { effects } from '../../game/gameEffects'
import { playShoot, playHit, playEmpty, playReload } from '../../game/soundSystem'

const _rfwd  = new THREE.Vector3()
const _rright = new THREE.Vector3()
const _rup    = new THREE.Vector3()

function ProceduralRifle({ camera }) {
  const groupRef = useRef()

  useFrame(() => {
    if (!groupRef.current) return
    camera.getWorldDirection(_rfwd)
    _rright.crossVectors(_rfwd, new THREE.Vector3(0,1,0)).normalize()
    _rup.crossVectors(_rright, _rfwd).normalize()

    groupRef.current.position.copy(camera.position)
      .addScaledVector(_rfwd,   0.40)
      .addScaledVector(_rright, 0.17)
      .addScaledVector(_rup,   -0.14)
    groupRef.current.rotation.copy(camera.rotation)
  })

  const dark   = '#1c1c1c'
  const metal  = '#2a2a2a'
  const wood   = '#5c3a1e'
  const bright = '#00ccff'

  return (
    <group ref={groupRef}>
      {/* Receiver body */}
      <mesh position={[0, 0, 0.10]}>
        <boxGeometry args={[0.038, 0.05, 0.28]} />
        <meshStandardMaterial color={metal} metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Barrel */}
      <mesh position={[0, 0.006, 0.32]} rotation={[Math.PI/2,0,0]}>
        <cylinderGeometry args={[0.009, 0.009, 0.22, 6]} />
        <meshStandardMaterial color={dark} metalness={1} roughness={0.1} />
      </mesh>
      {/* Front sight */}
      <mesh position={[0, 0.033, 0.34]}>
        <boxGeometry args={[0.004, 0.014, 0.004]} />
        <meshStandardMaterial color={dark} />
      </mesh>
      {/* Handguard */}
      <mesh position={[0, 0, 0.26]}>
        <boxGeometry args={[0.044, 0.044, 0.12]} />
        <meshStandardMaterial color={dark} metalness={0.6} roughness={0.5} />
      </mesh>
      {/* Magazine */}
      <mesh position={[0, -0.052, 0.10]}>
        <boxGeometry args={[0.028, 0.08, 0.055]} />
        <meshStandardMaterial color={metal} metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Pistol grip */}
      <mesh position={[0, -0.046, -0.02]} rotation={[0.3,0,0]}>
        <boxGeometry args={[0.028, 0.072, 0.032]} />
        <meshStandardMaterial color={wood} roughness={0.8} />
      </mesh>
      {/* Stock */}
      <mesh position={[0, -0.006, -0.14]}>
        <boxGeometry args={[0.032, 0.04, 0.16]} />
        <meshStandardMaterial color={dark} metalness={0.7} roughness={0.4} />
      </mesh>
      {/* Scope rail */}
      <mesh position={[0, 0.034, 0.10]}>
        <boxGeometry args={[0.01, 0.008, 0.18]} />
        <meshStandardMaterial color={metal} metalness={1} roughness={0.1} />
      </mesh>
      {/* Scope */}
      <mesh position={[0, 0.047, 0.10]} rotation={[Math.PI/2,0,0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.12, 8]} />
        <meshStandardMaterial color={dark} metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Scope lens glow */}
      <mesh position={[0, 0.047, 0.158]}>
        <circleGeometry args={[0.011, 8]} />
        <meshStandardMaterial color={bright} emissive={bright} emissiveIntensity={3} />
      </mesh>
    </group>
  )
}

const SPEED       = 4
const SPRINT_SPEED = 7
const JUMP_VEL    = 7    // m/s upward

const _forward = new THREE.Vector3()
const _right   = new THREE.Vector3()
const _up      = new THREE.Vector3(0, 1, 0)

// Shared stamina state — read by HUD via useFrame (no store re-renders)
export const playerStamina = { value: 100, exhausted: false }

export function Player({ playerRef }) {
  const rigidBodyRef = useRef()
  const { camera }   = useThree()
  const [tracers, setTracers] = useState([])

  // Mouse-look state (yaw = horizontal, pitch = vertical)
  const yaw   = useRef(0)
  const pitch = useRef(0)
  const locked = useRef(false)

  const gameState = useGameStore((s) => s.gameState)
  const keys = useKeyboard()
  useMouseWheel(gameState)

  // ── Pointer lock + mouse look ──────────────────────────────────────────
  useEffect(() => {
    const canvas = document.querySelector('canvas')
    if (!canvas) return

    const onLockChange = () => {
      locked.current = document.pointerLockElement === canvas
    }

    const onMouseMove = (e) => {
      if (!locked.current) return
      yaw.current   -= e.movementX * 0.0018
      pitch.current  = Math.max(-1.4, Math.min(1.4, pitch.current - e.movementY * 0.0018))
    }

    const onCanvasClick = () => {
      if (gameState === 'playing' && !locked.current) {
        canvas.requestPointerLock()
      }
    }

    document.addEventListener('pointerlockchange', onLockChange)
    document.addEventListener('mousemove', onMouseMove)
    canvas.addEventListener('click', onCanvasClick)

    // Auto-lock when game starts
    if (gameState === 'playing') {
      setTimeout(() => canvas.requestPointerLock(), 100)
    } else {
      document.exitPointerLock?.()
    }

    return () => {
      document.removeEventListener('pointerlockchange', onLockChange)
      document.removeEventListener('mousemove', onMouseMove)
      canvas.removeEventListener('click', onCanvasClick)
    }
  }, [gameState])

  // ── Reload (R) ─────────────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e) => {
      if (e.code !== 'KeyR' || gameState !== 'playing') return
      if (effects.reloading) return
      const store = useGameStore.getState()
      if (store.ammo >= store.maxAmmo) return
      effects.reloading = true
      effects.reloadEnd = Date.now() + 2000
      playReload()
      setTimeout(() => {
        effects.reloading = false
        useGameStore.getState().addAmmo(store.maxAmmo - useGameStore.getState().ammo)
      }, 2000)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [gameState])

  // ── Shoot on LMB ──────────────────────────────────────────────────────
  const shoot = useCallback((e) => {
    if (e.button !== 0 || gameState !== 'playing' || !locked.current) return
    if (effects.reloading) return
    const store = useGameStore.getState()
    const item  = store.inventory[store.activeSlotIndex]

    if (item?.type === 'medkit') {
      store.heal(30)
      store.removeFromSlot(store.activeSlotIndex)
      return
    }

    if (store.ammo <= 0) { playEmpty(); return }
    store.spendAmmo(1)
    playShoot()
    effects.shake       = 0.045
    effects.muzzleFlash = true

    const origin    = camera.position.clone()
    const direction = new THREE.Vector3()
    camera.getWorldDirection(direction)
    direction.normalize()

    let bestT = 100, bestEntry = null
    for (const [, entry] of enemyRegistry) {
      const ep = entry.getPos()
      const toE = new THREE.Vector3(ep.x - origin.x, ep.y - origin.y, ep.z - origin.z)
      const t   = toE.dot(direction)
      if (t < 0 || t > bestT) continue
      const closest = origin.clone().addScaledVector(direction, t)
      if (closest.distanceTo(new THREE.Vector3(ep.x, ep.y, ep.z)) <= entry.radius) {
        bestT = t; bestEntry = entry
      }
    }

    if (bestEntry) {
      bestEntry.onHit(25)
      playHit()
      effects.shake = 0.025 // smaller shake on hit confirm
    }

    const tStart = origin.clone().addScaledVector(direction, 1.0)
    const tEnd   = origin.clone().addScaledVector(direction, bestEntry ? Math.max(bestT, 1.1) : 60)
    const tid    = Date.now() + Math.random()
    setTracers(p => [...p, { id: tid, from: tStart.toArray(), to: tEnd.toArray() }])
  }, [gameState, camera])

  useEffect(() => {
    window.addEventListener('mousedown', shoot)
    return () => window.removeEventListener('mousedown', shoot)
  }, [shoot])

  // ── Slot keys 1-7 ─────────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e) => {
      const slot = parseInt(e.key)
      if (slot >= 1 && slot <= 7) useGameStore.getState().setActiveSlot(slot - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // ── Jump (cooldown + ground check) ────────────────────────────────────
  const lastJump = useRef(0)
  useEffect(() => {
    const onKey = (e) => {
      if (e.code !== 'Space' || gameState !== 'playing') return
      const now = Date.now()
      if (now - lastJump.current < 700) return
      const vel = rigidBodyRef.current?.linvel()
      if (!vel || Math.abs(vel.y) > 2) return
      lastJump.current = now
      rigidBodyRef.current.setLinvel({ x: vel.x, y: JUMP_VEL, z: vel.z }, true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [gameState])

  // ── Stamina ────────────────────────────────────────────────────────────
  const stamina  = useRef(100)
  const exhausted = useRef(false)

  // ── Main game loop ─────────────────────────────────────────────────────
  useFrame((_, delta) => {
    if (!rigidBodyRef.current) return

    const pos = rigidBodyRef.current.translation()

    // Keep playerRef synced every frame
    if (playerRef) playerRef.current = rigidBodyRef.current

    // Apply camera rotation (pure yaw/pitch, no PointerLockControls interference)
    camera.rotation.order = 'YXZ'
    camera.rotation.y = yaw.current
    camera.rotation.x = pitch.current

    if (gameState !== 'playing') return

    // Fall rescue — teleport to same XZ so no disorientation
    if (pos.y < -3) {
      rigidBodyRef.current.setTranslation({ x: pos.x, y: 5, z: pos.z }, true)
      rigidBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true)
      return
    }

    // Movement
    const { KeyW, KeyS, KeyA, KeyD, ShiftLeft, ShiftRight } = keys.current
    const moving = KeyW || KeyS || KeyA || KeyD
    const wantSprint = (ShiftLeft || ShiftRight) && moving

    // Stamina drain/recovery
    if (wantSprint && !exhausted.current) {
      stamina.current = Math.max(0, stamina.current - delta * 22)
      if (stamina.current <= 0) exhausted.current = true
    } else {
      stamina.current = Math.min(100, stamina.current + delta * 10)
      if (exhausted.current && stamina.current >= 25) exhausted.current = false
    }
    // Sync to shared ref for HUD
    playerStamina.value     = stamina.current
    playerStamina.exhausted = exhausted.current

    const canSprint = wantSprint && !exhausted.current
    const speed = canSprint ? SPRINT_SPEED : SPEED

    _forward.set(Math.sin(yaw.current), 0, Math.cos(yaw.current))
    _right.crossVectors(_up, _forward).normalize()

    let moveX = 0, moveZ = 0
    if (KeyW) { moveX -= _forward.x; moveZ -= _forward.z }
    if (KeyS) { moveX += _forward.x; moveZ += _forward.z }
    if (KeyD) { moveX -= _right.x;   moveZ -= _right.z }
    if (KeyA) { moveX += _right.x;   moveZ += _right.z }

    const len = Math.sqrt(moveX * moveX + moveZ * moveZ)
    if (len > 0) { moveX = (moveX / len) * speed; moveZ = (moveZ / len) * speed }

    const vel = rigidBodyRef.current.linvel()
    // Clamp Y velocity to prevent physics explosions
    const safeY = Math.max(-30, Math.min(20, vel.y))
    rigidBodyRef.current.setLinvel({ x: moveX, y: safeY, z: moveZ }, true)

    // Camera follows physics body + screen shake
    const sx = effects.shake > 0 ? (Math.random() - 0.5) * effects.shake : 0
    const sy = effects.shake > 0 ? (Math.random() - 0.5) * effects.shake : 0
    effects.shake *= 0.82
    if (effects.shake < 0.001) effects.shake = 0
    camera.position.set(pos.x + sx, pos.y + 0.7 + sy, pos.z)
  })

  const removeTracer = useCallback((id) => {
    setTracers(p => p.filter(t => t.id !== id))
  }, [])

  return (
    <>
      {/* Rifle viewmodel */}
      {gameState === 'playing' && <ProceduralRifle camera={camera} />}

      {tracers.map(t => (
        <BulletTracer key={t.id} from={t.from} to={t.to} color="#ffee00"
          onDone={() => removeTracer(t.id)} />
      ))}

      <RigidBody
        ref={rigidBodyRef}
        type="dynamic"
        position={[0, 3, 10]}
        enabledRotations={[false, false, false]}
        linearDamping={5}
        angularDamping={10}
        colliders={false}
        userData={{ isPlayer: true }}
        mass={70}
        ccd
      >
        <CapsuleCollider args={[0.5, 0.4]} />
      </RigidBody>
    </>
  )
}
