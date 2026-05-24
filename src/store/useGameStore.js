import { create } from 'zustand'

const EMPTY_INVENTORY = Array(7).fill(null)

const STARTING_INVENTORY = [
  { type: 'weapon_rifle', count: 1 },
  { type: 'ammo', count: 30 },
  { type: 'medkit', count: 2 },
  null, null, null, null,
]

export const useGameStore = create((set, get) => ({
  gameState: 'menu', // 'menu' | 'playing' | 'game_over'
  gameMode: 'solo',  // 'solo' | 'squad'
  nearChest: false,
  setNearChest: (v) => set({ nearChest: v }),
  wave: 1,
  waveStatus: 'loot_phase', // 'loot_phase' | 'combat_phase'
  lootTimer: 15,
  enemiesRemaining: 0,
  playerHP: 100,
  ammo: 30,
  maxAmmo: 90,
  inventory: [...EMPTY_INVENTORY],
  activeSlotIndex: 0,
  score: 0,
  kills: 0,
  killStreak: 0,
  highScore: 0,

  startGame: (mode) => set((s) => ({
    gameState: 'playing',
    gameMode: mode,
    wave: 1,
    playerHP: 100,
    ammo: 90,
    maxAmmo: 90,
    inventory: [...STARTING_INVENTORY],
    activeSlotIndex: 0,
    waveStatus: 'loot_phase',
    lootTimer: 15,
    enemiesRemaining: 0,
    score: 0,
    kills: 0,
    killStreak: 0,
    highScore: s.highScore,
  })),

  addScore: (pts) => set((s) => {
    const score = s.score + pts
    return { score, highScore: Math.max(s.highScore, score) }
  }),

  addKill: (wave) => set((s) => {
    const streak = s.killStreak + 1
    const bonus  = Math.floor(100 * wave * (1 + streak * 0.1))
    const score  = s.score + bonus
    return { kills: s.kills + 1, killStreak: streak, score, highScore: Math.max(s.highScore, score) }
  }),

  resetStreak: () => set({ killStreak: 0 }),

  endGame: () => set({ gameState: 'game_over' }),

  takeDamage: (amount) => set((s) => {
    const newHP = Math.max(0, s.playerHP - amount)
    if (newHP === 0) setTimeout(() => get().endGame(), 500)
    // Trigger hit flash + reset streak via gameEffects
    import('../game/gameEffects.js').then(({ effects }) => { effects.hitFlash = 0.7 })
    return { playerHP: newHP, killStreak: 0 }
  }),

  heal: (amount) => set((s) => ({
    playerHP: Math.min(100, s.playerHP + amount),
  })),

  spendAmmo: (n) => set((s) => ({ ammo: Math.max(0, s.ammo - n) })),

  addAmmo: (n) => set((s) => ({ ammo: Math.min(999, s.ammo + n) })),

  setActiveSlot: (index) => set({
    activeSlotIndex: Math.max(0, Math.min(6, index)),
  }),

  addToInventory: (item) => {
    const inv = [...get().inventory]
    for (let i = 0; i < inv.length; i++) {
      if (inv[i]?.type === item.type) {
        const maxStack = item.type === 'medkit' ? 5 : 90
        if (inv[i].count < maxStack) {
          inv[i] = { ...inv[i], count: inv[i].count + (item.count || 1) }
          set({ inventory: inv })
          return true
        }
      }
    }
    const emptySlot = inv.findIndex((s) => s === null)
    if (emptySlot === -1) return false
    inv[emptySlot] = { ...item, count: item.count || 1 }
    set({ inventory: inv })
    return true
  },

  removeFromSlot: (index) => set((s) => {
    const inv = [...s.inventory]
    if (inv[index]?.count > 1) {
      inv[index] = { ...inv[index], count: inv[index].count - 1 }
    } else {
      inv[index] = null
    }
    return { inventory: inv }
  }),

  startCombatPhase: (zombieCount) => set({
    waveStatus: 'combat_phase',
    enemiesRemaining: zombieCount,
  }),

  enemyKilled: () => set((s) => {
    const remaining = s.enemiesRemaining - 1
    if (remaining <= 0) setTimeout(() => get().nextWave(), 1000)
    return { enemiesRemaining: remaining }
  }),

  nextWave: () => set((s) => ({
    wave: s.wave + 1,
    waveStatus: 'loot_phase',
    lootTimer: 15,
  })),

  tickLootTimer: () => set((s) => {
    if (s.waveStatus !== 'loot_phase') return {}
    const newTimer = s.lootTimer - 1
    if (newTimer <= 0) {
      const zombieCount = 5 + s.wave * 2
      setTimeout(() => get().startCombatPhase(zombieCount), 0)
      return { lootTimer: 0 }
    }
    return { lootTimer: newTimer }
  }),
}))
