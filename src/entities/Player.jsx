import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RigidBody, CapsuleCollider } from '@react-three/rapier';
import { PointerLockControls } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '../store/gameStore';
import { initAudio, playGunshot } from '../managers/audioManager';

// We define reusable vectors OUTSIDE the component to prevent allocations
const tmpForward = new THREE.Vector3();
const tmpRight = new THREE.Vector3();
const tmpVel = new THREE.Vector3();
const tmpUp = new THREE.Vector3(0, 1, 0);
const tmpCamRayOrigin = new THREE.Vector3();
const tmpCamRayDir = new THREE.Vector3();

const MOVE_SPEED = 8;
const SPRINT_SPEED = 14;

export function Player({ onShoot }) {
  const rigidBodyRef = useRef();
  const controlsRef = useRef();
  const { camera } = useThree();
  const camShake = useRef({ intensity: 0, timer: 0 });
  const lastDamagedState = useRef(false);
  const isShooting = useRef(false);
  const fireCooldown = useRef(0);

  // Read functions once (Zustand doesn't recreate these)
  const shoot = useGameStore(state => state.shoot);
  const setPlayerPosition = useGameStore(state => state.setPlayerPosition);
  const currentWeapon = useGameStore(state => state.currentWeapon);
  const missionState = useGameStore(state => state.missionState);

  // Keys tracking via refs to avoid React re-renders
  const keys = useRef({ w: false, a: false, s: false, d: false, shift: false });

  useEffect(() => {
    const onDown = (e) => {
      if (e.code === 'KeyW') keys.current.w = true;
      if (e.code === 'KeyA') keys.current.a = true;
      if (e.code === 'KeyS') keys.current.s = true;
      if (e.code === 'KeyD') keys.current.d = true;
      if (e.code === 'ShiftLeft') keys.current.shift = true;
    };
    const onUp = (e) => {
      if (e.code === 'KeyW') keys.current.w = false;
      if (e.code === 'KeyA') keys.current.a = false;
      if (e.code === 'KeyS') keys.current.s = false;
      if (e.code === 'KeyD') keys.current.d = false;
      if (e.code === 'ShiftLeft') keys.current.shift = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  // Shoot on mouse click
  useEffect(() => {
    const onMouseDown = (e) => {
      initAudio(); // ensure audio context is active
      if (e.button === 0 && controlsRef.current?.isLocked) {
        isShooting.current = true;
      }
    };
    const onMouseUp = (e) => {
      if (e.button === 0) {
        isShooting.current = false;
      }
    };
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [camera, onShoot]);

  useFrame((_, delta) => {
    const state = useGameStore.getState();
    if (!rigidBodyRef.current || state.isGameOver) return;
    
    const rb = rigidBodyRef.current;
    const pos = rb.translation();

    // Sync player position to store without triggering re-render
    setPlayerPosition(pos.x, pos.y, pos.z);

    if (state.missionState === 'INTRO_CINEMATIC') {
      return; // StoryDirector handles camera
    }

    // Camera shake trigger check
    if (state.isDamaged && !lastDamagedState.current) {
      camShake.current.intensity = 0.15;
      camShake.current.timer = 0.3;
    }
    lastDamagedState.current = state.isDamaged;

    // Global camera shake trigger
    state.updateCameraShake(delta);
    
    // Combine local damage shake and global shake
    let shakeAmount = 0;
    if (camShake.current.timer > 0) {
      camShake.current.timer -= delta;
      shakeAmount += camShake.current.intensity * (camShake.current.timer / 0.3);
    }
    if (state.cameraShake > 0) {
      shakeAmount += state.cameraShake;
    }

    if (shakeAmount > 0) {
      camera.position.x += (Math.random() - 0.5) * shakeAmount;
      camera.position.y += (Math.random() - 0.5) * shakeAmount;
      // Add slight rotational noise
      camera.rotation.z += (Math.random() - 0.5) * (shakeAmount * 0.1);
    } else {
      // Re-zero rotation roll
      camera.rotation.z *= 0.9;
    }

    // Combat / Firing Logic
    if (fireCooldown.current > 0) {
      fireCooldown.current -= delta;
    }

    if (isShooting.current && fireCooldown.current <= 0 && controlsRef.current?.isLocked && !state.isGameOver) {
      const weapon = state.shoot();
      if (weapon) {
        fireCooldown.current = weapon.fireRate;
        playGunshot(Object.keys(state.currentWeapon).find(k => state.currentWeapon[k] === weapon) || (weapon.name.includes('SHOTGUN') ? 'SHOTGUN' : weapon.name.includes('AR') ? 'AR' : weapon.name.includes('MG') ? 'MG' : weapon.name.includes('PROTOTYPE') ? 'PROTOTYPE' : 'PISTOL'));
        
        // Shoot N pellets
        for (let i = 0; i < weapon.pellets; i++) {
          camera.getWorldPosition(tmpCamRayOrigin);
          camera.getWorldDirection(tmpCamRayDir);
          
          if (weapon.pellets > 1) {
             // Spread for shotgun
             tmpCamRayDir.x += (Math.random() - 0.5) * 0.1;
             tmpCamRayDir.y += (Math.random() - 0.5) * 0.1;
             tmpCamRayDir.z += (Math.random() - 0.5) * 0.1;
             tmpCamRayDir.normalize();
          }

          if (onShoot) onShoot(tmpCamRayOrigin.clone(), tmpCamRayDir.clone(), weapon.dmg);
        }

        // Apply weapon recoil
        camShake.current.intensity = weapon.recoil;
        camShake.current.timer = 0.1;
        
        // Add recoil to pitch
        camera.rotation.x += weapon.recoil * 0.5;
      }
    }

    // Movement Calculation
    const speed = (keys.current.shift ? SPRINT_SPEED : MOVE_SPEED);
    camera.getWorldDirection(tmpForward);
    tmpForward.y = 0;
    tmpForward.normalize();
    tmpRight.crossVectors(tmpForward, tmpUp);

    tmpVel.set(0, 0, 0);
    if (keys.current.w) tmpVel.addScaledVector(tmpForward, speed);
    if (keys.current.s) tmpVel.addScaledVector(tmpForward, -speed);
    if (keys.current.d) tmpVel.addScaledVector(tmpRight, speed);
    if (keys.current.a) tmpVel.addScaledVector(tmpRight, -speed);

    // Apply velocity
    const curVel = rb.linvel();
    rb.setLinvel({ x: tmpVel.x, y: curVel.y, z: tmpVel.z }, true);

    // Sync camera strictly to capsule
    camera.position.set(pos.x, pos.y + 0.8, pos.z);
  });

  return (
    <>
      <PointerLockControls ref={controlsRef} />
      <RigidBody
        ref={rigidBodyRef}
        colliders={false}
        position={[0, 2, 0]}
        mass={80}
        lockRotations
        linearDamping={10}
        friction={1}
      >
        <CapsuleCollider args={[0.5, 0.4]} />
      </RigidBody>
    </>
  );
}
