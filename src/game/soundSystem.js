// Procedural Web Audio API sounds — no external files needed
let _ctx = null
function ctx() {
  if (!_ctx) {
    try { _ctx = new (window.AudioContext || window.webkitAudioContext)() } catch { return null }
  }
  if (_ctx.state === 'suspended') _ctx.resume()
  return _ctx
}

function noise(ac, duration, gain = 1) {
  const buf = ac.createBuffer(1, ac.sampleRate * duration, ac.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1)
  const src = ac.createBufferSource(); src.buffer = buf
  const g = ac.createGain(); g.gain.value = gain
  src.connect(g); return { src, gain: g }
}

function osc(ac, freq, type = 'sine') {
  const o = ac.createOscillator(); o.type = type; o.frequency.value = freq
  const g = ac.createGain()
  o.connect(g); return { osc: o, gain: g }
}

// ── Gunshot ───────────────────────────────────────────────────────────────
export function playShoot() {
  const ac = ctx(); if (!ac) return
  const now = ac.currentTime
  const master = ac.createGain(); master.gain.value = 0.55; master.connect(ac.destination)

  // Noise burst (body of shot)
  const { src: ns, gain: ng } = noise(ac, 0.12, 1)
  ng.gain.setValueAtTime(1.8, now)
  ng.gain.exponentialRampToValueAtTime(0.001, now + 0.12)
  const lp = ac.createBiquadFilter(); lp.type = 'bandpass'
  lp.frequency.value = 800; lp.Q.value = 0.8
  ng.connect(lp); lp.connect(master); ns.start(now); ns.stop(now + 0.12)

  // Low thud
  const { osc: o, gain: og } = osc(ac, 80, 'sine')
  og.gain.setValueAtTime(1.2, now)
  og.gain.exponentialRampToValueAtTime(0.001, now + 0.08)
  og.connect(master); o.start(now); o.stop(now + 0.08)
}

// ── Zombie hit ────────────────────────────────────────────────────────────
export function playHit() {
  const ac = ctx(); if (!ac) return
  const now = ac.currentTime
  const master = ac.createGain(); master.gain.value = 0.3; master.connect(ac.destination)

  const { src: ns, gain: ng } = noise(ac, 0.06, 1)
  ng.gain.setValueAtTime(0.8, now)
  ng.gain.exponentialRampToValueAtTime(0.001, now + 0.06)
  const lp = ac.createBiquadFilter(); lp.type = 'highpass'; lp.frequency.value = 1200
  ng.connect(lp); lp.connect(master); ns.start(now); ns.stop(now + 0.06)
}

// ── Zombie death groan ────────────────────────────────────────────────────
export function playZombieDeath() {
  const ac = ctx(); if (!ac) return
  const now = ac.currentTime
  const master = ac.createGain(); master.gain.value = 0.25; master.connect(ac.destination)

  const { osc: o, gain: og } = osc(ac, 120 + Math.random() * 60, 'sawtooth')
  o.frequency.exponentialRampToValueAtTime(40, now + 0.4)
  og.gain.setValueAtTime(0.5, now)
  og.gain.exponentialRampToValueAtTime(0.001, now + 0.4)
  og.connect(master); o.start(now); o.stop(now + 0.4)
}

// ── Player takes damage ───────────────────────────────────────────────────
export function playPlayerHit() {
  const ac = ctx(); if (!ac) return
  const now = ac.currentTime
  const master = ac.createGain(); master.gain.value = 0.4; master.connect(ac.destination)

  const { src: ns, gain: ng } = noise(ac, 0.18, 1)
  ng.gain.setValueAtTime(0.6, now)
  ng.gain.exponentialRampToValueAtTime(0.001, now + 0.18)
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 400
  ng.connect(lp); lp.connect(master); ns.start(now); ns.stop(now + 0.18)

  const { osc: o, gain: og } = osc(ac, 200, 'sine')
  o.frequency.exponentialRampToValueAtTime(80, now + 0.2)
  og.gain.setValueAtTime(0.3, now)
  og.gain.exponentialRampToValueAtTime(0.001, now + 0.2)
  og.connect(master); o.start(now); o.stop(now + 0.2)
}

// ── Reload click ──────────────────────────────────────────────────────────
export function playReload() {
  const ac = ctx(); if (!ac) return
  const now = ac.currentTime
  const master = ac.createGain(); master.gain.value = 0.35; master.connect(ac.destination)

  const { src: ns, gain: ng } = noise(ac, 0.04, 1)
  ng.gain.setValueAtTime(1, now)
  ng.gain.exponentialRampToValueAtTime(0.001, now + 0.04)
  const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3000
  ng.connect(hp); hp.connect(master); ns.start(now); ns.stop(now + 0.04)

  const { src: ns2, gain: ng2 } = noise(ac, 0.04, 1)
  ng2.gain.setValueAtTime(1, now + 0.25)
  ng2.gain.exponentialRampToValueAtTime(0.001, now + 0.29)
  ng2.connect(hp); ns2.start(now + 0.25); ns2.stop(now + 0.29)
}

// ── Empty click ───────────────────────────────────────────────────────────
export function playEmpty() {
  const ac = ctx(); if (!ac) return
  const now = ac.currentTime
  const master = ac.createGain(); master.gain.value = 0.2; master.connect(ac.destination)
  const { src: ns, gain: ng } = noise(ac, 0.02)
  ng.gain.setValueAtTime(0.4, now)
  ng.gain.exponentialRampToValueAtTime(0.001, now + 0.02)
  const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 5000
  ng.connect(hp); hp.connect(master); ns.start(now); ns.stop(now + 0.02)
}

// ── Wave start alarm ──────────────────────────────────────────────────────
export function playWaveStart() {
  const ac = ctx(); if (!ac) return
  const now = ac.currentTime
  const master = ac.createGain(); master.gain.value = 0.3; master.connect(ac.destination)
  ;[0, 0.18, 0.36].forEach((t, i) => {
    const { osc: o, gain: og } = osc(ac, 220 + i * 110, 'square')
    og.gain.setValueAtTime(0.4, now + t)
    og.gain.exponentialRampToValueAtTime(0.001, now + t + 0.15)
    og.connect(master); o.start(now + t); o.stop(now + t + 0.15)
  })
}

// ── Kill streak sound ─────────────────────────────────────────────────────
export function playStreak() {
  const ac = ctx(); if (!ac) return
  const now = ac.currentTime
  const master = ac.createGain(); master.gain.value = 0.35; master.connect(ac.destination)
  ;[440, 550, 660, 880].forEach((f, i) => {
    const { osc: o, gain: og } = osc(ac, f, 'sine')
    og.gain.setValueAtTime(0.3, now + i * 0.06)
    og.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.1)
    og.connect(master); o.start(now + i * 0.06); o.stop(now + i * 0.06 + 0.1)
  })
}
