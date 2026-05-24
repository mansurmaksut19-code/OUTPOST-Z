import { useState, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody } from '@react-three/rapier'
import { useGameStore } from '../../store/useGameStore'

const ITEM_COLORS = {
  medkit: '#00ff44',
  ammo: '#ffdd00',
  weapon_rifle: '#ff6600',
  weapon_pistol: '#ff9900',
}

export function LootItem({ position, type, id, onPickup }) {
  const [picked, setPicked] = useState(false)
  const meshRef = useRef()
  const color = ITEM_COLORS[type] ?? '#ffffff'

  useFrame((state) => {
    if (!meshRef.current || picked) return
    meshRef.current.rotation.y = state.clock.elapsedTime * 1.5
    meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.15
  })

  if (picked) return null

  return (
    <RigidBody
      type="fixed"
      position={position}
      colliders="cuboid"
      sensor
      onIntersectionEnter={({ other }) => {
        if (other.rigidBody?.userData?.isPlayer) {
          const count = type === 'ammo' ? 15 : 1
          const success = useGameStore.getState().addToInventory({ type, count })
          if (success) {
            setPicked(true)
            onPickup?.(id)
          }
        }
      }}
    >
      <group ref={meshRef}>
        <mesh castShadow>
          <boxGeometry args={[0.35, 0.35, 0.35]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={2}
            roughness={0.2}
            metalness={0.5}
          />
        </mesh>
        {/* Glow ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.3, 0.35, 24]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={3}
            transparent
            opacity={0.6}
            side={2}
          />
        </mesh>
        <pointLight color={color} intensity={1.5} distance={3} decay={2} />
      </group>
    </RigidBody>
  )
}
