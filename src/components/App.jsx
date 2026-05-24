import { useRef, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { Map } from './Map';
import { Player } from '../entities/Player';
import { AllyBot } from '../entities/AllyBot';
import { Zombie } from '../entities/Zombie';
import { BossZombie } from '../entities/BossZombie';
import { useGameStore } from '../store/gameStore';
import { StoryDirector } from '../managers/StoryDirector';
import { WeatherSystem } from '../systems/WeatherSystem';
import { ExtractionZone } from './ExtractionZone';
// No helicopter

// ── Effects System (Object Pooling, Zero React Re-renders) ───────

// Particle component - must be defined before EffectsPool
function Particle({ poolId }) {
  const meshRef = useRef();
  const velRef = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const p = useGameStore.getState().particlePool[poolId];
    
    if (!p.active) {
      meshRef.current.visible = false;
      return;
    }
    
    meshRef.current.visible = true;
    
    // First frame activation - sync position & velocity
    if (!meshRef.current.userData.initialized || meshRef.current.userData.lastPoolId !== p.active) {
      meshRef.current.position.copy(p.position);
      meshRef.current.scale.setScalar(p.scale || 1);
      meshRef.current.material.color.set(p.color || '#aa0000');
      if (p.velocity) velRef.current.copy(p.velocity);
      else velRef.current.set(
        (Math.random() - 0.5) * 5,
        Math.random() * 8,
        (Math.random() - 0.5) * 5
      );
      meshRef.current.userData.initialized = true;
      meshRef.current.userData.lastPoolId = p.active;
    }

    // Physics
    velRef.current.y -= delta * 18; // gravity
    meshRef.current.position.addScaledVector(velRef.current, delta);
    
    // Shrink
    const s = Math.max(0, meshRef.current.scale.x - delta * 3);
    meshRef.current.scale.setScalar(s);
    
    if (s <= 0 || meshRef.current.position.y < -5) {
      useGameStore.getState().killParticle?.(poolId);
      meshRef.current.visible = false;
    }
  });

  return (
    <mesh ref={meshRef} visible={false}>
      <boxGeometry args={[0.2, 0.2, 0.2]} />
      <meshBasicMaterial color="#aa0000" />
    </mesh>
  );
}

function EffectsPool() {
  const groupRef = useRef();
  
  useFrame((_, delta) => {
    // Manually update effect pool life & sync visual positions/opacities
    const { updateEffects, tracerPool, particlePool } = useGameStore.getState();
    updateEffects(delta);

    if (!groupRef.current) return;
    
    // We expect the children to be structured: [ ...30 tracers, ...50 particles ]
    // Tracers are index 0 to 29
    for (let i = 0; i < 30; i++) {
      const mesh = groupRef.current.children[i];
      const t = tracerPool[i];
      mesh.visible = t.active;
      if (t.active) {
        mesh.position.copy(t.origin).addScaledVector(t.direction, 6); // mid point length 12 / 2
        
        // Face direction
        const up = new THREE.Vector3(0,1,0);
        if (Math.abs(t.direction.dot(up)) < 0.999) {
          mesh.quaternion.setFromUnitVectors(up, t.direction);
        }
        
        mesh.material.opacity = 1 - (t.life / t.maxLife);
        mesh.material.color.set(t.color);
        mesh.material.emissive.set(t.color);
      }
    }
  });

  return (
    <group ref={groupRef}>
      {/* 30 Tracers */}
      {Array.from({ length: 30 }, (_, i) => (
        <mesh key={`t-${i}`} visible={false}>
          <cylinderGeometry args={[0.025, 0.025, 12, 4]} />
          <meshLambertMaterial emissiveIntensity={4} transparent opacity={1} />
        </mesh>
      ))}
      {/* 50 Particles */}
      {Array.from({ length: 50 }, (_, i) => (
        <Particle key={`p-${i}`} poolId={i} />
      ))}
    </group>
  );
}

function DynamicFog() {
  const { scene } = useThree();
  const midgameEvent = useGameStore(s => s.midgameEvent);
  const missionState = useGameStore(s => s.missionState);

  useFrame(() => {
    if (!scene.fog) return;
    const isBoss = midgameEvent === 'boss_fight';
    const isExtraction = missionState === 'EXTRACTION' || missionState === 'ENDING';
    const targetNear = isBoss ? 8 : 15;
    const targetFar  = isBoss ? 30 : isExtraction ? 70 : 50;
    scene.fog.near += (targetNear - scene.fog.near) * 0.05;
    scene.fog.far  += (targetFar  - scene.fog.far)  * 0.05;
    scene.fog.color.set(isBoss ? '#1a0505' : '#0a0a0c');
  });

  return null;
}

// ── Wave Manager ──────────────────────────────────────────────────────
const tmpSpawnPos = new THREE.Vector3();

function WaveManager() {
  const spawnTimer = useRef(0);
  const waveActive = useRef(false);
  const spawnCount = useRef(0);
  const totalForWave = useRef(0);
  const waveResultTimer = useRef(0);
  const showingResult = useRef(false);
  const midgameTriggered = useRef({});

  useFrame((_, delta) => {
    const state = useGameStore.getState();
    if (state.isGameOver) return;

    const wave = state.wave;
    const isBossWave = wave === 10;

    // ── Midgame Events ──
    if (wave === 3 && !midgameTriggered.current[3]) {
      midgameTriggered.current[3] = true;
      state.setEventMessage('ВНИМАНИЕ: ЧАСТИЧНОЕ ОТКЛЮЧЕНИЕ ПИТАНИЯ');
      state.setMidgameEvent('lights_out');
      setTimeout(() => state.setEventMessage(''), 4000);
    }
    if (wave === 5 && !midgameTriggered.current[5]) {
      midgameTriggered.current[5] = true;
      state.setEventMessage('МЕТЕОРОЛОГИЧЕСКАЯ АНОМАЛИЯ — МЕТЕЛЬ УСИЛИЛАСЬ');
      state.setMidgameEvent('heavy_blizzard');
      setTimeout(() => state.setEventMessage(''), 4000);
    }
    if (wave === 7 && !midgameTriggered.current[7]) {
      midgameTriggered.current[7] = true;
      state.setEventMessage('ЗАРАЖЁННЫЙ СЕКТОР Б — ВСКРЫТ');
      state.setMidgameEvent('sector_breach');
      setTimeout(() => state.setEventMessage(''), 4000);
    }
    if (wave === 9 && !midgameTriggered.current[9]) {
      midgameTriggered.current[9] = true;
      state.setEventMessage('ИИ: ЗАФИКСИРОВАНА КРИТИЧЕСКАЯ МУТАЦИЯ');
      state.setMidgameEvent('mutation_alert');
      setTimeout(() => state.setEventMessage(''), 5000);
    }
    if (wave === 10 && !midgameTriggered.current[10]) {
      midgameTriggered.current[10] = true;
      state.setMissionState('BOSS_FIGHT', 'Eliminate Patient Zero');
      state.setEventMessage('НУЛЕВОЙ ПАЦИЕНТ ОБНАРУЖЕН');
      state.setMidgameEvent('boss_fight');
      setTimeout(() => state.setEventMessage(''), 5000);
    }

    // ── Count zombies & detect boss death ──
    if (isBossWave && state.missionState === 'BOSS_FIGHT') {
      const bossAlive = state.zombiePool.some(z => z.active && z.isBoss);
      const allSpawned = spawnCount.current >= 1;
      if (allSpawned && !bossAlive) {
        // Boss dead → Extraction
        state.setMissionState('EXTRACTION', 'Reach Extraction Point');
        state.setEventMessage('ЭКСТРАКЦИЯ ДОСТУПНА — БЕГИТЕ К ВЕРТОЛЁТУ');
        state.setMidgameEvent('extraction');
        setTimeout(() => state.setEventMessage(''), 6000);
      }
    }

    // ── Normal wave flow (skip boss wave ongoing logic) ──
    if (state.missionState === 'BOSS_FIGHT') {
      // Only spawn the boss once
      if (!waveActive.current) {
        waveActive.current = true;
        spawnCount.current = 0;
        totalForWave.current = 1;
      }
      if (spawnCount.current < 1) {
        spawnTimer.current -= delta;
        if (spawnTimer.current <= 0) {
          spawnTimer.current = 1;
          tmpSpawnPos.set(
            state.playerPosition.x + 20,
            2,
            state.playerPosition.z + 20
          );
          state.spawnZombie({ id: 'patient-zero', hp: 500, position: tmpSpawnPos, isBoss: true, wave: 10 });
          spawnCount.current = 1;
        }
      }
      return;
    }

    if (state.missionState !== 'WAVE_DEFENSE') return;

    const count = Math.min(3 + wave * 2, 35);

    // Start a new wave
    if (!waveActive.current && state.zombiesAlive === 0 && !showingResult.current) {
      // Brief pre-wave pause
      waveResultTimer.current += delta;
      if (waveResultTimer.current < (wave === 1 ? 0 : 10)) return; // 10s prep, instant on wave 1
      waveResultTimer.current = 0;
      waveActive.current = true;
      spawnCount.current = 0;
      totalForWave.current = count;
    }

    // Spawn zombies gradually
    if (waveActive.current && spawnCount.current < totalForWave.current) {
      spawnTimer.current -= delta;
      if (spawnTimer.current <= 0) {
        spawnTimer.current = Math.max(0.4, 1.5 - wave * 0.05);
        const angle = Math.random() * Math.PI * 2;
        const radius = 28 + Math.random() * 12;
        tmpSpawnPos.set(
          state.playerPosition.x + Math.cos(angle) * radius,
          2,
          state.playerPosition.z + Math.sin(angle) * radius
        );
        
        let type = 'soldier';
        let hp = 20 + wave * 5;
        const r = Math.random();
        if (wave >= 7 && r > 0.9) {
          type = 'mutant'; hp = 30 + wave * 5;
        } else if (wave >= 4 && r > 0.7) {
          type = 'tank'; hp = 50 + wave * 10;
        } else if (r > 0.4) {
          type = 'runner'; hp = 15 + wave * 2;
        }

        state.spawnZombie({
          id: `z-${wave}-${spawnCount.current}`,
          hp,
          position: tmpSpawnPos,
          isBoss: false,
          wave,
          type
        });
        spawnCount.current++;
      }
    }

    // Wave complete
    if (waveActive.current && spawnCount.current >= totalForWave.current && state.zombiesAlive === 0) {
      waveActive.current = false;
      showingResult.current = true;
      waveResultTimer.current = 0;
      state.setEventMessage(`ВОЛНА ${wave} ЗАВЕРШЕНА`);
      setTimeout(() => {
        state.setEventMessage('');
        showingResult.current = false;
        state.nextWave();
      }, 4000);
    }
  });

  return null;
}

// ── Dynamic Scene Lighting ────────────────────────────────────────────
function SceneLighting() {
  const ambientRef = useRef();
  const dirRef = useRef();
  const midgameEvent = useGameStore(s => s.midgameEvent);

  const ambientIntensity = (() => {
    if (midgameEvent === 'boss_fight') return 0.5;
    if (midgameEvent === 'lights_out' || midgameEvent === 'sector_breach') return 0.6;
    if (midgameEvent === 'extraction') return 1.5;
    return 0.8; // increased base readability
  })();
  const ambientColor = (() => {
    if (midgameEvent === 'boss_fight' || midgameEvent === 'mutation_alert') return '#ff6644';
    if (midgameEvent === 'extraction') return '#aaffdd';
    return '#ffffff';
  })();

  return (
    <>
      <ambientLight ref={ambientRef} intensity={ambientIntensity} color={ambientColor} />
      <directionalLight ref={dirRef} intensity={midgameEvent === 'boss_fight' ? 0.4 : 1.2} color={ambientColor} position={[-50, 80, -30]} castShadow={false} />
    </>
  );
}

// ── Main scene ────────────────────────────────────────
const tmpOrigin = new THREE.Vector3();
const tmpDir = new THREE.Vector3();
const tmpToZombie = new THREE.Vector3();

function GameScene() {
  const { zombiePool, bots, isGameOver, spawnEffect, missionState } = useGameStore();

  const handlePlayerShoot = useCallback((origin, direction, weaponDmg = 15) => {
    spawnEffect('tracer', { origin, direction, color: '#00ffcc' });
    
    tmpOrigin.copy(origin).addScaledVector(direction, 0.5);
    spawnEffect('flash', { position: tmpOrigin, color: '#ffffff' });

    // Raycast hit detection (zero alloc loops)
    const state = useGameStore.getState();
    const pool = state.zombiePool;
    for (let i = 0; i < 40; i++) {
      const z = pool[i];
      if (!z.active || !z.position) continue;
      
      const distSq = z.position.distanceToSquared(origin);
      if (distSq > 2500) continue; // max range 50m

      tmpToZombie.copy(z.position).sub(origin).normalize();
      const dot = tmpToZombie.dot(direction);
      
      if (dot > 0.97) {
        state.damageZombie(z.poolId, weaponDmg);
        spawnEffect('flash', { position: z.position, color: '#ff4400' });
        break;
      }
    }
  }, [spawnEffect]);

  return (
    <>
      <SceneLighting />
      <DynamicFog />
      <StoryDirector />
      <WeatherSystem />
      <Physics gravity={[0, -20, 0]} >
        <Map />
        <ExtractionZone />
        {!isGameOver && <Player onShoot={handlePlayerShoot} />}
        
        {/* Render fixed array of bots */}
        {bots.map(bot => bot.alive && (
          <AllyBot
            key={bot.id}
            botId={bot.id}
            initialPosition={[bot.position.x, bot.position.y, bot.position.z]}
          />
        ))}

        {/* Render fixed object pool of zombies */}
        {!['INTRO_CINEMATIC','HELICOPTER_DROP','HELIPAD_SAFE'].includes(missionState) && zombiePool.map(z => (
          z.isBoss 
            ? <BossZombie key={z.poolId} poolId={z.poolId} />
            : <Zombie key={z.poolId} poolId={z.poolId} />
        ))}

        {['WAVE_DEFENSE','BOSS_FIGHT'].includes(missionState) && <WaveManager />}
      </Physics>
      
      <EffectsPool />
      
      <EffectComposer disableNormalPass>
        {/* Low intensity Bloom as requested */}
        <Bloom luminanceThreshold={0.7} luminanceSmoothing={0.9} intensity={0.5} mipmapBlur={false} />
        <Vignette eskil={false} offset={0.1} darkness={0.6} />
      </EffectComposer>
    </>
  );
}

// ── Root App ──────────────────────────────────────────────────────────
export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000', overflow: 'hidden' }}>
      <Canvas
        camera={{ fov: 70, near: 0.1, far: 100 }}
        gl={{ antialias: false, powerPreference: 'high-performance' }} // antialias false for performance
        dpr={[1, 1.5]}
        onCreated={({ scene }) => {
          // Fog for culling distance and atmosphere
          scene.fog = new THREE.Fog('#0a0a0c', 15, 50);
        }}
      >
        <GameScene />
      </Canvas>
    </div>
  );
}
