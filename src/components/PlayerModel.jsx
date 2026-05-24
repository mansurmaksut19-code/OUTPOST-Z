import { useRef } from 'react'

// Low-poly cyberpunk soldier model (used by player shadow & ally with color variant)
export default function SoldierModel({ neonColor = '#00ffff', showAntenna = false, scale = 1 }) {
  const dark = '#1a1a2e'
  const metal = '#2d3436'
  const plastic = '#0d0d0d'
  const emissive = neonColor

  return (
    <group scale={[scale, scale, scale]}>
      {/* Legs */}
      <mesh position={[-0.18, 0.5, 0]}>
        <boxGeometry args={[0.22, 0.6, 0.22]} />
        <meshStandardMaterial color={plastic} />
      </mesh>
      <mesh position={[0.18, 0.5, 0]}>
        <boxGeometry args={[0.22, 0.6, 0.22]} />
        <meshStandardMaterial color={plastic} />
      </mesh>

      {/* Leg neon strips */}
      <mesh position={[-0.18, 0.5, 0.12]}>
        <boxGeometry args={[0.04, 0.5, 0.02]} />
        <meshStandardMaterial color={emissive} emissive={emissive} emissiveIntensity={2} />
      </mesh>
      <mesh position={[0.18, 0.5, 0.12]}>
        <boxGeometry args={[0.04, 0.5, 0.02]} />
        <meshStandardMaterial color={emissive} emissive={emissive} emissiveIntensity={2} />
      </mesh>

      {/* Torso - tactical vest */}
      <mesh position={[0, 1.1, 0]}>
        <boxGeometry args={[0.6, 0.55, 0.32]} />
        <meshStandardMaterial color={metal} roughness={0.4} metalness={0.6} />
      </mesh>

      {/* Chest neon strips */}
      <mesh position={[-0.15, 1.2, 0.17]}>
        <boxGeometry args={[0.06, 0.3, 0.02]} />
        <meshStandardMaterial color={emissive} emissive={emissive} emissiveIntensity={3} />
      </mesh>
      <mesh position={[0.15, 1.2, 0.17]}>
        <boxGeometry args={[0.06, 0.3, 0.02]} />
        <meshStandardMaterial color={emissive} emissive={emissive} emissiveIntensity={3} />
      </mesh>

      {/* Shoulders */}
      <mesh position={[-0.42, 1.2, 0]}>
        <boxGeometry args={[0.22, 0.22, 0.28]} />
        <meshStandardMaterial color={dark} roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position={[0.42, 1.2, 0]}>
        <boxGeometry args={[0.22, 0.22, 0.28]} />
        <meshStandardMaterial color={dark} roughness={0.5} metalness={0.5} />
      </mesh>

      {/* Shoulder neon */}
      <mesh position={[-0.42, 1.28, 0.15]}>
        <boxGeometry args={[0.2, 0.04, 0.02]} />
        <meshStandardMaterial color={emissive} emissive={emissive} emissiveIntensity={2} />
      </mesh>
      <mesh position={[0.42, 1.28, 0.15]}>
        <boxGeometry args={[0.2, 0.04, 0.02]} />
        <meshStandardMaterial color={emissive} emissive={emissive} emissiveIntensity={2} />
      </mesh>

      {/* Arms */}
      <mesh position={[-0.42, 0.78, 0]}>
        <boxGeometry args={[0.18, 0.42, 0.18]} />
        <meshStandardMaterial color={plastic} />
      </mesh>
      <mesh position={[0.42, 0.78, 0]}>
        <boxGeometry args={[0.18, 0.42, 0.18]} />
        <meshStandardMaterial color={plastic} />
      </mesh>

      {/* Neck */}
      <mesh position={[0, 1.44, 0]}>
        <boxGeometry args={[0.16, 0.1, 0.16]} />
        <meshStandardMaterial color={plastic} />
      </mesh>

      {/* Head / Helmet */}
      <mesh position={[0, 1.65, 0]}>
        <boxGeometry args={[0.38, 0.36, 0.36]} />
        <meshStandardMaterial color={metal} roughness={0.3} metalness={0.7} />
      </mesh>

      {/* Visor */}
      <mesh position={[0, 1.65, 0.19]}>
        <boxGeometry args={[0.28, 0.14, 0.02]} />
        <meshStandardMaterial color={emissive} emissive={emissive} emissiveIntensity={4} transparent opacity={0.85} />
      </mesh>

      {/* Helmet side vents */}
      <mesh position={[-0.2, 1.65, 0]}>
        <boxGeometry args={[0.02, 0.28, 0.28]} />
        <meshStandardMaterial color={dark} />
      </mesh>
      <mesh position={[0.2, 1.65, 0]}>
        <boxGeometry args={[0.02, 0.28, 0.28]} />
        <meshStandardMaterial color={dark} />
      </mesh>

      {/* Energy backpack */}
      <mesh position={[0, 1.05, -0.25]}>
        <boxGeometry args={[0.4, 0.44, 0.2]} />
        <meshStandardMaterial color={dark} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.1, -0.36]}>
        <boxGeometry args={[0.1, 0.28, 0.02]} />
        <meshStandardMaterial color={emissive} emissive={emissive} emissiveIntensity={2.5} />
      </mesh>

      {/* Antenna (ally only) */}
      {showAntenna && (
        <>
          <mesh position={[-0.12, 2.0, 0]}>
            <boxGeometry args={[0.03, 0.22, 0.03]} />
            <meshStandardMaterial color={metal} />
          </mesh>
          <mesh position={[-0.12, 2.12, 0]}>
            <sphereGeometry args={[0.03, 4, 4]} />
            <meshStandardMaterial color={emissive} emissive={emissive} emissiveIntensity={5} />
          </mesh>
          <mesh position={[0.12, 2.0, 0]}>
            <boxGeometry args={[0.03, 0.18, 0.03]} />
            <meshStandardMaterial color={metal} />
          </mesh>
          <mesh position={[0.12, 2.09, 0]}>
            <sphereGeometry args={[0.025, 4, 4]} />
            <meshStandardMaterial color={emissive} emissive={emissive} emissiveIntensity={5} />
          </mesh>
        </>
      )}

      {/* Neon ambient point light */}
      <pointLight color={emissive} intensity={0.6} distance={2.5} decay={2} />
    </group>
  )
}
