import { Box, Plane } from '@react-three/drei'
import { CuboidCollider, RigidBody } from '@react-three/rapier'

function FixedBox({ position, scale, color, emissive, emissiveIntensity = 0 }) {
  return (
    <RigidBody type="fixed" colliders="cuboid">
      <Box position={position} args={scale} castShadow receiveShadow>
        <meshStandardMaterial
          color={color}
          emissive={emissive || color}
          emissiveIntensity={emissiveIntensity}
          roughness={0.75}
          metalness={0.05}
        />
      </Box>
    </RigidBody>
  )
}

function Helicopter() {
  return (
    <group position={[0, 0.45, 40]}>
      <FixedBox position={[0, 0.45, 0]} scale={[4, 0.7, 1.4]} color="#101820" />
      <FixedBox position={[2.4, 0.55, 0]} scale={[2.6, 0.25, 0.25]} color="#151515" />
      <FixedBox position={[0, 1.1, 0]} scale={[6, 0.08, 0.22]} color="#090909" />
      <FixedBox position={[0, 0.1, -0.9]} scale={[2.8, 0.12, 0.12]} color="#0a0a0a" />
      <FixedBox position={[0, 0.1, 0.9]} scale={[2.8, 0.12, 0.12]} color="#0a0a0a" />
    </group>
  )
}

function Helipad() {
  return (
    <group>
      <FixedBox position={[0, 0.1, 40]} scale={[18, 0.2, 18]} color="#15171a" />
      <FixedBox position={[0, 0.24, 40]} scale={[1, 0.04, 8]} color="#e8e8e8" />
      <FixedBox position={[-2.4, 0.25, 40]} scale={[0.7, 0.04, 7]} color="#e8e8e8" />
      <FixedBox position={[2.4, 0.25, 40]} scale={[0.7, 0.04, 7]} color="#e8e8e8" />
      <Helicopter />
    </group>
  )
}

function Base() {
  return (
    <group>
      <pointLight position={[0, 3, 23]} color="#ff7a1a" intensity={2.5} distance={18} />
      <FixedBox position={[0, 0.2, 25]} scale={[18, 0.4, 14]} color="#1b2024" />
      <FixedBox position={[-9, 3, 25]} scale={[1, 6, 14]} color="#303840" />
      <FixedBox position={[9, 3, 25]} scale={[1, 6, 14]} color="#303840" />
      <FixedBox position={[0, 3, 32]} scale={[18, 6, 1]} color="#303840" />
      <FixedBox position={[0, 6.4, 25]} scale={[18, 0.8, 14]} color="#252c33" />
      <FixedBox position={[0, 1.1, 31.4]} scale={[5, 1.8, 0.4]} color="#ff7a1a" emissive="#ff7a1a" emissiveIntensity={0.5} />
    </group>
  )
}

function Killzone() {
  const cover = [
    [-14, 0.75, -5, 4, 1.5, 3],
    [-6, 1, 3, 3, 2, 3],
    [7, 0.75, -8, 5, 1.5, 2],
    [15, 1.25, 4, 3, 2.5, 4],
    [-17, 0.6, 10, 2.5, 1.2, 5],
    [3, 0.75, 12, 4, 1.5, 2.5],
    [12, 0.6, 16, 6, 1.2, 2],
    [-3, 1.25, -15, 2.5, 2.5, 2.5],
  ]

  return (
    <group>
      {cover.map(([x, y, z, sx, sy, sz], index) => (
        <FixedBox
          key={`${x}-${z}`}
          position={[x, y, z]}
          scale={[sx, sy, sz]}
          color={index % 2 === 0 ? '#3a352d' : '#26323a'}
        />
      ))}
    </group>
  )
}

function BoundaryWalls() {
  return (
    <>
      <FixedBox position={[0, 3, -50]} scale={[100, 6, 2]} color="#141414" />
      <FixedBox position={[0, 3, 50]} scale={[100, 6, 2]} color="#141414" />
      <FixedBox position={[-50, 3, 0]} scale={[2, 6, 100]} color="#141414" />
      <FixedBox position={[50, 3, 0]} scale={[2, 6, 100]} color="#141414" />
    </>
  )
}

export default function Map() {
  return (
    <group>
      <RigidBody type="fixed" colliders={false}>
        <Plane args={[100, 100]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <meshStandardMaterial color="#222" roughness={0.9} />
        </Plane>
        <CuboidCollider args={[50, 0.1, 50]} position={[0, -0.1, 0]} />
      </RigidBody>

      <BoundaryWalls />
      <Helipad />
      <Base />
      <Killzone />
    </group>
  )
}
