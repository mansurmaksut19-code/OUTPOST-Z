export function InteractionHint({ text = 'Press E to interact' }) {
  return (
    <div className="fixed bottom-32 left-1/2 -translate-x-1/2 z-20 pointer-events-none select-none">
      <div className="bg-black/60 backdrop-blur-sm border border-cyan-400/30 rounded-lg px-4 py-2">
        <span className="font-mono text-xs text-cyan-300 tracking-widest uppercase">
          <kbd className="bg-cyan-500/20 border border-cyan-400/50 rounded px-1.5 py-0.5 mr-2 text-cyan-400">E</kbd>
          {text}
        </span>
      </div>
    </div>
  )
}
