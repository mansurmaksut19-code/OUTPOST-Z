import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export function BulletTracer({ from, to, color = '#ffff00', onDone }) {
  const groupRef = useRef()
  const elapsed = useRef(0)
  const DURATION = 0.35 // seconds visible

  const { mid, length, quaternion } = useMemo(() => {
    const s = new THREE.Vector3(...from)
    const e = new THREE.Vector3(...to)
    const length = s.distanceTo(e)
    const mid = s.clone().lerp(e, 0.5)
    const dir = e.clone().sub(s).normalize()
    const quaternion = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0), dir
    )
    return { mid, length, quaternion }
  }, [from, to])

  useFrame((_, delta) => {
    elapsed.current += delta
    if (groupRef.current) {
      const fade = Math.max(0, 1 - elapsed.current / DURATION)
      groupRef.current.children.forEach(c => {
        if (c.material) c.material.opacity = fade
      })
    }
    if (elapsed.current >= DURATION) onDone?.()
  })

  return (
    <group ref={groupRef} position={mid.toArray()} quaternion={quaternion}>
      {/* Glow shell */}
      <mesh>
        <cylinderGeometry args={[0.05, 0.05, length, 4]} />
        <meshStandardMaterial
          color={color} emissive={color} emissiveIntensity={5}
          transparent opacity={0.5} depthWrite={false}
        />
      </mesh>
      {/* Bright core */}
      <mesh>
        <cylinderGeometry args={[0.012, 0.012, length, 4]} />
        <meshStandardMaterial
          color="#ffffff" emissive="#ffffff" emissiveIntensity={18}
          transparent opacity={1} depthWrite={false}
        />
      </mesh>
    </group>
  )
}
