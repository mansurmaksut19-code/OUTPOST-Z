import { useEffect } from 'react'
import { useGameStore } from '../store/useGameStore'

export function useMouseWheel(gameState) {
  useEffect(() => {
    const onWheel = (e) => {
      if (gameState !== 'playing') return
      const current = useGameStore.getState().activeSlotIndex
      const delta = e.deltaY > 0 ? 1 : -1
      useGameStore.getState().setActiveSlot(
        Math.max(0, Math.min(6, current + delta))
      )
    }
    window.addEventListener('wheel', onWheel)
    return () => window.removeEventListener('wheel', onWheel)
  }, [gameState])
}
