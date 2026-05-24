import { create } from 'zustand';
import * as THREE from 'three';

const MAX_ZOMBIES = 40;
const MAX_PARTICLES = 50; // Simple explosion particles pool
const MAX_TRACERS = 50; // Bullet tracers pool

export const WEAPONS = {
  PISTOL: { name: 'M1911 PISTOL', dmg: 20, fireRate: 0.2, recoil: 0.02, pellets: 1 },
  SHOTGUN: { name: 'SPAS-12 SHOTGUN', dmg: 15, fireRate: 0.8, recoil: 0.1, pellets: 8 },
  AR: { name: 'M4A1 RIFLE', dmg: 25, fireRate: 0.1, recoil: 0.03, pellets: 1 },
  MG: { name: 'M249 SAW', dmg: 35, fireRate: 0.075, recoil: 0.06, pellets: 1 },
  PROTOTYPE: { name: 'X-99 PROTOTYPE', dmg: 100, fireRate: 0.05, recoil: 0.01, pellets: 1 },
};

export const useGameStore = create((set, get) => {
  // Initialize Zombie Pool
  const zombiePool = Array.from({ length: MAX_ZOMBIES }, (_, i) => ({
    poolId: i,
    id: null,
    active: false,
    isBoss: false,
    hp: 0,
    wave: 1,
    position: new THREE.Vector3(0, -100, 0), // Hidden below map
  }));

  // Initialize Particle Pool
  const particlePool = Array.from({ length: MAX_PARTICLES }, (_, i) => ({
    poolId: i,
    active: false,
    position: new THREE.Vector3(0, -100, 0),
    color: '#ffffff',
    life: 0,
    maxLife: 1,
    scale: 1,
  }));

  // Initialize Tracer Pool
  const tracerPool = Array.from({ length: MAX_TRACERS }, (_, i) => ({
    poolId: i,
    active: false,
    origin: new THREE.Vector3(0, -100, 0),
    direction: new THREE.Vector3(0, 0, 1),
    color: '#00ffcc',
    life: 0,
    maxLife: 0.1,
  }));

  return {
    // ── Narrative State ──
    missionState: 'START_SCREEN',
    objective: '',
    countdownTimer: 0,
    eventMessage: '',
    midgameEvent: '', // lights_out | heavy_blizzard | sector_breach | mutation_alert | boss_fight | extraction
    
    // ── Player ──
    hp: 100,
    maxHp: 100,
    currentWeapon: WEAPONS.PISTOL,
    ammo: 999,
    isGameOver: false,
    isDamaged: false,
    playerPosition: new THREE.Vector3(0, 2, 0), // Spawn on ground
    cameraShake: 0,

    // ── Wave System ──
    wave: 1,
    zombiesAlive: 0,
    zombiesTotal: 0,

    // ── Pools ──
    zombiePool,
    particlePool,
    tracerPool,

    // ── Bots ──
    bots: [
      { id: 'bot-1', hp: 100, position: new THREE.Vector3(-2, 2, 0), alive: true },
      { id: 'bot-2', hp: 100, position: new THREE.Vector3(2, 2, 0), alive: true },
    ],

    // ── Actions ──
    setPlayerPosition: (x, y, z) => {
      get().playerPosition.set(x, y, z);
    },

    takeDamage: (amount) => {
      const { hp } = get();
      if (hp <= 0) return;
      const newHp = Math.max(0, hp - amount);
      set({ hp: newHp, isDamaged: true, isGameOver: newHp <= 0 });
      setTimeout(() => set({ isDamaged: false }), 300);
    },

    heal: (amount) => {
      const { hp, maxHp } = get();
      if (hp > 0 && !get().isGameOver) set({ hp: Math.min(maxHp, hp + amount) });
    },

    addAmmo: (amount) => {
      const { ammo } = get();
      set({ ammo: ammo + amount });
    },

    shoot: () => {
      // In a real game we would deplete ammo, but let's make it unlimited for fast-paced fun
      // Or we can deplete it and require pickups. Let's keep it infinite for simplicity, just return the weapon
      return get().currentWeapon;
    },

    botTakeDamage: (botId, amount) => {
      const bots = get().bots;
      const index = bots.findIndex(b => b.id === botId);
      if (index === -1) return;
      const newBots = [...bots];
      const newHp = Math.max(0, newBots[index].hp - amount);
      newBots[index] = { ...newBots[index], hp: newHp, alive: newHp > 0 };
      set({ bots: newBots });
    },

    // ── Pooling Logic: Zombies ──
    spawnZombie: (data) => {
      const pool = get().zombiePool;
      const inactiveIndex = pool.findIndex(z => !z.active);
      if (inactiveIndex === -1) return; // Pool full

      const newPool = [...pool];
      newPool[inactiveIndex] = {
        ...newPool[inactiveIndex],
        id: data.id,
        active: true,
        isBoss: data.isBoss || false,
        hp: data.hp,
        wave: data.wave || 1,
        type: data.type || 'soldier',
        position: data.position.clone(),
      };
      
      set(state => ({
        zombiePool: newPool,
        zombiesAlive: state.zombiesAlive + 1,
        zombiesTotal: state.zombiesTotal + 1,
      }));
    },

    damageZombie: (poolId, amount) => {
      const pool = get().zombiePool;
      const zombie = pool[poolId];
      if (!zombie || !zombie.active) return;
      
      const newPool = [...pool];
      newPool[poolId] = { ...zombie, hp: zombie.hp - amount };
      // Note: we don't handle death here, the Zombie component handles its own death logic
      // to play particles and then call killZombie.
      set({ zombiePool: newPool });
    },

    killZombie: (poolId) => {
      const pool = get().zombiePool;
      if (!pool[poolId] || !pool[poolId].active) return;

      const newPool = [...pool];
      newPool[poolId] = { ...newPool[poolId], active: false, id: null };
      
      set(state => ({
        zombiePool: newPool,
        zombiesAlive: Math.max(0, state.zombiesAlive - 1),
      }));
    },

    killParticle: (poolId) => {
      const pool = get().particlePool;
      if (!pool[poolId] || !pool[poolId].active) return;
      const newPool = [...pool];
      newPool[poolId] = { ...newPool[poolId], active: false };
      set({ particlePool: newPool });
    },

    nextWave: () => {
      set(state => {
        const nextW = state.wave + 1;
        let nextWeap = state.currentWeapon;
        if (nextW === 3) nextWeap = WEAPONS.SHOTGUN;
        if (nextW === 5) nextWeap = WEAPONS.AR;
        if (nextW === 7) nextWeap = WEAPONS.MG;
        if (nextW === 10) nextWeap = WEAPONS.PROTOTYPE;
        
        return { wave: nextW, zombiesAlive: 0, zombiesTotal: 0, currentWeapon: nextWeap };
      });
    },

    // ── Pooling Logic: Particles & Tracers ──
    spawnEffect: (type, data) => {
      if (type === 'tracer') {
        const pool = get().tracerPool;
        const index = pool.findIndex(t => !t.active);
        if (index === -1) return;
        const newPool = [...pool];
        newPool[index] = {
          ...newPool[index],
          active: true,
          origin: data.origin.clone(),
          direction: data.direction.clone(),
          color: data.color || '#00ffcc',
          life: 0,
        };
        set({ tracerPool: newPool });
      } else if (type === 'flash' || type === 'blood') {
        const pool = get().particlePool;
        const index = pool.findIndex(p => !p.active);
        if (index === -1) return;
        const newPool = [...pool];
        newPool[index] = {
          ...newPool[index],
          active: true,
          position: data.position.clone(),
          velocity: data.velocity || null,
          color: data.color || '#ffffff',
          life: 0,
          scale: data.scale || 1,
        };
        set({ particlePool: newPool });
      }
    },

    updateEffects: (delta) => {
      // Called every frame by App.jsx without triggering React renders
      // We mutate objects directly in the store, as components read them via ref
      const { tracerPool, particlePool } = get();
      
      for (let i = 0; i < MAX_TRACERS; i++) {
        const t = tracerPool[i];
        if (t.active) {
          t.life += delta;
          if (t.life >= t.maxLife) t.active = false;
        }
      }

      for (let i = 0; i < MAX_PARTICLES; i++) {
        const p = particlePool[i];
        if (p.active) {
          p.life += delta;
          p.scale = 1 - (p.life / p.maxLife);
          if (p.life >= p.maxLife) p.active = false;
        }
      }
    },

    // ── System ──
    setMissionState: (newState, newObjective) => {
      set(state => ({
        missionState: newState,
        objective: newObjective !== undefined ? newObjective : state.objective
      }));
    },
    
    setCountdownTimer: (time) => set({ countdownTimer: time }),
    setEventMessage: (msg) => set({ eventMessage: msg }),
    setMidgameEvent: (ev) => set({ midgameEvent: ev }),
    addCameraShake: (amount) => set(s => ({ cameraShake: Math.min(s.cameraShake + amount, 2.0) })),
    updateCameraShake: (delta) => {
      const current = get().cameraShake;
      if (current > 0) {
        set({ cameraShake: Math.max(0, current - delta * 2.0) });
      }
    },
    
    restartGame: () => {
      const zombies = get().zombiePool.map(z => ({ ...z, active: false }));
      const particles = get().particlePool.map(p => ({ ...p, active: false }));
      const tracers = get().tracerPool.map(t => ({ ...t, active: false }));
      
      set({
        hp: 100, ammo: 999, currentWeapon: WEAPONS.PISTOL, isGameOver: false, isDamaged: false,
        wave: 1, zombiesAlive: 0, zombiesTotal: 0,
        missionState: 'START_SCREEN', objective: '',
        countdownTimer: 0, eventMessage: '', midgameEvent: '',
        zombiePool: zombies, particlePool: particles, tracerPool: tracers,
        bots: [
          { id: 'bot-1', hp: 100, position: new THREE.Vector3(-2, 2, 0), alive: true },
          { id: 'bot-2', hp: 100, position: new THREE.Vector3(2, 2, 0), alive: true },
        ],
      });
      get().playerPosition.set(0, 2, 0);
    },
  };
});
