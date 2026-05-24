import { useGameStore } from '../../store/useGameStore'

const ICONS = {
  medkit: '💊',
  ammo: '🔶',
  weapon_rifle: '🔫',
  weapon_pistol: '🔫',
}
const KEYS = ['1', '2', '3', '4', '5', '6', '7']

export function Hotbar() {
  const inventory = useGameStore((s) => s.inventory)
  const activeSlotIndex = useGameStore((s) => s.activeSlotIndex)
  const setActiveSlot = useGameStore((s) => s.setActiveSlot)

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-20 select-none">
      {inventory.map((item, i) => (
        <button
          key={i}
          onClick={() => setActiveSlot(i)}
          className={`w-14 h-14 rounded-lg border flex flex-col items-center justify-center
            relative transition-all duration-150 bg-black/40 backdrop-blur-md cursor-pointer
            ${activeSlotIndex === i
              ? 'border-cyan-400 shadow-[0_0_14px_2px_rgba(0,255,255,0.5)] scale-110'
              : 'border-cyan-500/20 hover:border-cyan-500/50'}`}
        >
          <span className="absolute top-0.5 left-1 text-[10px] text-cyan-400/50 font-mono">{KEYS[i]}</span>
          {item ? (
            <>
              <span className="text-lg leading-none">{ICONS[item.type] ?? '📦'}</span>
              {item.count > 1 && (
                <span className="text-[9px] text-cyan-300 font-mono mt-0.5">{item.count}</span>
              )}
            </>
          ) : (
            <span className="text-cyan-800/30 text-xs font-mono">—</span>
          )}
        </button>
      ))}
    </div>
  )
}
