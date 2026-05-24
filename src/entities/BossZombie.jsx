import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CapsuleCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from '../store/gameStore';

const tmpVec = new THREE.Vector3();
const tmpMyPos = new THREE.Vector3();
const tmpTargetPos = new THREE.Vector3();
const tmpDir = new THREE.Vector3();

const BOSS_SPEED = 3.5;
const BOSS_DAMAGE = 30;
const BOSS_SCALE = 3;
const BOSS_HP = 300;
const ATTACK_INTERVAL = 1.5;
const ATTACK_RANGE_SQ = 9; // 3 * 3

function BossModel({ hitFlash }) {
  const color = hitFlash ? '#ffffff' : '#cc0000';
  const crackColor = '#ff3300';
  const eyeColor = '#ff0000';

  return (
    <group scale={[BOSS_SCALE, BOSS_SCALE, BOSS_SCALE]}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.9, 1.0, 0.55]} />
        <meshLambertMaterial color="#111111" />
      </mesh>
      <mesh position={[0.1, 0.1, 0.28]}>
        <boxGeometry args={[0.6, 0.08, 0.02]} />
        <meshLambertMaterial color={crackColor} emissive={crackColor} emissiveIntensity={3} />
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <boxGeometry args={[0.75, 0.6, 0.65]} />
        <meshLambertMaterial color={hitFlash ? '#ffffff' : '#220000'} />
      </mesh>
      <mesh position={[-0.18, 0.83, 0.33]}>
        <boxGeometry args={[0.14, 0.12, 0.03]} />
        <meshLambertMaterial color={eyeColor} emissive={eyeColor} emissiveIntensity={5} />
      </mesh>
      <mesh position={[0.18, 0.83, 0.33]}>
        <boxGeometry args={[0.14, 0.12, 0.03]} />
        <meshLambertMaterial color={eyeColor} emissive={eyeColor} emissiveIntensity={5} />
      </mesh>
      <mesh position={[-0.75, -0.3, 0.15]} rotation={[0, 0, 0.3]}>
        <boxGeometry args={[0.3, 0.8, 0.35]} />
        <meshLambertMaterial color="#110000" />
      </mesh>
      <mesh position={[0.75, -0.3, 0.15]} rotation={[0, 0, -0.3]}>
        <boxGeometry args={[0.3, 0.8, 0.35]} />
        <meshLambertMaterial color="#110000" />
      </mesh>
      <mesh position={[-0.22, -0.85, 0]}>
        <boxGeometry args={[0.32, 0.6, 0.38]} />
        <meshLambertMaterial color="#0d0000" />
      </mesh>
      <mesh position={[0.22, -0.85, 0]}>
        <boxGeometry args={[0.32, 0.6, 0.38]} />
        <meshLambertMaterial color="#0d0000" />
      </mesh>
    </group>
  );
}

export function BossZombie({ poolId }) {
  const rbRef = useRef();
  const groupRef = useRef();
  const hpBarRef = useRef();
  
  const attackTimer = useRef(0);
  const hitFlashTimer = useRef(0);
  const lastHp = useRef(BOSS_HP);

  const active = useGameStore(state => state.zombiePool[poolId]?.active);

  useEffect(() => {
    if (active && rbRef.current) {
      const z = useGameStore.getState().zombiePool[poolId];
      rbRef.current.setTranslation({ x: z.position.x, y: z.position.y, z: z.position.z }, true);
      rbRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      rbRef.current.wakeUp();
      lastHp.current = z.hp;
    } else if (!active && rbRef.current) {
      rbRef.current.setTranslation({ x: 0, y: -100, z: 0 }, true);
      rbRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      rbRef.current.sleep();
    }
  }, [active, poolId]);

  useFrame((_, delta) => {
    if (!active || !rbRef.current) return;

    const state = useGameStore.getState();
    const me = state.zombiePool[poolId];
    if (!me || !me.active) return;

    const pos = rbRef.current.translation();
    tmpMyPos.set(pos.x, pos.y, pos.z);
    me.position.copy(tmpMyPos);

    if (me.hp < lastHp.current) {
      hitFlashTimer.current = 0.1;
      lastHp.current = me.hp;
    }

    if (me.hp <= 0) {
      // Massive explosion
      for(let i=0; i<30; i++) {
        state.spawnEffect('flash', { 
          position: tmpMyPos.clone().add(new THREE.Vector3((Math.random()-.5)*4, Math.random()*4, (Math.random()-.5)*4)),
          color: '#ff4400' 
        });
      }
      state.killZombie(poolId);
      return;
    }

    if (groupRef.current) {
      if (hitFlashTimer.current > 0) {
        hitFlashTimer.current -= delta;
        const meshes = groupRef.current.children[0].children;
        if (meshes && meshes[0] && meshes[2]) {
          meshes[0].material.color.setHex(0xffffff);
          meshes[2].material.color.setHex(0xffffff);
        }
      } else {
        const meshes = groupRef.current.children[0].children;
        if (meshes && meshes[0] && meshes[2]) {
          meshes[0].material.color.setHex(0x111111);
          meshes[2].material.color.setHex(0x220000);
        }
      }
    }

    if (hpBarRef.current) {
      const ratio = me.hp / BOSS_HP;
      hpBarRef.current.scale.setX(Math.max(ratio, 0.01));
      hpBarRef.current.position.setX(-3.5 * (1 - ratio) / 2);
    }

    tmpTargetPos.copy(state.playerPosition);
    tmpDir.copy(tmpTargetPos).sub(tmpMyPos);
    tmpDir.y = 0;
    
    const distSq = tmpDir.lengthSq();
    
    if (distSq > ATTACK_RANGE_SQ * 0.5) {
      const len = Math.sqrt(distSq);
      tmpDir.multiplyScalar(BOSS_SPEED / len);
      const curVel = rbRef.current.linvel();
      rbRef.current.setLinvel({ x: tmpDir.x, y: curVel.y, z: tmpDir.z }, true);
    }

    if (groupRef.current && distSq > 0.1) {
      const angle = Math.atan2(tmpDir.x, tmpDir.z);
      const currY = groupRef.current.rotation.y;
      let diff = angle - currY;
      while(diff < -Math.PI) diff += Math.PI * 2;
      while(diff > Math.PI) diff -= Math.PI * 2;
      groupRef.current.rotation.y = currY + diff * 0.08;
    }

    if (groupRef.current) {
      groupRef.current.position.set(pos.x, pos.y - 1, pos.z);
    }

    attackTimer.current -= delta;
    if (distSq < ATTACK_RANGE_SQ && attackTimer.current <= 0) {
      attackTimer.current = ATTACK_INTERVAL;
      state.takeDamage(BOSS_DAMAGE);
    }
  });

  return (
    <group visible={active}>
      <RigidBody
        ref={rbRef}
        colliders={false}
        position={[0,-100,0]}
        mass={500}
        lockRotations
        linearDamping={4}
        friction={1}
      >
        <CapsuleCollider args={[1.5, 1.0]} />
      </RigidBody>
      <group ref={groupRef}>
        <BossModel hitFlash={false} />
        {/* HP bar container */}
        <group position={[0, BOSS_SCALE * 2.2, 0]}>
          <mesh>
            <boxGeometry args={[3.5, 0.3, 0.1]} />
            <meshLambertMaterial color="#330000" />
          </mesh>
          <mesh ref={hpBarRef} position={[0, 0, 0.06]}>
            <boxGeometry args={[3.5, 0.24, 0.1]} />
            <meshLambertMaterial color="#ff2200" emissive="#ff2200" emissiveIntensity={1} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
