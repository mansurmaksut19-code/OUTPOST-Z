import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGameStore } from '../store/gameStore'

function MuzzleFlash({ position, color }) {
  const ref = useRef()
  const elapsed = useRef(0)

  useFrame((_, delta) => {
    elapsed.current += delta
    if (ref.current) {
      const s = Math.max(0, 1 - elapsed.current * 10)
      ref.current.scale.setScalar(s)
    }
  })

  return (
    <group ref={ref} position={position}>
      <mesh>
        <octahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={10} transparent opacity={0.9} />
      </mesh>
      <pointLight color={color} intensity={5} distance={4} decay={2} />
    </group>
  )
}

function HitSpark({ position, color }) {
  const ref = useRef()
  const elapsed = useRef(0)

  useFrame((_, delta) => {
    elapsed.current += delta
    if (ref.current) {
      const s = Math.max(0, 1 - elapsed.current * 5)
      ref.current.scale.setScalar(s * 1.2)
    }
  })

  return (
    <group ref={ref} position={position}>
      <mesh>
        <octahedronGeometry args={[0.22, 1]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={8} transparent opacity={0.85} />
      </mesh>
      <pointLight color={color} intensity={3} distance={3} decay={2} />
    </group>
  )
}

export default function Effects() {
  const effects = useGameStore((s) => s.effects)

  return (
    <>
      {effects.map((fx) => {
        if (fx.type === 'muzzleflash') {
          return <MuzzleFlash key={fx.id} position={fx.position} color={fx.color} />
        }
        if (fx.type === 'hit') {
          return <HitSpark key={fx.id} position={fx.position} color={fx.color} />
        }
        return null
      })}
    </>
  )
}
