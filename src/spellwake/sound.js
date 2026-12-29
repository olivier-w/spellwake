import { cues, readReel, layerEffects } from './foley.js'
import { random } from '../rules.js'
export const rate = 24000
const tau = 2 * Math.PI
// A small jump on five, then progressively smaller steps within the same octave.
export const linkHz = (n) => (n < 5 ? 238 + 28 * (n - 1) : 370 + 76 * (1 - Math.exp(-(n - 5) / 4)))
const charge = (n) => Math.min(1, Math.max(0, (n - 5) / 7))

export function synth(kind, n = 0, bank, variant = 0, material = 0) {
  const length = Math.ceil(
    rate *
      (kind === 'link'
        ? 0.39
        : kind === 'win'
          ? 1.85
          : kind === 'cast'
            ? 1.06
            : ['enchant', 'unlock', 'welcome', 'relics', 'spells', 'vanquish'].includes(kind)
              ? 1.41
              : 0.72),
  )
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
  function mallet(t, f, v, pan = 0, life = 0.107) {
    tone(t, f, v, life, { pan, bend: f * 0.009, rise: 0.003 })
    tone(t + 0.004, f * 2.008, v * 0.24, life * 0.45, { pan: -pan, rise: 0.003 })
    tone(t, f * 3.11, v * 0.073, 0.022, { pan, rise: 0.0018 })
    tone(t + 0.008, f * 0.998, v * 0.21, life * 1.26, { pan: -pan, rise: 0.012 })
  }
  function air(t, duration, v, sweep = false) {
    let smooth = 0,
      slow = 0
    for (let i = 0; i < duration * rate; i++) {
      const u = i / (duration * rate)
      smooth += (rng() - 0.5 - smooth) * 0.3
      slow += (smooth - slow) * 0.046
      const sample = (smooth - slow) * Math.sin(u * Math.PI) ** 2 * v
      const j = Math.floor(t * rate) + i
      left[j] += sample * (sweep ? 1.5 - u : 1)
      right[j + 17] += sample * (sweep ? 0.5 + u : 1)
    }
  }
  if (kind === 'link') {
    const power = charge(n)
    const f = linkHz(n)
    tone(0, 153, 0.177, 0.021, { bend: 180, rise: 0.001 })
    air(0, 0.023, 0.19)
    mallet(
      0.003,
      f,
      n >= 5 ? 0.213 : 0.185,
      n % 2 ? 0.09 : -0.09,
      [0.075, 0.064, 0.056, 0.087][material],
    )
    if (n >= 3)
      tone(0.006, f / 2, n >= 5 ? 0.132 + power * 0.035 : 0.071, 0.084, { bend: 8, rise: 0.005 })
    if (n >= 5) {
      // A rounded pop on the fifth contact. Later hits widen and gain a lower resonance.
      tone(0.002, f * 1.5, 0.092, 0.056, { bend: -125, rise: 0.004, pan: 0.14 })
      tone(0.012, f * 0.75, 0.058 + power * 0.055, 0.105, { pan: -0.14, rise: 0.009 })
      if (n >= 8) tone(0.009, f * 1.25, 0.048, 0.074, { rise: 0.014, pan: 0.22 })
      if (n === 5 || n % 4 === 0) tone(0.009, f * 2, 0.073, 0.09, { rise: 0.009, pan: -0.14 })
    }
  } else if (kind === 'cast' && n >= 5) {
    const power = charge(n)
    const f = 252 + power * 36
    // One soft impact opening into a chord. Length and fullness carry the reward.
    tone(0, f / 2, 0.208, 0.105, { bend: 94, rise: 0.003 })
    air(0, 0.18, 0.14, true)
    mallet(0.007, f, 0.185, -0.12, 0.135 + power * 0.055)
    tone(0.015, f * 1.5, 0.126, 0.195 + power * 0.05, { pan: 0.15, rise: 0.017, bend: -32 })
    mallet(0.057, f * 2, 0.116, -0.13, 0.164 + power * 0.044)
    tone(0.067, f * 3, 0.038, 0.117, { rise: 0.023, pan: 0.11 })
    if (n >= 8) tone(0.023, f * 1.25, 0.082, 0.21, { rise: 0.023, pan: 0.2 })
    if (n >= 12) tone(0.035, f * 0.75, 0.085, 0.25, { rise: 0.026, pan: -0.08 })
  } else if (kind === 'cast' || kind === 'win') {
    const win = kind === 'win'
    tone(0, 112, 0.16, 0.096, { bend: 36, rise: 0.006 })
    air(0, 0.23, 0.13)
    mallet(0.012, win ? 264 : 226, 0.147, -0.18, win ? 0.27 : 0.16)
    tone(0.042, win ? 396 : 339, 0.1, win ? 0.39 : 0.18, { pan: 0.21, rise: 0.039 })
    if (win) tone(0.065, 528, 0.08, 0.36, { pan: -0.12, rise: 0.063 })
    if (win) tone(0.11, 132, 0.13, 0.45, { rise: 0.085 })
  } else if (kind === 'unlock') {
    tone(0, 145, 0.19, 0.062, { bend: 98 })
    mallet(0.11, 361, 0.175)
    air(0.14, 0.35, 0.153, true)
    tone(0.27, 188, 0.181, 0.17, { bend: -47, rise: 0.018 })
    mallet(0.31, 376, 0.114, 0.15, 0.154)
    tone(0.34, 564, 0.069, 0.148, { rise: 0.023 })
  } else if (kind === 'place' || kind === 'welcome') {
    air(0, 0.195, 0.139, true)
    tone(0.302, 127, 0.196, 0.075, { bend: 113 })
    mallet(0.33, kind === 'welcome' ? 390 : 302, 0.176)
    tone(0.35, 453, 0.075, 0.127, { rise: 0.034 })
    if (kind === 'welcome') mallet(0.46, 487, 0.124, 0.18)
  } else if (kind === 'purr') {
    for (let i = 0; i < 12; i++) tone(i * 0.029, 147, 0.084, 0.027, { bend: 88, rise: 0.005 })
    tone(0.014, 353, 0.074, 0.094, { bend: -129, rise: 0.019 })
  } else if (kind === 'vanquish') {
    air(0, 0.305, 0.149, true)
    tone(0.36, 88, 0.236, 0.169, { bend: 164 })
    mallet(0.418, 331, 0.116, -0.19, 0.189)
    mallet(0.516, 496, 0.098, 0.19, 0.164)
  } else if (kind === 'impact' || kind === 'attack-storm' || kind === 'attack-stone') {
    tone(0.075, kind === 'impact' ? 116 : 78, 0.166, 0.096, { bend: 129 })
  } else if (kind === 'nova') {
    tone(0.003, 92, 0.21, 0.135, { bend: 129, rise: 0.005 })
    tone(0.029, 184, 0.095, 0.13, { bend: 54, rise: 0.014 })
    air(0.008, 0.24, 0.192)
  } else if (kind === 'gale') {
    air(0, 0.255, 0.27, true)
    tone(0, 236, 0.064, 0.096, { bend: -87, rise: 0.042 })
  } else if (kind === 'time') {
    mallet(0, 335, 0.132, -0.15)
    mallet(0.146, 252, 0.11, 0.15)
  } else if (kind === 'land') {
    for (let j = 0; j < 3; j++) {
      tone(j * 0.027, 175 + rng() * 58, 0.087, 0.019, { bend: 32, pan: rng() - 0.5 })
      tone(j * 0.027, 517 + rng() * 93, 0.036, 0.016, { pan: rng() - 0.5 })
    }
  } else if (kind === 'back') {
    tone(0, 185, 0.143, 0.042, { bend: 65 })
  } else if (kind === 'miss') {
    tone(0, 129, 0.15, 0.078, { bend: 39 })
  } else if (kind === 'timeout' || kind === 'spent') {
    tone(0, kind === 'timeout' ? 192 : 139, 0.132, 0.142, { bend: 67, rise: 0.012 })
  } else if (kind === 'waypoint' || kind === 'inspect' || kind === 'ink') {
    mallet(0, kind === 'waypoint' ? 276 : kind === 'inspect' ? 375 : 319, 0.104, 0, 0.06)
  } else if (kind === 'room' || kind === 'piece' || kind === 'compass') {
    tone(0, kind === 'room' ? 121 : kind === 'piece' ? 211 : 326, 0.106, 0.039, { bend: 73 })
  } else if (kind === 'hint' || kind === 'sound') {
    mallet(0, kind === 'hint' ? 416 : 327, 0.12, 0, 0.112)
  } else if (!bank || !cues[kind]) mallet(0, 324, 0.155, 0, 0.06)
  if (bank) layerEffects(left, right, rate, bank, kind, n, variant, material)
  for (let i = 0; i < length; i++) {
    if (i > 1567) left[i] += right[i - 1567] * 0.086
    if (i > 2371) right[i] += left[i - 2371] * 0.093
    const fade = Math.min(1, (length - i) / 420)
    left[i] = Math.tanh(left[i]) * fade
    right[i] = Math.tanh(right[i]) * fade
  }
  return [left, right]
}

// Leave ordinary sounds untouched. Round off combined peaks below full scale.
export function mixSample(x) {
  const level = Math.abs(x)
  return level <= 0.52 ? x : Math.sign(x) * (0.52 + 0.26 * Math.tanh((level - 0.52) / 0.26))
}
export const masterGain = 0.83

// The game and preview share the same timing. A new contact replaces a pending
// contact, or fades the current one over 14 ms. A fast swipe never builds a queue.
export function mixer(start) {
  let contact, navigation
  function play(now, kind, n = 0, material = 0) {
    if (kind === 'link' || kind === 'back') {
      const at =
        contact && contact.at > now ? contact.at : Math.max(now, (contact?.at ?? -1) + 0.037)
      contact?.fade(at, at === contact.at ? 0 : 0.014)
      contact = { at, fade: start(at, kind, n, 1, material) }
      return
    }
    if (kind === 'miss') {
      contact?.fade(now, 0.014)
      contact = null
    }
    if (cues[kind] && kind !== 'win') {
      navigation?.(now, 0.036)
      navigation = start(now, kind, n, 1)
    } else start(now, kind, n, 1)
  }
  function cast(now, count, charms) {
    const at = Math.max(now, (contact?.at ?? -1) + 0.045)
    contact?.fade(at, 0.018)
    contact = null
    start(at, 'cast', Math.min(12, count), 1)
    const unique = [...new Set(charms)]
    unique.forEach((kind, i) =>
      start(at + 0.085 + i * 0.067, kind, 0, (count >= 5 ? 0.57 : 0.82) / Math.sqrt(unique.length)),
    )
    start(at + (unique.length ? 0.382 : 0.321), 'land', 0, count >= 5 ? 0.68 : 1)
  }
  return { play, cast }
}

export function variations() {
  const takes = new Map()
  const speeds = [0, -0.013, 0.027, 0.009, -0.026, 0.019]
  return (kind) => {
    const take = ((takes.get(kind) ?? -1) + 1) % speeds.length
    takes.set(kind, take)
    return { variant: take % 2, speed: 1 + speeds[take] * (kind === 'link' ? 0.27 : 1) }
  }
}

export function soundKit(enabled) {
  let ctx, output, bank
  const next = variations()
  const cache = new Map()
  const mix = mixer(start)
  function unlock() {
    try {
      connect()
    } catch {
      // A browser can deny audio output even after a user gesture.
      ctx?.close().catch(() => {})
      ctx = output = null
    }
  }
  function connect() {
    if (!enabled || !window.AudioContext) return
    if (!ctx || ctx.state === 'closed') {
      const encoded = document.getElementById('foley').textContent
      bank = readReel(Uint8Array.from(atob(encoded), (ch) => ch.charCodeAt(0)))
      ctx = new AudioContext({ latencyHint: 'interactive' })
      output = ctx.createGain()
      output.gain.value = masterGain
      const ceiling = ctx.createWaveShaper()
      ceiling.curve = Float32Array.from({ length: 4097 }, (_, i) => mixSample(i / 2048 - 1))
      output.connect(ceiling).connect(ctx.destination)
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
  }
  function start(at, kind, n, level, material = 0) {
    const { variant, speed } = next(kind)
    const key = kind + n + ':' + variant + ':' + material
    if (!cache.has(key)) {
      const data = synth(kind, n, bank, variant, material)
      const buffer = ctx.createBuffer(2, data[0].length, rate)
      data.forEach((channel, i) => buffer.copyToChannel(channel, i))
      cache.set(key, buffer)
    }
    const src = ctx.createBufferSource()
    src.buffer = cache.get(key)
    src.playbackRate.value = speed
    const voice = ctx.createGain()
    voice.gain.value = level
    src.connect(voice).connect(output)
    src.start(at)
    return (when, duration) => {
      if (duration) {
        voice.gain.setValueAtTime(level, when)
        voice.gain.linearRampToValueAtTime(0, when + duration)
      }
      src.stop(when + duration)
    }
  }
  function play(kind, n, material) {
    if (enabled && ctx) mix.play(ctx.currentTime, kind, n, material)
  }
  return {
    unlock,
    play,
    cast(count, charms) {
      if (enabled && ctx) mix.cast(ctx.currentTime, count, charms)
    },
    toggle() {
      enabled = !enabled
      unlock()
      if (ctx) output.gain.setTargetAtTime(enabled ? masterGain : 0, ctx.currentTime, 0.008)
      play('sound')
      return enabled
    },
  }
}
