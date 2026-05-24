import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CapsuleCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from '../store/gameStore';
import { playHit } from '../managers/audioManager';

// Prevent allocations in useFrame
const tmpVec = new THREE.Vector3();
const tmpMyPos = new THREE.Vector3();
const tmpTargetPos = new THREE.Vector3();
const tmpDir = new THREE.Vector3();

const ZOMBIE_SPEED_BASE = 3;
const DAMAGE_INTERVAL = 1.0;
const RETARGET_INTERVAL = 0.5; // Tickrate optimization
const CULL_DIST_SQ = 1600; // 40m squared

// Simple low-poly model
function ZombieModel({ hitFlash }) {
  const color = hitFlash ? '#ffffff' : '#cc1111';
  return (
    <group>
      {/* Body */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.55, 0.75, 0.35]} />
        <meshLambertMaterial color={color} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[0.45, 0.4, 0.4]} />
        <meshLambertMaterial color={hitFlash ? '#ffffff' : '#991111'} />
      </mesh>
      {/* Arms */}
      <mesh position={[-0.45, -0.05, 0.1]} rotation={[0, 0, 0.4]}>
        <boxGeometry args={[0.15, 0.55, 0.18]} />
        <meshLambertMaterial color="#111111" />
      </mesh>
      <mesh position={[0.45, -0.05, 0.1]} rotation={[0, 0, -0.4]}>
        <boxGeometry args={[0.15, 0.55, 0.18]} />
        <meshLambertMaterial color="#111111" />
      </mesh>
      {/* Legs */}
      <mesh position={[-0.14, -0.7, 0]}>
        <boxGeometry args={[0.2, 0.5, 0.22]} />
        <meshLambertMaterial color="#111111" />
      </mesh>
      <mesh position={[0.14, -0.7, 0]}>
        <boxGeometry args={[0.2, 0.5, 0.22]} />
        <meshLambertMaterial color="#111111" />
      </mesh>
    </group>
  );
}

export function Zombie({ poolId }) {
  const rbRef = useRef();
  const groupRef = useRef();
  
  // AI State
  const damageTimer = useRef(0);
  const retargetTimer = useRef(0);
  const targetRef = useRef('player'); // 'player' or bot id
  
  // Visual state directly mutating refs (no react useState re-renders)
  const hitFlashTimer = useRef(0);
  const isSleeping = useRef(false);
  const lastHp = useRef(20);
  const currentType = useRef('soldier');

  // We subscribe to active state ONLY to unmount rigid body, but we can also just use visible/sleep
  // Wait, if we use a rigid body, we shouldn't unmount it, just put it to sleep and teleport away
  const active = useGameStore(state => state.zombiePool[poolId]?.active);

  // When becoming active, wake up the body and set initial pos
  useEffect(() => {
    if (active && rbRef.current && groupRef.current) {
      const z = useGameStore.getState().zombiePool[poolId];
      rbRef.current.setTranslation({ x: z.position.x, y: z.position.y, z: z.position.z }, true);
      rbRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      rbRef.current.wakeUp();
      isSleeping.current = false;
      lastHp.current = z.hp;
      currentType.current = z.type || 'soldier';

      // Apply scale
      if (currentType.current === 'runner') groupRef.current.scale.set(0.7, 1.2, 0.7);
      else if (currentType.current === 'tank') groupRef.current.scale.set(1.5, 1.2, 1.5);
      else if (currentType.current === 'mutant') groupRef.current.scale.set(1.1, 1.1, 1.1);
      else groupRef.current.scale.set(1, 1, 1);

      // Apply initial color
      const meshes = groupRef.current.children[0].children;
      if (meshes && meshes[0] && meshes[1]) {
        if (currentType.current === 'runner') { meshes[0].material.color.setHex(0x883333); meshes[1].material.color.setHex(0x662222); }
        else if (currentType.current === 'tank') { meshes[0].material.color.setHex(0x222222); meshes[1].material.color.setHex(0x111111); }
        else if (currentType.current === 'mutant') { meshes[0].material.color.setHex(0xaa00ff); meshes[1].material.color.setHex(0xff00ff); }
        else { meshes[0].material.color.setHex(0xcc1111); meshes[1].material.color.setHex(0x991111); }
      }
    } else if (!active && rbRef.current) {
      // Hide far below map
      rbRef.current.setTranslation({ x: 0, y: -100, z: 0 }, true);
      rbRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      rbRef.current.sleep();
      isSleeping.current = true;
    }
  }, [active, poolId]);

  useFrame((_, delta) => {
    if (!active || !rbRef.current) return;

    const state = useGameStore.getState();
    const me = state.zombiePool[poolId];
    if (!me || !me.active) return;

    const pos = rbRef.current.translation();
    tmpMyPos.set(pos.x, pos.y, pos.z);
    
    // Update store position for others to read
    me.position.copy(tmpMyPos);

    // Hit Detection Check
    if (me.hp < lastHp.current) {
      hitFlashTimer.current = 0.1; // 100ms flash
      lastHp.current = me.hp;
      playHit();
    }

    // Death Check
    if (me.hp <= 0) {
      // Spawn gore particles
      for(let i=0; i<15; i++) {
        state.spawnEffect('blood', { 
          position: tmpMyPos.clone().add(new THREE.Vector3(0, 0.5, 0)),
          velocity: new THREE.Vector3((Math.random()-.5)*15, Math.random()*15, (Math.random()-.5)*15),
          color: '#aa0000',
          scale: Math.random() * 0.5 + 0.5
        });
      }
      state.killZombie(poolId);
      return;
    }

    // Hit Flash visuals
    if (groupRef.current) {
      if (hitFlashTimer.current > 0) {
        hitFlashTimer.current -= delta;
        const meshes = groupRef.current.children[0].children;
        if (meshes && meshes[0] && meshes[1]) {
          meshes[0].material.color.setHex(0xffffff);
          meshes[1].material.color.setHex(0xffffff);
        }
      } else if (hitFlashTimer.current > -1) {
        hitFlashTimer.current = -2; // lock to avoid per-frame color setting
        const meshes = groupRef.current.children[0].children;
        if (meshes && meshes[0] && meshes[1]) {
          const ct = currentType.current;
          if (ct === 'runner') { meshes[0].material.color.setHex(0x883333); meshes[1].material.color.setHex(0x662222); }
          else if (ct === 'tank') { meshes[0].material.color.setHex(0x222222); meshes[1].material.color.setHex(0x111111); }
          else if (ct === 'mutant') { meshes[0].material.color.setHex(0xaa00ff); meshes[1].material.color.setHex(0xff00ff); }
          else { meshes[0].material.color.setHex(0xcc1111); meshes[1].material.color.setHex(0x991111); }
        }
      }
    }

    // Culling Check
    const distSq = tmpMyPos.distanceToSquared(state.playerPosition);
    if (distSq > CULL_DIST_SQ) {
      if (!isSleeping.current) {
        rbRef.current.sleep();
        isSleeping.current = true;
      }
      return; // Skip AI updates
    } else {
      if (isSleeping.current) {
        rbRef.current.wakeUp();
        isSleeping.current = false;
      }
    }

    const ct = currentType.current;
    let speedMult = 1;
    if (ct === 'runner') speedMult = 1.8;
    if (ct === 'tank') speedMult = 0.5;
    if (ct === 'mutant') speedMult = 1.3;
    const speed = (ZOMBIE_SPEED_BASE + me.wave * 0.3) * speedMult;

    // AI Tick (Retarget)
    retargetTimer.current -= delta;
    if (retargetTimer.current <= 0) {
      retargetTimer.current = RETARGET_INTERVAL;
      targetRef.current = 'player';
      let minDistSq = distSq;

      // Check bots
      const bots = state.bots;
      for (let i = 0; i < bots.length; i++) {
        const bot = bots[i];
        if (!bot.alive || !bot.position) continue;
        const dSq = bot.position.distanceToSquared(tmpMyPos);
        if (dSq < minDistSq) {
          minDistSq = dSq;
          targetRef.current = bot.id;
        }
      }
    }

    // Get Target Pos
    if (targetRef.current === 'player') {
      tmpTargetPos.copy(state.playerPosition);
    } else {
      const bot = state.bots.find(b => b.id === targetRef.current);
      if (bot) tmpTargetPos.copy(bot.position);
    }

    // Move
    tmpDir.copy(tmpTargetPos).sub(tmpMyPos);
    tmpDir.y = 0;
    
    // Using simple math for distance without sqrt
    const currentDistSq = tmpDir.lengthSq();
    
    if (currentDistSq > 1.0) {
      // normalize and multiply by speed
      const len = Math.sqrt(currentDistSq);
      tmpDir.multiplyScalar(speed / len);
      
      const curVel = rbRef.current.linvel();
      rbRef.current.setLinvel({ x: tmpDir.x, y: curVel.y, z: tmpDir.z }, true);
    }

    // Face direction
    if (groupRef.current && currentDistSq > 0.01) {
      const angle = Math.atan2(tmpDir.x, tmpDir.z);
      // Lerp rotation manually
      const currY = groupRef.current.rotation.y;
      // Handle wrapping
      let diff = angle - currY;
      while(diff < -Math.PI) diff += Math.PI * 2;
      while(diff > Math.PI) diff -= Math.PI * 2;
      
      groupRef.current.rotation.y = currY + diff * 0.15;
    }

    // Sync visual group position
    if (groupRef.current) {
      groupRef.current.position.set(pos.x, pos.y - 1, pos.z);
    }

    // Damage Target
    damageTimer.current -= delta;
    if (damageTimer.current <= 0 && currentDistSq < 2.5) { // ~1.5m squared
      damageTimer.current = DAMAGE_INTERVAL;
      if (targetRef.current === 'player') {
        state.takeDamage(10);
      } else {
        state.botTakeDamage(targetRef.current, 10);
      }
    }
  });

  return (
    <group visible={active}>
      <RigidBody
        ref={rbRef}
        colliders={false}
        type="dynamic"
        position={[0,-100,0]}
        mass={50}
        lockRotations
        linearDamping={4}
        friction={0.5}
      >
        <CapsuleCollider args={[0.4, 0.3]} />
      </RigidBody>
      <group ref={groupRef}>
        <ZombieModel hitFlash={false} />
      </group>
    </group>
  );
}
