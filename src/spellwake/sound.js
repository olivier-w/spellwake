import { random } from '../rules.js'
export const rate = 24000
const tau = 2 * Math.PI
export const linkHz = (n) =>
  n < 3 ? 265 + n * 50 : 487 * 2 ** (((n - 3) * 0.161) / (1 + 0.035 * (n - 3)))

// Cues use a glass strike, an elastic low thump and a short stereo reflection.
// One sample per link length keeps the feedback in step with fast gestures.
export function synth(kind, n = 0) {
  const length = Math.ceil(rate * (kind === 'win' ? 1.85 : kind === 'cast' ? 1.06 : 0.72))
  const left = new Float32Array(length),
    right = new Float32Array(length)
  const rng = random(101 + n)
  function tone(start, hz, level, life, { bend = 0, pan = 0, rise = 0.002, noise = 0 } = {}) {
    const from = Math.floor(start * rate)
    const end = Math.min(length, from + Math.ceil(life * rate * 7))
    const decay = Math.exp(-1 / (rate * life)),
      sweep = Math.exp(-1 / (rate * 0.021))
    const up = Math.exp(-1 / (rate * rise))
    let envelope = level,
      attack = 1,
      phase = 0,
      speed = bend
    for (let j = from; j < end; j++) {
      phase += ((hz + speed) * tau) / rate
      const y = (Math.sin(phase) + (rng() - 0.5) * noise) * envelope * (1 - attack)
      left[j] += y * (1 - pan)
      right[j] += y * (1 + pan)
      attack *= up
      envelope *= decay
      speed *= sweep
    }
  }
  function bell(at, f, vol, pan = 0, life = 0.131) {
    tone(at, f, vol, life, { pan, bend: f * 0.011 })
    tone(at + 0.004, f * 2.006, vol * 0.46, life * 0.61, { pan: -pan, bend: 19 })
    tone(at, f * 3.98, vol * 0.21, life * 0.34, { pan, rise: 0.0008 })
    tone(at + 0.002, f * 2.71, vol * 0.115, life * 0.76, { pan: -pan, rise: 0.001 })
    tone(at + 0.011, f * 1.5, vol * 0.14, life * 1.4, { pan: -pan, rise: 0.006 })
    tone(at + 0.009, f * 0.996, vol * 0.36, life * 1.2, { pan: -pan, rise: 0.009 })
  }
  function click(f, v) {
    tone(0, f, v, 0.023, { bend: f * 1.7, noise: 0.28, rise: 0.0007 })
  }
  if (kind === 'link') {
    const charge = Math.min(1, Math.max(0, n - 2) / 8)
    const f = linkHz(n)
    click(121 + charge * 59, 0.151)
    bell(0.003, f, 0.16 + 0.049 * charge, n % 2 ? 0.115 : -0.115, n < 3 ? 0.084 : 0.158)
    if (n >= 3) {
      tone(0.01, f / 2, 0.118, 0.105, { bend: -15 })
      tone(0, 2700 + f, 0.045, 0.045, { bend: 20, noise: 0.43 })
      bell(0.038, f * 1.501, 0.035 + 0.066 * charge, -0.35)
    }
    if (n >= 5) bell(0.072, f * 2, 0.038 + 0.032 * charge, 0.34, 0.078)
    if (n >= 6 && n % 3 === 0) bell(0.119, f * 1.5, 0.082, -0.35, 0.114)
  } else if (kind === 'cast' || kind === 'win') {
    const win = kind === 'win'
    tone(0, 106, 0.32, 0.092, { bend: 165 })
    tone(0, 58, 0.15, 0.15, { bend: 36 })
    const coins = win ? 16 : Math.min(12, Math.max(3, n))
    for (let j = 0; j < coins; j++) {
      const t = 0.018 + j * (win ? 0.052 : 0.028) + rng() * 0.012
      const f = 1100 * 2 ** ((j / coins) * 0.76) * (0.82 + rng() * 0.42)
      bell(t, f, 0.076, j % 2 ? 0.4 : -0.4, 0.113)
      tone(t, f * 2, 0.042, 0.025, { noise: 0.65, bend: 60 })
      tone(t, f * 0.34, 0.076, 0.021, { bend: 80 })
    }
    if (win) {
      bell(0.44, 519, 0.156, -0.25, 0.32)
      bell(0.48, 779, 0.132, 0.24, 0.32)
      bell(0.52, 1040, 0.136, 0, 0.32)
    }
  } else if (kind === 'nova' || kind === 'gale' || kind === 'time') {
    const type = kind === 'nova' ? 1 : kind === 'gale' ? 2 : 3
    tone(0, 68, 0.22, 0.091, { bend: 321 })
    for (let j = 0; j < 13; j++) {
      const u = j / 12,
        pan = type === 2 ? u * 1.6 - 0.8 : Math.sin(j * 2) * 0.48
      tone(0.006 * j, 202 + u * 134, 0.026, 0.042, { bend: 290, pan, rise: 0.013, noise: 2.7 })
    }
    if (type === 1)
      for (let j = 0; j < 5; j++) bell(0.025 * j, 880 + rng() * 1450, 0.087, rng() - 0.5, 0.102)
    if (type === 3) {
      bell(0.04, 919, 0.21, -0.2)
      bell(0.17, 1380, 0.18, 0.2)
    }
  } else if (kind === 'land') {
    for (let j = 0; j < 4; j++) {
      tone(j * 0.021, 191 + rng() * 96, 0.095, 0.015, { bend: 79, noise: 0.63, pan: rng() - 0.5 })
      tone(j * 0.021, 1302 + rng() * 450, 0.038, 0.021, { pan: rng() - 0.5 })
    }
  } else if (kind === 'back') {
    tone(0, 188, 0.18, 0.058, { bend: 288 })
  } else if (kind === 'miss') {
    tone(0, 115, 0.21, 0.08, { bend: 114, noise: 0.08 })
  } else {
    click(254, 0.19)
    bell(0, 774, 0.16, 0.12, 0.071)
  }
  for (let i = 0; i < length; i++) {
    if (i > 1567) left[i] += right[i - 1567] * 0.139
    if (i > 2371) right[i] += left[i - 2371] * 0.145
    const fade = Math.min(1, (length - i) / 420)
    left[i] = Math.tanh(left[i]) * fade
    right[i] = Math.tanh(right[i]) * fade
  }
  return [left, right]
}

export function soundKit(enabled) {
  let ctx,
    output,
    queue = 0
  const cache = new Map()
  function unlock() {
    if (!enabled || !window.AudioContext) return
    if (!ctx) {
      ctx = new AudioContext({ latencyHint: 'interactive' })
      output = ctx.createGain()
      output.gain.value = 0.83
      output.connect(ctx.destination)
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
  }
  function play(kind, n = 0, delay = 0) {
    if (!enabled || !ctx) return
    const key = kind + n
    if (!cache.has(key)) {
      const data = synth(kind, n)
      const buffer = ctx.createBuffer(2, data[0].length, rate)
      data.forEach((channel, i) => buffer.copyToChannel(channel, i))
      cache.set(key, buffer)
    }
    const src = ctx.createBufferSource()
    src.buffer = cache.get(key)
    src.connect(output)
    let at = ctx.currentTime + delay
    if (kind === 'link' || kind === 'cast') {
      at = Math.max(at, queue)
      queue = at + (kind === 'link' ? 0.041 : 0)
    }
    src.start(at)
  }
  return {
    unlock,
    play,
    toggle() {
      enabled = !enabled
      unlock()
      if (ctx) output.gain.setTargetAtTime(enabled ? 0.83 : 0, ctx.currentTime, 0.008)
      play('tap')
      return enabled
    },
  }
}
