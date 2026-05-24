import { useCallback, useEffect, useRef } from 'react'
import { PointerLockControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { CapsuleCollider, RigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { useGameStore } from './store'

const MOVE_FORCE = 36
const MAX_HORIZONTAL_SPEED = 7
const JUMP_IMPULSE = 7
const PLAYER_HEIGHT = 1.75

const forward = new THREE.Vector3()
const right = new THREE.Vector3()
const moveDirection = new THREE.Vector3()

function findZombieObject(object) {
  let current = object

  while (current) {
    if (current.userData?.type === 'zombie') return current
    current = current.parent
  }

  return null
}

export default function Player() {
  const rigidBody = useRef(null)
  const controls = useRef(null)
  const keys = useRef({})
  const canJump = useRef(false)
  const { camera, scene } = useThree()

  const gameState = useGameStore((state) => state.gameState)

  useEffect(() => {
    const handleKeyDown = (event) => {
      keys.current[event.code] = true
    }

    const handleKeyUp = (event) => {
      keys.current[event.code] = false
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  const shoot = useCallback((event) => {
    if (event.button !== 0) return
    if (gameState !== 'playing') return

    const raycaster = new THREE.Raycaster()
    const direction = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize()
    raycaster.set(camera.position, direction)

    const hits = raycaster.intersectObjects(scene.children, true)
    const zombie = hits.map((hit) => findZombieObject(hit.object)).find(Boolean)

    if (!zombie) return

    console.log('Hit')
    zombie.traverse?.((child) => {
      child.visible = false
    })
    zombie.parent?.remove(zombie)
  }, [camera, gameState, scene])

  useEffect(() => {
    window.addEventListener('mousedown', shoot)
    return () => window.removeEventListener('mousedown', shoot)
  }, [shoot])

  useEffect(() => {
    if (gameState !== 'playing') {
      controls.current?.unlock()
    }
  }, [gameState])

  useFrame(() => {
    const body = rigidBody.current
    if (!body || gameState !== 'playing') return

    const velocity = body.linvel()
    canJump.current = Math.abs(velocity.y) < 0.08

    forward.set(0, 0, -1).applyQuaternion(camera.quaternion)
    forward.y = 0
    forward.normalize()

    right.set(1, 0, 0).applyQuaternion(camera.quaternion)
    right.y = 0
    right.normalize()

    moveDirection.set(0, 0, 0)
    if (keys.current.KeyW) moveDirection.add(forward)
    if (keys.current.KeyS) moveDirection.sub(forward)
    if (keys.current.KeyD) moveDirection.add(right)
    if (keys.current.KeyA) moveDirection.sub(right)

    if (moveDirection.lengthSq() > 0) {
      moveDirection.normalize()

      const horizontalSpeed = Math.hypot(velocity.x, velocity.z)
      if (horizontalSpeed < MAX_HORIZONTAL_SPEED) {
        body.addForce(
          {
            x: moveDirection.x * MOVE_FORCE,
            y: 0,
            z: moveDirection.z * MOVE_FORCE,
          },
          true,
        )
      }
    }

    if (keys.current.Space && canJump.current) {
      body.applyImpulse({ x: 0, y: JUMP_IMPULSE, z: 0 }, true)
      canJump.current = false
    }

    const position = body.translation()
    camera.position.set(position.x, position.y + PLAYER_HEIGHT * 0.45, position.z)
  })

  if (gameState !== 'playing') return null

  return (
    <>
      <RigidBody
        ref={rigidBody}
        position={[0, 2, 8]}
        colliders={false}
        enabledRotations={[false, false, false]}
        linearDamping={4}
        angularDamping={1}
      >
        <CapsuleCollider args={[0.45, 0.35]} />
      </RigidBody>
      <PointerLockControls ref={controls} camera={camera} />
    </>
  )
}
