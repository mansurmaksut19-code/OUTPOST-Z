import { create } from 'zustand'

const createStartingInventory = () => [
  { type: 'pistol', ammo: 30 },
  null,
  null,
  null,
  null,
  null,
  null,
]

export const useGameStore = create((set) => ({
  gameState: 'menu',
  playerHp: 100,
  wave: 1,
  inventory: createStartingInventory(),
  activeSlot: 0,

  startGame: () =>
    set({
      gameState: 'playing',
      playerHp: 100,
      wave: 1,
      inventory: createStartingInventory(),
      activeSlot: 0,
    }),

  takeDamage: (amount = 10) =>
    set((state) => {
      if (state.gameState !== 'playing') return state

      const playerHp = Math.max(0, state.playerHp - amount)

      return {
        playerHp,
        gameState: playerHp <= 0 ? 'game_over' : state.gameState,
      }
    }),

  nextWave: () =>
    set((state) => ({
      wave: state.wave + 1,
    })),
}))
