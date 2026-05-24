export function Crosshair() {
  return (
    <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', zIndex: 20, pointerEvents: 'none' }}>
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <line x1="11" y1="2" x2="11" y2="8" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="11" y1="14" x2="11" y2="20" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="2" y1="11" x2="8" y2="11" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="14" y1="11" x2="20" y2="11" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="11" cy="11" r="1.5" fill="rgba(0,255,255,0.9)" />
      </svg>
    </div>
  )
}
