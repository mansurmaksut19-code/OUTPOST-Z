import { useGameStore } from '../../store/useGameStore'
import { useEffect, useState } from 'react'

const S = {
  root: {
    position:'fixed', inset:0, zIndex:30, pointerEvents:'auto', userSelect:'none',
    background:'#020a0f',
    fontFamily:"'Courier New', Courier, monospace",
    overflow:'hidden',
    display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
  },
  grid: {
    position:'absolute', inset:0, zIndex:0,
    backgroundImage:`
      linear-gradient(rgba(0,255,200,.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,255,200,.04) 1px, transparent 1px)`,
    backgroundSize:'40px 40px',
  },
  scanline: {
    position:'absolute', left:0, right:0, height:2, zIndex:1,
    background:'linear-gradient(90deg,transparent,rgba(0,255,200,.18),transparent)',
    pointerEvents:'none',
  },
  vignette: {
    position:'absolute', inset:0, zIndex:2, pointerEvents:'none',
    background:'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,.85) 100%)',
  },
  content: { position:'relative', zIndex:10, display:'flex', flexDirection:'column', alignItems:'center', gap:28 },

  /* Title */
  titleWrap: { textAlign:'center' },
  titleSub:  { color:'#0af', fontSize:11, letterSpacing:'0.5em', marginBottom:8, opacity:0.5 },
  title:     { fontSize:72, fontWeight:900, letterSpacing:'0.25em', color:'#00ffe0',
               textShadow:'0 0 30px #00ffe0,0 0 80px rgba(0,255,200,.4)', lineHeight:1, margin:0 },
  titleLine: { height:1, margin:'10px auto 0', width:320,
               background:'linear-gradient(90deg,transparent,#00ffe0,transparent)' },

  /* Columns layout */
  cols: { display:'flex', gap:24, alignItems:'flex-start' },

  /* Panel */
  panel: {
    border:'1px solid rgba(0,255,200,.2)',
    background:'rgba(0,20,30,.7)',
    padding:'16px 20px',
    minWidth:220,
    position:'relative',
  },
  panelLabel: { color:'#00ffe0', fontSize:10, letterSpacing:'0.4em', marginBottom:12, opacity:0.6 },

  /* Corner brackets */
  cornerTL: { position:'absolute', top:-1, left:-1, width:10, height:10,
              borderTop:'2px solid #00ffe0', borderLeft:'2px solid #00ffe0' },
  cornerBR: { position:'absolute', bottom:-1, right:-1, width:10, height:10,
              borderBottom:'2px solid #00ffe0', borderRight:'2px solid #00ffe0' },

  /* Controls */
  ctrlRow:  { display:'grid', gridTemplateColumns:'90px 1fr', gap:'4px 12px', fontSize:12 },
  ctrlKey:  { color:'#00ffe0', opacity:0.8 },
  ctrlVal:  { color:'rgba(200,240,255,.5)' },

  /* Units */
  unitRow:  { display:'flex', alignItems:'center', gap:10, marginBottom:9, fontSize:12 },
  unitDot:  (status) => ({
    width:8, height:8, borderRadius:'50%', flexShrink:0,
    background: status==='ONLINE' ? '#00ff88' : status==='ENGAGED' ? '#ffaa00' : '#ff3344',
    boxShadow: status==='ONLINE' ? '0 0 6px #00ff88' : status==='ENGAGED' ? '0 0 6px #ffaa00' : '0 0 4px #ff3344',
  }),
  unitName: { color:'rgba(200,240,255,.7)', flex:1, letterSpacing:'0.1em' },
  unitStat: (status) => ({
    fontSize:10, letterSpacing:'0.2em',
    color: status==='ONLINE' ? '#00ff88' : status==='ENGAGED' ? '#ffaa00' : '#ff3344',
    opacity: 0.9,
  }),

  /* Threat */
  threatBar:  { height:4, background:'rgba(255,50,50,.15)', marginTop:6, marginBottom:2 },
  threatFill: (pct) => ({ height:'100%', width:`${pct}%`,
                          background:'linear-gradient(90deg,#ff2200,#ff6600)',
                          boxShadow:'0 0 8px #ff4400', transition:'width .5s' }),
  threatTxt:  { color:'#ff4400', fontSize:10, letterSpacing:'0.3em', opacity:0.7 },

  /* Buttons */
  btns: { display:'flex', gap:14 },
  btn: (accent) => ({
    padding:'13px 34px', border:`1px solid ${accent}`, background:'rgba(0,0,0,.4)',
    color:accent, fontFamily:"'Courier New',monospace", fontWeight:700,
    fontSize:13, letterSpacing:'0.25em', textTransform:'uppercase',
    cursor:'pointer', position:'relative', transition:'all .2s',
  }),
}

const UNITS = [
  { name:'UNIT ALPHA',   status:'ONLINE'  },
  { name:'UNIT BRAVO',   status:'ONLINE'  },
  { name:'UNIT CHARLIE', status:'ENGAGED' },
  { name:'UNIT DELTA',   status:'OFFLINE' },
]
const CONTROLS = [
  ['WASD',    'Move'],
  ['SHIFT',   'Sprint'],
  ['SPACE',   'Jump'],
  ['LMB',     'Fire'],
  ['E',       'Interact'],
  ['1–7',     'Select slot'],
]

export function MainMenu() {
  const startGame = useGameStore((s) => s.startGame)
  const [scanY, setScanY]     = useState(0)
  const [blink, setBlink]     = useState(true)
  const [threat, setThreat]   = useState(0)

  useEffect(() => {
    let y = 0
    const id = setInterval(() => {
      y = (y + 2) % window.innerHeight
      setScanY(y)
    }, 16)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const id = setInterval(() => setBlink(b => !b), 600)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    let t = 0
    const id = setInterval(() => {
      t = Math.min(t + 1, 72)
      setThreat(t)
    }, 30)
    return () => clearInterval(id)
  }, [])

  return (
    <div style={S.root}>
      {/* Animated grid background */}
      <div style={S.grid} />
      {/* Moving scanline */}
      <div style={{ ...S.scanline, top: scanY }} />
      {/* Vignette */}
      <div style={S.vignette} />

      <div style={S.content}>
        {/* ── Title ─────────────────────────────── */}
        <div style={S.titleWrap}>
          <div style={S.titleSub}>// TACTICAL SURVIVAL SYSTEM v2.4</div>
          <h1 style={S.title}>OUTPOST Z</h1>
          <div style={S.titleLine} />
        </div>

        {/* ── Two columns ──────────────────────── */}
        <div style={S.cols}>

          {/* Controls panel */}
          <div style={S.panel}>
            <div style={S.cornerTL} /><div style={S.cornerBR} />
            <div style={S.panelLabel}>◈ KEY BINDINGS</div>
            <div style={S.ctrlRow}>
              {CONTROLS.map(([k,v]) => (
                <><span style={S.ctrlKey} key={k}>{k}</span>
                  <span style={S.ctrlVal} key={v}>— {v}</span></>
              ))}
            </div>
          </div>

          {/* Unit status panel */}
          <div style={S.panel}>
            <div style={S.cornerTL} /><div style={S.cornerBR} />
            <div style={S.panelLabel}>◈ SQUAD STATUS</div>
            {UNITS.map(u => (
              <div style={S.unitRow} key={u.name}>
                <div style={{
                  ...S.unitDot(u.status),
                  opacity: u.status === 'OFFLINE' ? (blink ? 1 : 0.3) : 1,
                }} />
                <span style={S.unitName}>{u.name}</span>
                <span style={S.unitStat(u.status)}>{u.status}</span>
              </div>
            ))}

            {/* Threat level */}
            <div style={{ marginTop:14 }}>
              <div style={S.threatTxt}>THREAT LEVEL</div>
              <div style={S.threatBar}><div style={S.threatFill(threat)} /></div>
              <div style={{ ...S.threatTxt, textAlign:'right' }}>{threat}%</div>
            </div>
          </div>
        </div>

        {/* ── Deploy buttons ───────────────────── */}
        <div style={S.btns}>
          <button
            style={S.btn('#00ffe0')}
            onMouseEnter={e => { e.target.style.background='rgba(0,255,200,.12)'; e.target.style.boxShadow='0 0 24px rgba(0,255,200,.3)' }}
            onMouseLeave={e => { e.target.style.background='rgba(0,0,0,.4)'; e.target.style.boxShadow='none' }}
            onClick={() => startGame('solo')}
          >
            ▶ DEPLOY SOLO
          </button>
          <button
            style={S.btn('#4488ff')}
            onMouseEnter={e => { e.target.style.background='rgba(68,136,255,.12)'; e.target.style.boxShadow='0 0 24px rgba(68,136,255,.3)' }}
            onMouseLeave={e => { e.target.style.background='rgba(0,0,0,.4)'; e.target.style.boxShadow='none' }}
            onClick={() => startGame('squad')}
          >
            ◈ DEPLOY SQUAD
          </button>
        </div>

        {/* Boot status line */}
        <div style={{ color:'rgba(0,255,200,.3)', fontSize:10, letterSpacing:'0.3em' }}>
          {blink ? '█' : ' '} SYS READY — ALL SYSTEMS NOMINAL — AWAITING DEPLOY ORDER
        </div>
      </div>
    </div>
  )
}
