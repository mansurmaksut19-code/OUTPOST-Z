import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store/gameStore';

export function WeatherSystem() {
  const { missionState, wave } = useGameStore();
  const particlesRef = useRef();

  // Create static array of positions for the instanced mesh (InstancedMesh is better for performance)
  // We use standard Points instead for simplicity and performance of tiny snow particles
  
  const count = 2000;
  const [positions, velocities] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 100; // x
      pos[i * 3 + 1] = Math.random() * 40; // y
      pos[i * 3 + 2] = (Math.random() - 0.5) * 100 - 30; // z (biased towards helipad/bridge initially)
      
      vel[i * 3] = (Math.random() - 0.5) * 2; // vx
      vel[i * 3 + 1] = -Math.random() * 5 - 2; // vy
      vel[i * 3 + 2] = (Math.random() - 0.5) * 2; // vz
    }
    return [pos, vel];
  }, [count]);

  useFrame((_, delta) => {
    if (!particlesRef.current) return;
    
    // Adjust weather intensity based on narrative state
    // Wave 5+: stronger snow
    let intensity = 1.0;
    if (missionState === 'INTRO_CINEMATIC') intensity = 1.5;
    if (missionState === 'WAVE_DEFENSE' && wave >= 5) intensity = 2.0;

    const positionsArray = particlesRef.current.geometry.attributes.position.array;
    
    for (let i = 0; i < count; i++) {
      // Y
      positionsArray[i * 3 + 1] += velocities[i * 3 + 1] * delta * intensity;
      // X
      positionsArray[i * 3] += velocities[i * 3] * delta * intensity;
      // Z
      positionsArray[i * 3 + 2] += velocities[i * 3 + 2] * delta * intensity;

      // Wrap around
      if (positionsArray[i * 3 + 1] < -5) {
        positionsArray[i * 3 + 1] = 40;
        positionsArray[i * 3] = (Math.random() - 0.5) * 100 + useGameStore.getState().playerPosition.x;
        positionsArray[i * 3 + 2] = (Math.random() - 0.5) * 100 + useGameStore.getState().playerPosition.z;
      }
    }
    particlesRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.15}
        color="#ffffff"
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  );
}
