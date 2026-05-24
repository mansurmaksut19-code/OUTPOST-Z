import { useRef } from 'react';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from '../store/gameStore';

// Shared materials (Lambert = fast)
const MAT = {
  darkMetal:    <meshLambertMaterial color="#3a3a3a" />,
  metal:        <meshLambertMaterial color="#5a5a5a" />,
  concrete:     <meshLambertMaterial color="#444444" />,
  floor:        <meshLambertMaterial color="#2e2e34" />,
  floorDark:    <meshLambertMaterial color="#222228" />,
  wall:         <meshLambertMaterial color="#404050" />,
  wallDark:     <meshLambertMaterial color="#282830" />,
  rust:         <meshLambertMaterial color="#6a3a1a" />,
  crate:        <meshLambertMaterial color="#4a4230" />,
  barrel:       <meshLambertMaterial color="#2a4a2a" />,
  barrelRed:    <meshLambertMaterial color="#4a1a1a" />,
  helipad:      <meshLambertMaterial color="#ffaa00" emissive="#ffaa00" emissiveIntensity={0.8} />,
  redNeon:      <meshLambertMaterial color="#ff0040" emissive="#ff0040" emissiveIntensity={2} />,
  blueNeon:     <meshLambertMaterial color="#00aaff" emissive="#00aaff" emissiveIntensity={2} />,
  cyanNeon:     <meshLambertMaterial color="#00ffcc" emissive="#00ffcc" emissiveIntensity={2} />,
  reactorCore:  <meshLambertMaterial color="#00ccff" emissive="#00ccff" emissiveIntensity={3} />,
  darkRock:     <meshLambertMaterial color="#1a1a22" />,
  blackMetal:   <meshLambertMaterial color="#1a1a1a" />,
};

function Box({ pos, size, mat }) {
  return (
    <mesh position={pos} receiveShadow>
      <boxGeometry args={size} />
      {mat}
    </mesh>
  );
}

function Cyl({ pos, args, mat, rot }) {
  return (
    <mesh position={pos} rotation={rot || [0,0,0]}>
      <cylinderGeometry args={args} />
      {mat}
    </mesh>
  );
}

// Static collider floor/wall helper
function StaticBox({ pos, size, mat }) {
  return (
    <RigidBody type="fixed" colliders="cuboid">
      <mesh position={pos}>
        <boxGeometry args={size} />
        {mat}
      </mesh>
    </RigidBody>
  );
}

// ---- ZONE 1: HELIPAD ----
function Zone1() {
  return (
    <group>
      {/* Main platform */}
      <StaticBox pos={[0, -0.25, -55]} size={[40, 0.5, 40]} mat={MAT.floor} />
      {/* H marking */}
      <Box pos={[0, 0.06, -55]} size={[1.5, 0.1, 8]} mat={MAT.helipad} />
      <Box pos={[0, 0.06, -55]} size={[6, 0.1, 1.5]} mat={MAT.helipad} />
      {/* Perimeter fence */}
      {[-19, 19].map(x => (
        <StaticBox key={x} pos={[x, 0.8, -55]} size={[0.3, 1.8, 40]} mat={MAT.darkMetal} />
      ))}
      {[-74, -36].map(z => (
        <StaticBox key={z} pos={[0, 0.8, z]} size={[40, 1.8, 0.3]} mat={MAT.darkMetal} />
      ))}
      {/* Spotlights */}
      {[[-16, -70], [16, -70], [-16, -40], [16, -40]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Box pos={[0, 1, 0]} size={[0.4, 2, 0.4]} mat={MAT.metal} />
          <Box pos={[0, 2.1, 0.2]} size={[0.6, 0.4, 0.5]} mat={MAT.darkMetal} />
        </group>
      ))}
      {/* Cargo containers */}
      {[[-12, -60], [10, -50], [-8, -48]].map(([x, z], i) => (
        <StaticBox key={i} pos={[x, 1.2, z]} size={[5, 2.5, 2]} mat={MAT.crate} />
      ))}
      {/* Red warning lamps */}
      {[[-18, -55], [18, -55], [0, -73], [0, -37]].map(([x, z], i) => (
        <Box key={i} pos={[x, 1.5, z]} size={[0.25, 0.25, 0.25]} mat={MAT.redNeon} />
      ))}
    </group>
  );
}

// ---- BRIDGE ----
function Bridge() {
  return (
    <group>
      <StaticBox pos={[0, -0.25, -25]} size={[10, 0.5, 20]} mat={MAT.darkMetal} />
      {[-4.5, 4.5].map(x => (
        <StaticBox key={x} pos={[x, 0.6, -25]} size={[0.3, 1.5, 20]} mat={MAT.metal} />
      ))}
      {/* Neon strips on bridge */}
      {[-20, -15, -10].map(z => (
        <Box key={z} pos={[0, 0.1, z]} size={[8, 0.05, 0.3]} mat={MAT.cyanNeon} />
      ))}
    </group>
  );
}

// ---- ZONE 2: MAIN FACILITY ----
function Zone2() {
  const fx = 0, fz = 0;
  return (
    <group>
      {/* Floor */}
      <StaticBox pos={[fx, -0.25, fz]} size={[80, 0.5, 40]} mat={MAT.floor} />
      {/* Outer walls */}
      <StaticBox pos={[fx - 39, 3, fz]} size={[0.5, 6, 40]} mat={MAT.wall} />
      <StaticBox pos={[fx + 39, 3, fz]} size={[0.5, 6, 40]} mat={MAT.wall} />
      <StaticBox pos={[fx, 3, fz - 19]} size={[80, 6, 0.5]} mat={MAT.wall} />
      <StaticBox pos={[fx, 3, fz + 19]} size={[80, 6, 0.5]} mat={MAT.wall} />
      {/* Ceiling */}
      <Box pos={[fx, 6.1, fz]} size={[80, 0.3, 40]} mat={MAT.darkMetal} />
      {/* Interior dividers */}
      <StaticBox pos={[fx - 15, 2, fz]} size={[0.5, 4, 20]} mat={MAT.wallDark} />
      <StaticBox pos={[fx + 15, 2, fz - 5]} size={[0.5, 4, 14]} mat={MAT.wallDark} />
      {/* Crates scattered */}
      {[[-25, -8], [-22, 5], [5, -6], [20, 8], [30, -3]].map(([x, z], i) => (
        <StaticBox key={i} pos={[fx + x, 0.75, fz + z]} size={[1.5, 1.5, 1.5]} mat={MAT.crate} />
      ))}
      {/* Barrels */}
      {[[-30, 7], [25, -7], [35, 5]].map(([x, z], i) => (
        <StaticBox key={i} pos={[fx + x, 0.6, fz + z]} size={[1, 1.2, 1]} mat={MAT.barrel} />
      ))}
      {/* Reactor */}
      <Reactor pos={[fx + 30, 0, fz]} />
      {/* Neon strips on ceiling */}
      {[-3, 0, 3].map(z => (
        <Box key={z} pos={[fx, 5.9, fz + z]} size={[60, 0.1, 0.5]} mat={MAT.blueNeon} />
      ))}
    </group>
  );
}

function Reactor({ pos }) {
  return (
    <group position={pos}>
      <Cyl pos={[0, 1, 0]} args={[5, 6, 2, 8]} mat={MAT.darkMetal} />
      <Cyl pos={[0, 4.5, 0]} args={[2.5, 2.5, 5, 8]} mat={MAT.reactorCore} />
      <Cyl pos={[0, 7.2, 0]} args={[4, 3, 1, 8]} mat={MAT.darkMetal} />
    </group>
  );
}

// ---- ZONE 3: ARENA ----
function Zone3() {
  const ax = 0, az = 80;
  return (
    <group>
      <StaticBox pos={[ax, -0.25, az]} size={[150, 0.5, 150]} mat={MAT.floorDark} />
      {/* Perimeter walls (broken) */}
      {Array.from({ length: 8 }, (_, i) => {
        const t = i / 8;
        if (Math.random() > 0.65) return null;
        const h = 3 + Math.random() * 4;
        return (
          <StaticBox key={`w-n-${i}`} pos={[ax - 60 + i * 17, h/2, az - 74]} size={[12, h, 0.8]} mat={MAT.concrete} />
        );
      })}
      {Array.from({ length: 8 }, (_, i) => {
        if (i % 3 === 0) return null;
        const h = 3 + (i % 3);
        return (
          <StaticBox key={`w-s-${i}`} pos={[ax - 60 + i * 17, h/2, az + 74]} size={[12, h, 0.8]} mat={MAT.concrete} />
        );
      })}
      {/* Cover blocks */}
      {[[-30, 60], [25, 65], [-10, 90], [40, 100], [-45, 95], [0, 50]].map(([x, z], i) => {
        const h = 2 + (i % 2);
        return <StaticBox key={i} pos={[ax + x, h/2, z]} size={[6, h, 1.5]} mat={MAT.concrete} />;
      })}
      {/* Towers */}
      {[[-55, 30], [55, 30], [-55, 130], [55, 130]].map(([x, z], i) => (
        <group key={i}>
          <StaticBox pos={[ax + x, 3, z]} size={[6, 6, 6]} mat={MAT.darkMetal} />
          <StaticBox pos={[ax + x, 7.5, z]} size={[7, 3, 7]} mat={MAT.metal} />
          <Box pos={[ax + x, 9.5, z]} size={[0.2, 5, 0.2]} mat={MAT.blueNeon} />
        </group>
      ))}
      {/* Red neon signs */}
      {[[-40, 60], [40, 100]].map(([x, z], i) => (
        <Box key={i} pos={[ax + x, 4, z]} size={[6, 1.2, 0.1]} mat={MAT.redNeon} />
      ))}
    </group>
  );
}

// ---- ZONE 4: DARK SECTOR ----
function Zone4() {
  const dx = 0, dz = 200;
  return (
    <group>
      <StaticBox pos={[dx, -0.25, dz]} size={[120, 0.5, 80]} mat={MAT.darkRock} />
      {/* Outer walls */}
      {[-59, 59].map(x => (
        <StaticBox key={x} pos={[dx + x, 3, dz]} size={[0.5, 6, 80]} mat={MAT.wallDark} />
      ))}
      {/* Toxic barrels */}
      {[[-20, 190], [20, 195], [0, 210], [-35, 220], [30, 215]].map(([x, z], i) => (
        <StaticBox key={i} pos={[x, 0.6, z]} size={[1, 1.2, 1]} mat={MAT.barrelRed} />
      ))}
      {/* Portal pillars */}
      {Array.from({ length: 6 }, (_, i) => {
        const angle = (i / 6) * Math.PI * 2;
        const px = dx + Math.cos(angle) * 8;
        const pz = dz + 35 + Math.sin(angle) * 8;
        return (
          <StaticBox key={i} pos={[px, 4, pz]} size={[1.2, 8, 1.2]} mat={MAT.darkRock} />
        );
      })}
      {/* Boss spawn portal ground */}
      <Box pos={[dx, 0.05, dz + 35]} size={[12, 0.1, 12]} mat={MAT.redNeon} />
      {/* Cover walls */}
      {[[-30, 185], [30, 200], [-25, 225]].map(([x, z], i) => (
        <StaticBox key={i} pos={[x, 1.5, z]} size={[8, 3, 0.8]} mat={MAT.darkMetal} />
      ))}
    </group>
  );
}

function BaseEntryTrigger() {
  const missionState = useGameStore(s => s.missionState);
  const setMissionState = useGameStore(s => s.setMissionState);
  
  if (missionState !== 'HELIPAD_SAFE') return null;

  return (
    <CuboidCollider 
      args={[10, 5, 2]} 
      position={[0, 3, -15]} 
      sensor 
      onIntersectionEnter={() => {
        setMissionState('BASE_ENTRY_COUNTDOWN', 'Prepare for Defense');
      }}
    />
  );
}

function MainDoors() {
  const missionState = useGameStore(s => s.missionState);
  const isClosed = ['WAVE_DEFENSE', 'BOSS_FIGHT'].includes(missionState);
  
  if (!isClosed) return null;
  
  return <StaticBox pos={[0, 3, -16]} size={[12, 6, 1]} mat={MAT.metal} />;
}

// ---- FULL MAP ----
export function Map() {
  return (
    <group>
      {/* Global floor to prevent falling */}
      <StaticBox pos={[0, -2, 75]} size={[300, 0.5, 400]} mat={MAT.darkRock} />
      <Zone1 />
      <Bridge />
      <BaseEntryTrigger />
      <MainDoors />
      <Zone2 />
      <Zone3 />
      <Zone4 />
    </group>
  );
}
