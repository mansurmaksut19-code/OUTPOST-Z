import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export function DeathParticles({ position, color = '#ff2200', count = 14, onDone }) {
  const groupRef = useRef()
  const elapsed = useRef(0)
  const done = useRef(false)

  const particles = useRef(
    Array.from({ length: count }, () => ({
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 10,
        Math.random() * 8 + 2,
        (Math.random() - 0.5) * 10
      ),
      pos: new THREE.Vector3(0, 0, 0),
      rot: Math.random() * Math.PI * 2,
      size: 0.08 + Math.random() * 0.18,
    }))
  )

  useFrame((_, delta) => {
    if (done.current || !groupRef.current) return
    elapsed.current += delta

    const children = groupRef.current.children
    particles.current.forEach((p, i) => {
      if (!children[i]) return
      p.vel.y -= 12 * delta
      p.pos.addScaledVector(p.vel, delta)
      p.rot += delta * 6
      children[i].position.copy(p.pos)
      children[i].rotation.x = p.rot
      children[i].rotation.z = p.rot * 0.7
      const fade = Math.max(0, 1 - elapsed.current / 1.2)
      if (children[i].material) children[i].material.opacity = fade
    })

    if (elapsed.current > 1.3 && !done.current) {
      done.current = true
      onDone?.()
    }
  })

  return (
    <group ref={groupRef} position={position}>
      {particles.current.map((p, i) => (
        <mesh key={i}>
          <boxGeometry args={[p.size, p.size, p.size]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={4}
            transparent
            opacity={1}
            depthWrite={false}
          />
        </mesh>
      ))}
      <pointLight color={color} intensity={8} distance={6} decay={2} />
    </group>
  )
}
