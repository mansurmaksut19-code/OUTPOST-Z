import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from '../store/gameStore';

const tmpPos = new THREE.Vector3();

// Simple helicopter mesh
function HelicopterModel() {
  return (
    <group>
      {/* Body */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[2, 1.2, 5]} />
        <meshLambertMaterial color="#334433" />
      </mesh>
      {/* Cockpit */}
      <mesh position={[0, 0.3, 2.2]}>
        <boxGeometry args={[1.6, 0.9, 1.5]} />
        <meshLambertMaterial color="#223322" transparent opacity={0.8} />
      </mesh>
      {/* Tail */}
      <mesh position={[0, 0.3, -3.5]}>
        <boxGeometry args={[0.5, 0.5, 2]} />
        <meshLambertMaterial color="#334433" />
      </mesh>
      {/* Tail rotor */}
      <mesh position={[0.5, 0.5, -4.3]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.08, 1.5, 0.12]} />
        <meshLambertMaterial color="#222" />
      </mesh>
      {/* Main rotor - static, spinning handled in useFrame */}
      <mesh position={[0, 0.9, 0]}>
        <boxGeometry args={[6, 0.08, 0.15]} />
        <meshLambertMaterial color="#111" />
      </mesh>
      {/* Nav lights */}
      <mesh position={[-1.1, 0, 2.5]}>
        <boxGeometry args={[0.15, 0.15, 0.15]} />
        <meshLambertMaterial color="#ff4444" emissive="#ff4444" emissiveIntensity={3} />
      </mesh>
      <mesh position={[1.1, 0, 2.5]}>
        <boxGeometry args={[0.15, 0.15, 0.15]} />
        <meshLambertMaterial color="#44ff44" emissive="#44ff44" emissiveIntensity={3} />
      </mesh>
      {/* Search light */}
      <mesh position={[0, -0.7, 2]}>
        <boxGeometry args={[0.3, 0.3, 0.3]} />
        <meshLambertMaterial color="#ffffaa" emissive="#ffffaa" emissiveIntensity={4} />
      </mesh>
    </group>
  );
}

// Landing zone signal
function ExtractionPad() {
  const glowRef = useRef();
  useFrame(({ clock }) => {
    if (glowRef.current) {
      glowRef.current.material.emissiveIntensity = 2 + Math.sin(clock.elapsedTime * 4) * 1.5;
    }
  });

  return (
    <group position={[0, 0.05, -58]}>
      {/* Pad */}
      <mesh position={[0, 0, 0]}>
        <circleGeometry args={[6, 16]} />
        <meshLambertMaterial color="#001100" />
      </mesh>
      {/* Pulsing ring */}
      <mesh ref={glowRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[5, 6, 16]} />
        <meshLambertMaterial color="#00ff44" emissive="#00ff44" emissiveIntensity={2} />
      </mesh>
      {/* Corner beacons */}
      {[[4, 0, 4], [-4, 0, 4], [4, 0, -4], [-4, 0, -4]].map(([x, y, z], i) => (
        <mesh key={i} position={[x, 0.3, z]}>
          <boxGeometry args={[0.3, 0.6, 0.3]} />
          <meshLambertMaterial color="#00ff44" emissive="#00ff44" emissiveIntensity={4} />
        </mesh>
      ))}
    </group>
  );
}

export function ExtractionZone() {
  const missionState = useGameStore(s => s.missionState);
  const setMissionState = useGameStore(s => s.setMissionState);
  const heliRef = useRef();
  const heliTime = useRef(0);
  const rotorRef = useRef();

  useFrame((_, delta) => {
    if (missionState !== 'EXTRACTION' && missionState !== 'ENDING') return;

    heliTime.current += delta;

    if (heliRef.current) {
      // Helicopter hovers above pad
      const targetY = 15;
      const hoverY = targetY + Math.sin(heliTime.current * 1.5) * 0.3;
      heliRef.current.position.lerp(
        tmpPos.set(0, hoverY, -58),
        0.02
      );
    }
    // Spin rotor mesh
    if (rotorRef.current) {
      rotorRef.current.rotation.y += delta * 15;
    }
  });

  if (!['EXTRACTION', 'ENDING'].includes(missionState)) return null;

  return (
    <>
      <ExtractionPad />
      <group ref={heliRef} position={[0, 30, -58]}>
        <HelicopterModel />
        <group ref={rotorRef} position={[0, 0.9, 0]}>
          <mesh>
            <boxGeometry args={[7, 0.05, 0.12]} />
            <meshLambertMaterial color="#111" />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[7, 0.05, 0.12]} />
            <meshLambertMaterial color="#111" />
          </mesh>
        </group>
      </group>

      {/* Trigger: walk into pad to trigger ENDING */}
      {missionState === 'EXTRACTION' && (
        <CuboidCollider
          args={[6, 5, 6]}
          position={[0, 3, -58]}
          sensor
          onIntersectionEnter={() => {
            setMissionState('ENDING', '');
          }}
        />
      )}
    </>
  );
}
