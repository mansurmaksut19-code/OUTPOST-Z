import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody } from '@react-three/rapier'
import * as THREE from 'three'

const FOLLOW_DIST = 5
const ALLY_SPEED = 5
const SEARCH_RADIUS = 18
const FIRE_RATE = 1200

function AllyModel({ color = '#0044ff' }) {
  const dark = '#1a1a2e'
  const metal = '#2d3436'
  const plastic = '#0d0d0d'

  return (
    <group>
      <mesh position={[-0.17, 0.48, 0]}><boxGeometry args={[0.22, 0.58, 0.22]} /><meshStandardMaterial color={plastic} /></mesh>
      <mesh position={[0.17, 0.48, 0]}><boxGeometry args={[0.22, 0.58, 0.22]} /><meshStandardMaterial color={plastic} /></mesh>
      <mesh position={[-0.17, 0.48, 0.12]}><boxGeometry args={[0.04, 0.46, 0.02]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} /></mesh>
      <mesh position={[0.17, 0.48, 0.12]}><boxGeometry args={[0.04, 0.46, 0.02]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} /></mesh>
      <mesh position={[0, 1.08, 0]}><boxGeometry args={[0.58, 0.54, 0.3]} /><meshStandardMaterial color={metal} roughness={0.4} metalness={0.6} /></mesh>
      <mesh position={[-0.14, 1.18, 0.16]}><boxGeometry args={[0.055, 0.28, 0.02]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={3} /></mesh>
      <mesh position={[0.14, 1.18, 0.16]}><boxGeometry args={[0.055, 0.28, 0.02]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={3} /></mesh>
      <mesh position={[-0.4, 1.18, 0]}><boxGeometry args={[0.2, 0.2, 0.26]} /><meshStandardMaterial color={dark} /></mesh>
      <mesh position={[0.4, 1.18, 0]}><boxGeometry args={[0.2, 0.2, 0.26]} /><meshStandardMaterial color={dark} /></mesh>
      <mesh position={[-0.4, 0.76, 0]}><boxGeometry args={[0.17, 0.4, 0.17]} /><meshStandardMaterial color={plastic} /></mesh>
      <mesh position={[0.4, 0.76, 0]}><boxGeometry args={[0.17, 0.4, 0.17]} /><meshStandardMaterial color={plastic} /></mesh>
      <mesh position={[0, 1.42, 0]}><boxGeometry args={[0.15, 0.1, 0.15]} /><meshStandardMaterial color={plastic} /></mesh>
      <mesh position={[0, 1.62, 0]}><boxGeometry args={[0.36, 0.34, 0.34]} /><meshStandardMaterial color={metal} roughness={0.3} metalness={0.7} /></mesh>
      <mesh position={[0, 1.62, 0.18]}><boxGeometry args={[0.26, 0.13, 0.02]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={4} transparent opacity={0.88} /></mesh>
      {/* Antennas */}
      <mesh position={[-0.11, 1.98, 0]}><boxGeometry args={[0.03, 0.2, 0.03]} /><meshStandardMaterial color={metal} /></mesh>
      <mesh position={[-0.11, 2.09, 0]}><sphereGeometry args={[0.03, 4, 4]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={5} /></mesh>
      <mesh position={[0.11, 1.95, 0]}><boxGeometry args={[0.03, 0.16, 0.03]} /><meshStandardMaterial color={metal} /></mesh>
      <mesh position={[0.11, 2.04, 0]}><sphereGeometry args={[0.025, 4, 4]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={5} /></mesh>
    </group>
  )
}

export function AllyBot({ startPos, playerRef, enemyRefs }) {
  const rigidRef = useRef()
  const groupRef = useRef()
  const lastShot = useRef(0)
  const [tracers, setTracers] = useState([])

  useFrame((_, delta) => {
    if (!rigidRef.current || !playerRef?.current) return
    const pos = rigidRef.current.translation()
    const target = playerRef.current.translation()
    const dx = target.x - pos.x
    const dz = target.z - pos.z
    const dist = Math.sqrt(dx * dx + dz * dz)

    let moveX = 0, moveZ = 0
    if (dist > FOLLOW_DIST) {
      moveX = (dx / dist) * ALLY_SPEED
      moveZ = (dz / dist) * ALLY_SPEED
    }

    rigidRef.current.setLinvel({ x: moveX, y: rigidRef.current.linvel().y, z: moveZ }, true)

    if (groupRef.current) {
      groupRef.current.position.set(pos.x, pos.y - 0.85, pos.z)
    }

    // Find nearest enemy and shoot
    const now = Date.now()
    if (now - lastShot.current > FIRE_RATE && enemyRefs) {
      let nearest = null
      let minDist = SEARCH_RADIUS
      for (const ref of enemyRefs) {
        if (!ref?.current) continue
        const ep = ref.current.translation?.()
        if (!ep) continue
        const ed = Math.sqrt((ep.x - pos.x) ** 2 + (ep.z - pos.z) ** 2)
        if (ed < minDist) { minDist = ed; nearest = ep }
      }
      if (nearest) {
        lastShot.current = now
        const tid = now
        setTracers((prev) => [
          ...prev,
          { id: tid, from: [pos.x, pos.y + 1.2, pos.z], to: [nearest.x, nearest.y + 1, nearest.z] },
        ])
        setTimeout(() => setTracers((p) => p.filter((t) => t.id !== tid)), 140)
      }
    }
  })

  return (
    <>
      <RigidBody ref={rigidRef} type="dynamic" position={startPos} colliders="capsule"
        enabledRotations={[false, false, false]} linearDamping={5} mass={60}
        userData={{ isAlly: true }}>
        <mesh visible={false}><capsuleGeometry args={[0.35, 0.8, 4, 8]} /></mesh>
      </RigidBody>

      <group ref={groupRef} position={startPos}>
        <AllyModel color="#0044ff" />
      </group>

      {tracers.map((t) => {
        const s = new THREE.Vector3(...t.from)
        const e = new THREE.Vector3(...t.to)
        const mid = s.clone().lerp(e, 0.5)
        const len = s.distanceTo(e)
        const dir = e.clone().sub(s).normalize()
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
        return (
          <group key={t.id} position={mid.toArray()} quaternion={q}>
            <mesh>
              <cylinderGeometry args={[0.012, 0.012, len, 4]} />
              <meshStandardMaterial color="#4488ff" emissive="#4488ff" emissiveIntensity={6} transparent opacity={0.85} />
            </mesh>
          </group>
        )
      })}
    </>
  )
}
