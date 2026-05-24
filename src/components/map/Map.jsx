import { RigidBody } from '@react-three/rapier'

/* ── helper: static box with collider ────────────────────────── */
function Box({ pos, size, color, emissive, emissiveIntensity = 0, roughness = 0.8, metalness = 0 }) {
  return (
    <RigidBody type="fixed" colliders="cuboid">
      <mesh position={pos}>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} roughness={roughness} metalness={metalness}
          emissive={emissive ?? color} emissiveIntensity={emissive ? emissiveIntensity : 0} />
      </mesh>
    </RigidBody>
  )
}

/* ── static decoration (no collider) ─────────────────────────── */
function Deco({ pos, size, color, emissive, emissiveIntensity = 0, rotation = [0,0,0] }) {
  return (
    <mesh position={pos} rotation={rotation}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color}
        emissive={emissive ?? color} emissiveIntensity={emissive ? emissiveIntensity : 0} />
    </mesh>
  )
}

export function Map() {
  return (
    <group>
      {/* ── GROUND ─────────────────────────────────────── */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, -0.5, 0]}>
          <boxGeometry args={[160, 1, 160]} />
          <meshStandardMaterial color="#2a2a22" roughness={0.95} />
        </mesh>
      </RigidBody>

      {/* Road markings */}
      {[-30,-20,-10,0,10,20,30].map((z,i) => (
        <Deco key={i} pos={[0, 0.01, z]} size={[1.5, 0.01, 4]} color="#555533" />
      ))}
      {[-30,-20,-10,0,10,20,30].map((x,i) => (
        <Deco key={i+10} pos={[x, 0.01, -20]} size={[4, 0.01, 1.5]} color="#555533" />
      ))}

      {/* ── OUTER BOUNDARY WALLS ───────────────────────── */}
      <Box pos={[0,  3, -55]}  size={[110, 6, 1]} color="#1a1a14" />
      <Box pos={[0,  3,  55]}  size={[110, 6, 1]} color="#1a1a14" />
      <Box pos={[-55, 3,  0]}  size={[1, 6, 110]} color="#1a1a14" />
      <Box pos={[ 55, 3,  0]}  size={[1, 6, 110]} color="#1a1a14" />

      {/* ── SAFE ZONE — player starts here (0,0,10) ─── */}
      {/* Sandbag barricade ring */}
      {[
        [-6, 0.5, 18, 12, 1, 0.6],
        [-6, 0.5,  2, 12, 1, 0.6],
        [-12, 0.5, 10, 0.6, 1, 16],
        [ 0, 0.5, 10, 0.6, 1, 16],
      ].map(([x,y,z,w,h,d], i) => (
        <Box key={i} pos={[x,y,z]} size={[w,h,d]} color="#5a4a30" roughness={1} />
      ))}
      {/* Safe zone floor marking */}
      <Deco pos={[-6, 0.01, 10]} size={[12, 0.01, 16]} color="#333322" />
      {/* Ammo crates near spawn */}
      <Box pos={[-10, 0.5, 12]} size={[1.2,1,1.2]} color="#3a4a2a" roughness={0.8} />
      <Box pos={[-10, 0.5,  8]} size={[1.2,1,1.2]} color="#3a4a2a" roughness={0.8} />
      <Box pos={[ -2, 0.5, 17]} size={[1.2,1,1.2]} color="#3a4a2a" roughness={0.8} />

      {/* ── RUINED BUILDINGS ───────────────────────────── */}
      {/* Building NW — partial walls */}
      <Box pos={[-25, 4,  5]} size={[10, 8, 0.6]} color="#3a3028" />
      <Box pos={[-30, 4,  0]} size={[0.6, 8, 10]} color="#3a3028" />
      <Box pos={[-25, 4, -5]} size={[8,  8, 0.6]} color="#3a3028" />
      {/* rubble NW */}
      <Box pos={[-22, 0.5,  2]} size={[3,1,2]}  color="#2e2820" />
      <Box pos={[-28, 0.5, -2]} size={[2,1.5,3]} color="#2e2820" />

      {/* Building NE */}
      <Box pos={[22, 4,  5]} size={[10, 8, 0.6]} color="#302830" />
      <Box pos={[27, 4,  0]} size={[0.6, 8, 10]} color="#302830" />
      <Box pos={[22, 4, -5]} size={[8,  8, 0.6]} color="#302830" />
      <Box pos={[24, 0.5, 2]}  size={[3,1,2]}  color="#282028" />

      {/* Building far west */}
      <Box pos={[-30, 5, -20]} size={[12, 10, 0.6]} color="#282820" />
      <Box pos={[-36, 5, -20]} size={[0.6, 10, 14]} color="#282820" />
      <Box pos={[-30, 2, -28]} size={[12, 4,  0.6]} color="#282820" />

      {/* Building far east */}
      <Box pos={[28, 5, -22]} size={[10, 10, 0.6]} color="#282828" />
      <Box pos={[33, 5, -22]} size={[0.6, 10, 14]} color="#282828" />
      <Box pos={[28, 2, -30]} size={[10, 4,  0.6]} color="#282828" />

      {/* Building center-south */}
      <Box pos={[0, 6, -35]} size={[14, 12, 0.6]} color="#2a2a20" />
      <Box pos={[-7, 6, -35]} size={[0.6, 12, 10]} color="#2a2a20" />
      <Box pos={[ 7, 6, -35]} size={[0.6, 12, 10]} color="#2a2a20" />

      {/* ── COVER OBJECTS ──────────────────────────────── */}
      {/* Concrete barriers */}
      {[
        [-5, 0.6, -8,  4, 1.2, 0.6],
        [ 5, 0.6, -8,  4, 1.2, 0.6],
        [-12, 0.6, -15, 0.6, 1.2, 4],
        [ 12, 0.6, -15, 0.6, 1.2, 4],
        [-3,  0.6, -22, 6, 1.2, 0.6],
        [ 8,  0.6, -22, 0.6, 1.2, 4],
        [-8,  0.6, -30, 5, 1.2, 0.6],
        [ 0,  0.6, -30, 0.6, 1.2, 5],
        [15,  0.6, -10, 4, 1.2, 0.6],
        [-15, 0.6, -10, 4, 1.2, 0.6],
      ].map(([x,y,z,w,h,d], i) => (
        <Box key={`bar${i}`} pos={[x,y,z]} size={[w,h,d]} color="#4a4840" roughness={0.9} />
      ))}

      {/* Burned cars — flat boxes */}
      {[
        [-10, 0.5, -5,  4, 1, 2],
        [ 14, 0.5,  0,  4, 1, 2],
        [-18, 0.5, -18, 4, 1, 2],
        [ 18, 0.5, -25, 2, 1, 4],
        [  3, 0.5, -40, 4, 1, 2],
      ].map(([x,y,z,w,h,d], i) => (
        <Box key={`car${i}`} pos={[x,y,z]} size={[w,h,d]}
          color="#1a1208" roughness={1} />
      ))}
      {/* Car emissive glow (fire remnants) */}
      <Deco pos={[-10,1.1,-5]}  size={[1,0.05,0.5]} color="#ff4400" emissive="#ff4400" emissiveIntensity={3} />
      <Deco pos={[14, 1.1, 0]}  size={[1,0.05,0.5]} color="#ff4400" emissive="#ff4400" emissiveIntensity={3} />

      {/* Dumpsters */}
      <Box pos={[-4, 0.6, -5]}  size={[1.5, 1.2, 0.8]} color="#1a2a1a" metalness={0.5} roughness={0.7} />
      <Box pos={[ 4, 0.6, -12]} size={[1.5, 1.2, 0.8]} color="#1a1a2a" metalness={0.5} roughness={0.7} />

      {/* Rubble piles */}
      <Box pos={[-20, 0.4, -5]}  size={[3,0.8,3]} color="#2e2820" roughness={1} />
      <Box pos={[20,  0.4, -15]} size={[3,0.8,3]} color="#2e2820" roughness={1} />
      <Box pos={[0,   0.4, -45]} size={[5,0.8,4]} color="#2e2820" roughness={1} />

      {/* ── STREET LIGHTS ──────────────────────────────── */}
      {[
        [-20, 0, 0], [20, 0, 0],
        [-20, 0,-20], [20, 0,-20],
        [-20, 0,-40], [20, 0,-40],
        [0,   0,-10], [0, 0,-30],
      ].map(([x,y,z], i) => (
        <group key={`lamp${i}`} position={[x,y,z]}>
          <Box pos={[0,3,0]}  size={[0.2,6,0.2]} color="#222" />
          <Deco pos={[0,6.1,0]} size={[0.6,0.1,0.6]}
            color="#ffcc44" emissive="#ffcc44" emissiveIntensity={6} />
        </group>
      ))}

      {/* ── RED DANGER LIGHTS on walls ─────────────────── */}
      <Deco pos={[0, 5.5, -54.5]} size={[8,0.2,0.1]} color="#ff2200" emissive="#ff2200" emissiveIntensity={3} />
      <Deco pos={[0, 5.5,  54.5]} size={[8,0.2,0.1]} color="#ff2200" emissive="#ff2200" emissiveIntensity={3} />
    </group>
  )
}
