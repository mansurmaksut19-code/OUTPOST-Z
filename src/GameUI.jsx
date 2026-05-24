import { useGameStore } from './store'

function Menu() {
  const startGame = useGameStore((state) => state.startGame)

  return (
    <div className="flex h-full w-full items-center justify-center bg-black/60">
      <div className="pointer-events-auto flex flex-col items-center gap-8">
        <h1 className="text-6xl font-black tracking-[0.35em] text-white drop-shadow-[0_0_24px_rgba(34,211,238,0.65)]">
          OUTPOST Z
        </h1>
        <button
          type="button"
          onClick={startGame}
          className="border border-cyan-300 bg-cyan-400 px-8 py-3 text-sm font-black tracking-[0.25em] text-black shadow-[0_0_28px_rgba(34,211,238,0.45)] transition hover:bg-white"
        >
          START MISSION
        </button>
      </div>
    </div>
  )
}

function PlayingHud() {
  const wave = useGameStore((state) => state.wave)
  const playerHp = useGameStore((state) => state.playerHp)
  const inventory = useGameStore((state) => state.inventory)
  const activeSlot = useGameStore((state) => state.activeSlot)

  return (
    <>
      <div className="absolute left-1/2 top-8 -translate-x-1/2 text-xl font-black tracking-[0.2em] text-white">
        WAVE: {wave}
      </div>

      <div className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2">
        <div className="absolute left-1/2 top-0 h-full w-0.5 -translate-x-1/2 bg-white" />
        <div className="absolute left-0 top-1/2 h-0.5 w-full -translate-y-1/2 bg-white" />
      </div>

      <div className="absolute bottom-8 left-8 w-64">
        <div className="mb-2 text-sm font-bold tracking-[0.18em] text-white">HP {playerHp}</div>
        <div className="h-5 border border-white/30 bg-black/60">
          <div
            className="h-full bg-red-500 transition-[width]"
            style={{ width: `${playerHp}%` }}
          />
        </div>
      </div>

      <div className="absolute bottom-7 left-1/2 flex -translate-x-1/2 gap-2 bg-black/50 p-2 backdrop-blur-md">
        {inventory.map((item, index) => (
          <div
            key={index}
            className={`flex h-14 w-14 items-center justify-center border-2 text-xs font-bold uppercase text-white ${
              index === activeSlot ? 'border-cyan-300' : 'border-white/20'
            }`}
          >
            {item ? (
              <span className="text-center leading-tight">
                {item.type}
                <br />
                {item.ammo}
              </span>
            ) : null}
          </div>
        ))}
      </div>
    </>
  )
}

function GameOver() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-black/70">
      <div className="text-5xl font-black tracking-[0.25em] text-red-500">GAME OVER</div>
    </div>
  )
}

export default function GameUI() {
  const gameState = useGameStore((state) => state.gameState)

  return (
    <div className="pointer-events-none fixed inset-0 z-50 font-mono">
      {gameState === 'menu' && <Menu />}
      {gameState === 'playing' && <PlayingHud />}
      {gameState === 'game_over' && <GameOver />}
    </div>
  )
}
