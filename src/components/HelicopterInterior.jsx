import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { RigidBody } from '@react-three/rapier';
import { useGameStore } from '../store/gameStore';

export function HelicopterInterior() {
  const missionState = useGameStore(s => s.missionState);
  const groupRef = useRef();

  useFrame((state, delta) => {
    // Add vibration to the helicopter
    if (groupRef.current && missionState === 'INTRO_CINEMATIC') {
      groupRef.current.position.y = 50 + Math.sin(state.clock.elapsedTime * 20) * 0.05;
      groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 5) * 0.01;
    }
  });

  // Hide the helicopter once the player has landed
  if (missionState !== 'INTRO_CINEMATIC' && missionState !== 'HELICOPTER_DROP') return null;

  return (
    <group ref={groupRef} position={[0, 50, 0]}>
      {/* Floor and walls are physical so the player can stand on them */}
      <RigidBody type="fixed">
        {/* Floor */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[6, 0.5, 12]} />
          <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.5} />
        </mesh>
        
        {/* Left Wall */}
        <mesh position={[-3, 2.5, 0]}>
          <boxGeometry args={[0.5, 5, 12]} />
          <meshStandardMaterial color="#222" metalness={0.7} />
        </mesh>
        
        {/* Right Wall */}
        <mesh position={[3, 2.5, 0]}>
          <boxGeometry args={[0.5, 5, 12]} />
          <meshStandardMaterial color="#222" metalness={0.7} />
        </mesh>
        
        {/* Front Wall (Cockpit separator) */}
        <mesh position={[0, 2.5, 6]}>
          <boxGeometry args={[6, 5, 0.5]} />
          <meshStandardMaterial color="#111" metalness={0.9} />
        </mesh>
        
        {/* Roof */}
        <mesh position={[0, 5, 0]}>
          <boxGeometry args={[6, 0.5, 12]} />
          <meshStandardMaterial color="#222" />
        </mesh>
      </RigidBody>

      {/* Decorative Crates */}
      <mesh position={[-2, 0.75, 4]}>
        <boxGeometry args={[1.5, 1.5, 1.5]} />
        <meshStandardMaterial color="#334433" />
      </mesh>
      <mesh position={[2, 0.5, 3]}>
        <boxGeometry args={[1, 1, 2]} />
        <meshStandardMaterial color="#443333" />
      </mesh>

      {/* Emergency Red Lighting */}
      <pointLight position={[0, 4, 2]} intensity={2.0} color="#ff0000" distance={10} />
      <pointLight position={[0, 4, -3]} intensity={2.0} color="#ff0000" distance={10} />
      
      {/* Red Light fixtures */}
      <mesh position={[0, 4.8, 2]}>
        <boxGeometry args={[0.5, 0.1, 1]} />
        <meshBasicMaterial color="#ff0000" />
      </mesh>
      <mesh position={[0, 4.8, -3]}>
        <boxGeometry args={[0.5, 0.1, 1]} />
        <meshBasicMaterial color="#ff0000" />
      </mesh>

      {/* The Ramp (Back wall). In cinematic, it is closed. In DROP, it is open. */}
      <RigidBody type="fixed">
        <mesh position={[0, 2.5, -6]} rotation={[missionState === 'HELICOPTER_DROP' ? Math.PI / 2.5 : 0, 0, 0]} >
          <boxGeometry args={[6, 5, 0.5]} />
          <meshStandardMaterial color="#222" />
        </mesh>
      </RigidBody>
    </group>
  );
}
