import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CapsuleCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from '../store/gameStore';

const tmpVec = new THREE.Vector3();
const tmpMyPos = new THREE.Vector3();
const tmpPlayerPos = new THREE.Vector3();
const tmpDir = new THREE.Vector3();

const FOLLOW_DISTANCE_SQ = 36; // 6 * 6
const BOT_SPEED = 5;
const SHOOT_COOLDOWN = 1.2;
const SHOOT_RANGE_SQ = 225; // 15 * 15

function BotModel({ color = '#0055ff' }) {
  return (
    <group>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.6, 0.8, 0.35]} />
        <meshLambertMaterial color="#1a1a2a" />
      </mesh>
      <mesh position={[0, 0.1, 0.18]}>
        <boxGeometry args={[0.5, 0.06, 0.02]} />
        <meshLambertMaterial color={color} emissive={color} emissiveIntensity={2} />
      </mesh>
      <mesh position={[0, 0.65, 0]}>
        <boxGeometry args={[0.55, 0.45, 0.5]} />
        <meshLambertMaterial color="#111122" />
      </mesh>
      <mesh position={[0, 0.63, 0.26]}>
        <boxGeometry args={[0.42, 0.18, 0.02]} />
        <meshLambertMaterial color={color} emissive={color} emissiveIntensity={3} />
      </mesh>
      <mesh position={[-0.45, -0.15, 0]}>
        <boxGeometry args={[0.16, 0.5, 0.2]} />
        <meshLambertMaterial color="#1a1a2a" />
      </mesh>
      <mesh position={[0.45, -0.15, 0]}>
        <boxGeometry args={[0.16, 0.5, 0.2]} />
        <meshLambertMaterial color="#1a1a2a" />
      </mesh>
      <mesh position={[-0.16, -0.75, 0]}>
        <boxGeometry args={[0.22, 0.55, 0.25]} />
        <meshLambertMaterial color="#111122" />
      </mesh>
      <mesh position={[0.16, -0.75, 0]}>
        <boxGeometry args={[0.22, 0.55, 0.25]} />
        <meshLambertMaterial color="#111122" />
      </mesh>
    </group>
  );
}

export function AllyBot({ botId, initialPosition }) {
  const rbRef = useRef();
  const groupRef = useRef();
  const shootTimer = useRef(0);

  // Read once
  const state = useGameStore.getState();
  const botState = state.bots.find(b => b.id === botId);
  const isAlive = useGameStore(s => s.bots.find(b => b.id === botId)?.alive);

  useFrame((_, delta) => {
    if (!rbRef.current || !isAlive) return;

    const pos = rbRef.current.translation();
    tmpMyPos.set(pos.x, pos.y, pos.z);

    // Sync pos to store safely
    if (botState) botState.position.copy(tmpMyPos);

    tmpPlayerPos.copy(state.playerPosition);

    // Follow Player
    const distSq = tmpMyPos.distanceToSquared(tmpPlayerPos);
    if (distSq > FOLLOW_DISTANCE_SQ) {
      tmpDir.copy(tmpPlayerPos).sub(tmpMyPos).setY(0);
      const len = Math.sqrt(tmpDir.lengthSq());
      if (len > 0) {
        tmpDir.multiplyScalar(BOT_SPEED / len);
        const curVel = rbRef.current.linvel();
        rbRef.current.setLinvel({ x: tmpDir.x, y: curVel.y, z: tmpDir.z }, true);
      }
    } else {
      const vel = rbRef.current.linvel();
      rbRef.current.setLinvel({ x: vel.x * 0.85, y: vel.y, z: vel.z * 0.85 }, true);
    }

    // Look at player if far
    if (groupRef.current && distSq > FOLLOW_DISTANCE_SQ + 2) {
      const angle = Math.atan2(tmpPlayerPos.x - tmpMyPos.x, tmpPlayerPos.z - tmpMyPos.z);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, angle, 0.1);
    }

    // Sync group visually
    if (groupRef.current) {
      groupRef.current.position.set(pos.x, pos.y - 1, pos.z);
    }

    // Combat Loop (0 allocation)
    shootTimer.current -= delta;
    if (shootTimer.current <= 0) {
      let nearestId = -1;
      let minDist = SHOOT_RANGE_SQ;
      const pool = state.zombiePool;

      for (let i = 0; i < 40; i++) {
        const z = pool[i];
        if (!z.active || !z.position) continue;
        const dSq = tmpMyPos.distanceToSquared(z.position);
        if (dSq < minDist) {
          minDist = dSq;
          nearestId = i;
        }
      }

      if (nearestId !== -1 && groupRef.current) {
        const z = pool[nearestId];
        // Look at
        const angle = Math.atan2(z.position.x - tmpMyPos.x, z.position.z - tmpMyPos.z);
        groupRef.current.rotation.y = angle;

        // Shoot
        shootTimer.current = SHOOT_COOLDOWN;
        tmpDir.copy(z.position).sub(tmpMyPos).normalize();
        tmpVec.copy(tmpMyPos).setY(tmpMyPos.y + 0.6);
        
        state.spawnEffect('tracer', { origin: tmpVec, direction: tmpDir, color: '#0055ff' });
        state.spawnEffect('flash', { position: tmpVec, color: '#0055ff' });
        state.damageZombie(nearestId, 10);
      } else {
        shootTimer.current = 0.3; // Check less frequently if no target
      }
    }
  });

  if (!isAlive) return null;

  return (
    <>
      <RigidBody
        ref={rbRef}
        colliders={false}
        position={initialPosition}
        mass={60}
        lockRotations
        linearDamping={8}
        friction={1}
      >
        <CapsuleCollider args={[0.5, 0.35]} />
      </RigidBody>
      <group ref={groupRef}>
        <BotModel color="#0055ff" />
      </group>
    </>
  );
}
