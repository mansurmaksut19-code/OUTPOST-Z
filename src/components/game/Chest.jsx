import { useState, useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody } from '@react-three/rapier'
import { useGameStore } from '../../store/useGameStore'

export function Chest({ position = [0, 0.4, 8], ammoAmount = 35, medkits = 1 }) {
  const [opened, setOpened] = useState(false)
  const [near, setNear]     = useState(false)
  const lidRef   = useRef()
  const lidAngle = useRef(0)
  const glowRef  = useRef()

  // Animate lid + glow pulse
  useFrame((_, delta) => {
    if (lidRef.current) {
      lidAngle.current = opened
        ? Math.min(lidAngle.current + delta * 5, Math.PI / 1.8)
        : Math.max(lidAngle.current - delta * 5, 0)
      lidRef.current.rotation.x = -lidAngle.current
    }
    // Pulse glow when near and closed
    if (glowRef.current && near && !opened) {
      const pulse = 0.7 + Math.sin(Date.now() * 0.005) * 0.3
      glowRef.current.emissiveIntensity = 2.5 * pulse
    }
  })

  // E key — fixed: single listener tied to near state
  useEffect(() => {
    if (!near || opened) return
    const onKey = (e) => {
      if (e.code !== 'KeyE') return
      setOpened(true)
      const store = useGameStore.getState()
      if (medkits > 0) store.addToInventory({ type: 'medkit', count: medkits })
      store.addAmmo(ammoAmount)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [near, opened, ammoAmount, medkits])

  // Sync nearChest to store (for HUD hint)
  useEffect(() => {
    useGameStore.getState().setNearChest(near && !opened)
    return () => useGameStore.getState().setNearChest(false)
  }, [near, opened])

  const glowColor = opened ? '#00ff44' : '#ffaa00'

  return (
    <group position={position}>
      {/* Proximity sensor */}
      <RigidBody type="fixed" colliders="cuboid" sensor
        onIntersectionEnter={({ other }) => {
          if (other.rigidBody?.userData?.isPlayer) setNear(true)
        }}
        onIntersectionExit={({ other }) => {
          if (other.rigidBody?.userData?.isPlayer) setNear(false)
        }}
      >
        <mesh visible={false}><boxGeometry args={[2.5, 2, 2.5]} /></mesh>
      </RigidBody>

      {/* Chest body */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh>
          <boxGeometry args={[0.9, 0.55, 0.65]} />
          <meshStandardMaterial
            color={opened ? '#1a2a0a' : '#1e1000'}
            emissive={glowColor}
            emissiveIntensity={opened ? 0.2 : 0}
            roughness={0.5} metalness={0.5}
          />
        </mesh>
      </RigidBody>

      {/* Lid */}
      <group position={[0, 0.275, -0.325]} ref={lidRef}>
        <mesh position={[0, 0.14, 0.325]}>
          <boxGeometry args={[0.9, 0.28, 0.65]} />
          <meshStandardMaterial
            ref={glowRef}
            color={opened ? '#1a2a0a' : '#1e1000'}
            emissive={glowColor}
            emissiveIntensity={near && !opened ? 2.5 : opened ? 0.2 : 0}
            roughness={0.4} metalness={0.6}
          />
        </mesh>
      </group>

      {/* Lock clasp */}
      <mesh position={[0, 0, 0.335]}>
        <boxGeometry args={[0.14, 0.14, 0.02]} />
        <meshStandardMaterial
          color={opened ? '#333' : '#ffcc00'}
          emissive={opened ? '#000' : '#ffcc00'}
          emissiveIntensity={opened ? 0 : 3}
          metalness={0.9}
        />
      </mesh>

      {/* Edge accent strips */}
      <mesh position={[0, 0.02, 0.34]}>
        <boxGeometry args={[0.9, 0.04, 0.01]} />
        <meshStandardMaterial
          color={glowColor} emissive={glowColor}
          emissiveIntensity={near && !opened ? 4 : 1}
        />
      </mesh>
      <mesh position={[0, 0.52, 0.34]}>
        <boxGeometry args={[0.9, 0.04, 0.01]} />
        <meshStandardMaterial
          color={glowColor} emissive={glowColor}
          emissiveIntensity={near && !opened ? 4 : 1}
        />
      </mesh>
    </group>
  )
}
