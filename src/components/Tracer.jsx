import { useMemo } from 'react'
import * as THREE from 'three'

export default function Tracer({ from, to, color = '#00ffff' }) {
  const { points, length } = useMemo(() => {
    const start = new THREE.Vector3(...from)
    const end = new THREE.Vector3(...to)
    const length = start.distanceTo(end)
    const points = [start, end]
    return { points, length }
  }, [from, to])

  const midpoint = useMemo(() => {
    const s = new THREE.Vector3(...from)
    const e = new THREE.Vector3(...to)
    return s.lerp(e, 0.5).toArray()
  }, [from, to])

  const dir = useMemo(() => {
    const s = new THREE.Vector3(...from)
    const e = new THREE.Vector3(...to)
    return e.clone().sub(s).normalize()
  }, [from, to])

  const quaternion = useMemo(() => {
    const axis = new THREE.Vector3(0, 1, 0)
    return new THREE.Quaternion().setFromUnitVectors(axis, dir)
  }, [dir])

  return (
    <group position={midpoint} quaternion={quaternion}>
      <mesh>
        <cylinderGeometry args={[0.012, 0.012, length, 4]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={6}
          transparent
          opacity={0.9}
        />
      </mesh>
      {/* Core bright streak */}
      <mesh>
        <cylinderGeometry args={[0.004, 0.004, length, 4]} />
        <meshStandardMaterial
          color={'#ffffff'}
          emissive={'#ffffff'}
          emissiveIntensity={10}
          transparent
          opacity={0.8}
        />
      </mesh>
      <pointLight color={color} intensity={2} distance={5} decay={2} />
    </group>
  )
}
