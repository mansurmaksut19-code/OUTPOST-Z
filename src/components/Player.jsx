import { useRef, useEffect, useState, useCallback } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RigidBody, CapsuleCollider } from '@react-three/rapier'
import { PointerLockControls } from '@react-three/drei'
import * as THREE from 'three'
import { useGameStore } from '../store/gameStore'
import Tracer from './Tracer'

const MOVE_SPEED = 8
const JUMP_FORCE = 5

export default function Player() {
  const rigidRef = useRef()
  const controlsRef = useRef()
  const modelRef = useRef()
  const { camera } = useThree()

  const keys = useRef({})
  const lastShot = useRef(0)
  const [tracers, setTracers] = useState([])

  const playerHP = useGameStore((s) => s.playerHP)
  const playerAmmo = useGameStore((s) => s.playerAmmo)
  const isGameOver = useGameStore((s) => s.isGameOver)
  const isDamaged = useGameStore((s) => s.isDamaged)
  const cameraShake = useGameStore((s) => s.cameraShake)
  const consumeAmmo = useGameStore((s) => s.consumeAmmo)
  const clearDamageEffect = useGameStore((s) => s.clearDamageEffect)
  const setPlayerPosition = useGameStore((s) => s.setPlayerPosition)
  const damageZombie = useGameStore((s) => s.damageZombie)
  const killZombie = useGameStore((s) => s.killZombie)
  const damageBoss = useGameStore((s) => s.damageBoss)
  const zombies = useGameStore((s) => s.zombies)
  const boss = useGameStore((s) => s.boss)
  const addEffect = useGameStore((s) => s.addEffect)

  const shakeRef = useRef(0)
  const flashRef = useRef(null)

  useEffect(() => {
    const down = (e) => { keys.current[e.code] = true }
    const up = (e) => { keys.current[e.code] = false }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])

  const handleShoot = useCallback(() => {
    if (isGameOver || playerAmmo <= 0) return
    const now = Date.now()
    if (now - lastShot.current < 150) return
    lastShot.current = now

    consumeAmmo()

    // Raycast
    const origin = camera.position.clone()
    const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize()
    const ray = new THREE.Raycaster(origin, dir, 0, 80)

    // Flash at muzzle
    const muzzlePos = origin.clone().add(dir.clone().multiplyScalar(1.5))
    addEffect('muzzleflash', [muzzlePos.x, muzzlePos.y, muzzlePos.z], '#00ffff')

    // Tracer endpoint
    const endPos = origin.clone().add(dir.clone().multiplyScalar(80))

    // Hit detection against zombie bounding spheres
    let hit = false
    for (const z of zombies) {
      if (!z.alive) continue
      const zPos = new THREE.Vector3(...z.position)
      const toZombie = zPos.clone().sub(origin)
      const t = toZombie.dot(dir)
      if (t < 0 || t > 80) continue
      const closest = origin.clone().add(dir.clone().multiplyScalar(t))
      if (closest.distanceTo(zPos) < 0.8) {
        damageZombie(z.id, 10)
        if (z.hp - 10 <= 0) killZombie(z.id)
        endPos.copy(origin).add(dir.clone().multiplyScalar(t))
        addEffect('hit', [zPos.x, zPos.y, zPos.z], '#ff0000')
        hit = true
        break
      }
    }

    if (!hit && boss?.alive) {
      const bPos = new THREE.Vector3(...boss.position)
      const toB = bPos.clone().sub(origin)
      const t = toB.dot(dir)
      if (t > 0 && t < 80) {
        const closest = origin.clone().add(dir.clone().multiplyScalar(t))
        if (closest.distanceTo(bPos) < 2.5) {
          damageBoss(10)
          endPos.copy(origin).add(dir.clone().multiplyScalar(t))
          addEffect('hit', [bPos.x, bPos.y, bPos.z], '#ff0000')
        }
      }
    }

    const tracerId = Date.now()
    setTracers((prev) => [
      ...prev,
      { id: tracerId, from: origin.toArray(), to: endPos.toArray(), color: '#00ffff' },
    ])
    setTimeout(() => setTracers((prev) => prev.filter((t) => t.id !== tracerId)), 120)
  }, [isGameOver, playerAmmo, camera, zombies, boss, consumeAmmo, damageZombie, killZombie, damageBoss, addEffect])

  useEffect(() => {
    const click = () => handleShoot()
    window.addEventListener('mousedown', click)
    return () => window.removeEventListener('mousedown', click)
  }, [handleShoot])

  // Camera shake on damage
  useEffect(() => {
    if (isDamaged) {
      shakeRef.current = 0.4
      const t = setTimeout(() => clearDamageEffect(), 400)
      return () => clearTimeout(t)
    }
  }, [isDamaged, clearDamageEffect])

  useFrame((state, delta) => {
    if (!rigidRef.current || isGameOver) return

    const rb = rigidRef.current
    const vel = rb.linvel()

    // Movement
    const forward = new THREE.Vector3()
    const right = new THREE.Vector3()
    camera.getWorldDirection(forward)
    forward.y = 0
    forward.normalize()
    right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize()

    let moveX = 0, moveZ = 0
    if (keys.current['KeyW'] || keys.current['ArrowUp']) moveZ += 1
    if (keys.current['KeyS'] || keys.current['ArrowDown']) moveZ -= 1
    if (keys.current['KeyA'] || keys.current['ArrowLeft']) moveX -= 1
    if (keys.current['KeyD'] || keys.current['ArrowRight']) moveX += 1

    const moveDir = new THREE.Vector3()
    moveDir.addScaledVector(forward, moveZ).addScaledVector(right, moveX)
    if (moveDir.length() > 0) moveDir.normalize()

    rb.setLinvel({
      x: moveDir.x * MOVE_SPEED,
      y: vel.y,
      z: moveDir.z * MOVE_SPEED,
    }, true)

    // Sync camera to physics body
    const pos = rb.translation()
    camera.position.set(pos.x, pos.y + 0.6, pos.z)

    // Update store position
    setPlayerPosition([pos.x, pos.y, pos.z])

    // Camera shake
    if (shakeRef.current > 0) {
      camera.position.x += (Math.random() - 0.5) * shakeRef.current * 0.15
      camera.position.y += (Math.random() - 0.5) * shakeRef.current * 0.15
      shakeRef.current -= delta * 3
    }
  })

  return (
    <>
      <PointerLockControls ref={controlsRef} />

      <RigidBody
        ref={rigidRef}
        position={[0, 2, 0]}
        enabledRotations={[false, false, false]}
        linearDamping={4}
        colliders={false}
        mass={70}
        lockRotations
      >
        <CapsuleCollider args={[0.5, 0.4]} />
      </RigidBody>

      {/* Tracers */}
      {tracers.map((t) => (
        <Tracer key={t.id} from={t.from} to={t.to} color={t.color} />
      ))}
    </>
  )
}
