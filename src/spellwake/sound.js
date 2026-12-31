import { cues, readReel, layerEffects } from './foley.js'
import { random } from '../rules.js'
import { magicSound } from './magic-sounds.js'
import { boardSound } from './board-sounds.js'
import { interfaceSound } from './interface-sounds.js'
export { linkHz } from './board-sounds.js'

export const rate = 24000
const tau = 2 * Math.PI
const durations = {
  link: 0.33,
  step: 0.17,
  back: 0.19,
  miss: 0.29,
  fish: 0.3,
  key: 0.37,
  land: 0.21,
  win: 1.78,
  cast: 0.96,
  vanquish: 1.41,
  reveal: 0.87,
}
export function synth(kind, n = 0, bank, variant = 0, material = 0) {
  const length = Math.ceil(rate * (durations[kind] ?? 0.72))
  const left = new Float32Array(length),
    right = new Float32Array(length)
  const rng = random(101 + n)
  function tone(
    start,
    hz,
    level,
    life,
    { bend = 0, pan = 0, rise = 0.002, noise = 0, sweep = 0.021 } = {},
  ) {
    const from = Math.floor(start * rate)
    const end = Math.min(length, from + Math.ceil(life * rate * 7))
    const decay = Math.exp(-1 / (rate * life)),
      fall = Math.exp(-1 / (rate * sweep))
    const up = Math.exp(-1 / (rate * rise))
    let envelope = level,
      attack = 1,
      phase = 0,
      speed = bend
    for (let j = from; j < end; j++) {
      phase += ((hz + speed) * tau) / rate
      const y = (Math.sin(phase) + (noise ? (rng() - 0.5) * noise : 0)) * envelope * (1 - attack)
      left[j] += y * (1 - pan)
      right[j] += y * (1 + pan)
      attack *= up
      envelope *= decay
      speed *= fall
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
  const tools = { tone, mallet, air }
  const voiced =
    boardSound(kind, tools, n, material, variant) ||
    interfaceSound(kind, tools, variant) ||
    magicSound(kind, tools, variant)
  if (!voiced && (!bank || !cues[kind])) mallet(0, 324, 0.128, 0, 0.06)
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
const contacts = new Set(['link', 'back', 'step', 'fish', 'key'])
export function mixer(start) {
  let contact,
    navigation,
    pending = []
  const stopCast = (now) => {
    for (const fade of pending) fade(now, 0.035)
    pending = []
  }
  function play(now, kind, n = 0, material = 0, pan = 0) {
    if (contacts.has(kind)) {
      stopCast(now)
      const at =
        contact && contact.at > now ? contact.at : Math.max(now, (contact?.at ?? -1) + 0.037)
      contact?.fade(at, at === contact.at ? 0 : 0.014)
      contact = { at, fade: start(at, kind, n, 1, material, pan) }
      return
    }
    if (kind === 'miss' || kind === 'purr' || kind === 'cast') {
      contact?.fade(now, 0.014)
      contact = null
    }
    if (kind === 'star' || kind === 'charge' || kind === 'cast') {
      pending.push(start(now, kind, n, 0.84))
    } else if (cues[kind] && kind !== 'win') {
      navigation?.(now, 0.036)
      navigation = start(now, kind, n, 1)
    } else start(now, kind, n, 1)
  }
  function cast(
    now,
    count,
    charms,
    { removal = 195, landing = 365, size = count, quick = false, pan = 0 } = {},
  ) {
    stopCast(now)
    const at = Math.max(now, (contact?.at ?? -1) + 0.045)
    contact?.fade(at, 0.018)
    contact = null
    pending.push(start(at, 'cast', Math.min(12, count), 1, 0, pan))
    // Keep simultaneous effects inside the clear. The guardian and pearls move later.
    const effects = [...new Set(charms)]
    const blasts = effects.filter((kind) => kind !== 'impact' && kind !== 'pearl')
    const available = Math.max(0, now + removal / 1000 - at - 0.052)
    const spread = Math.min(0.048, available / Math.max(1, blasts.length - 1))
    const gain = (count >= 5 ? 0.69 : 0.85) / Math.sqrt(Math.max(1, blasts.length))
    for (const [i, kind] of blasts.entries()) {
      pending.push(start(at + 0.032 + i * spread, kind, 0, gain))
    }
    if (effects.includes('impact'))
      pending.push(start(quick ? at + 0.06 : now + 0.217, 'impact', 0, 0.81))
    if (quick && effects.includes('pearl')) pending.push(start(at + 0.067, 'pearl', 0, 0.6))
    if (quick || landing === null) return
    const floor = now + landing / 1000
    if (effects.includes('pearl')) pending.push(start(floor - 0.08, 'pearl', 0, 0.81))
    pending.push(start(floor, 'land', size >= 7 ? 7 : size >= 4 ? 4 : 3, 0.87))
  }
  function stop(now) {
    stopCast(now)
    contact?.fade(now, 0.012)
    navigation?.(now, 0.016)
    contact = navigation = null
  }
  return { play, cast, stop }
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

function decodeReel() {
  const encoded = document.getElementById('foley').textContent
  if (Uint8Array.fromBase64) return readReel(Uint8Array.fromBase64(encoded))
  const raw = atob(encoded)
  const bytes = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
  return readReel(bytes)
}

export function soundKit(enabled) {
  let ctx, output, bank
  const next = variations()
  const cache = new Map()
  const mix = mixer(start)
  const playing = new Set()
  // Decode during board setup. AudioContext creation still waits for a gesture.
  function prepare() {
    if (!enabled || bank || !window.AudioContext) return
    try {
      bank = decodeReel()
    } catch {
      // The synthesized layer can play even if a recording is unavailable.
      bank = null
    }
  }
  if (enabled) setTimeout(prepare, 0)
  function unlock() {
    if (!enabled || !window.AudioContext) return
    try {
      if (!ctx || ctx.state === 'closed') {
        ctx = new AudioContext({ latencyHint: 'interactive' })
        output = ctx.createGain()
        output.gain.value = masterGain
        const ceiling = ctx.createWaveShaper()
        ceiling.curve = Float32Array.from({ length: 4097 }, (_, i) => mixSample(i / 2048 - 1))
        output.connect(ceiling).connect(ctx.destination)
        if (bank === undefined) prepare()
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {})
    } catch {
      // A browser can deny audio output even after a user gesture.
      ctx?.close().catch(() => {})
      ctx = output = null
    }
  }
  function start(at, kind, n, level, material = 0, pan = 0) {
    const { variant, speed } = next(kind)
    const key = kind + ':' + n + ':' + variant + ':' + material
    if (!cache.has(key)) {
      const data = synth(kind, n, bank, variant, material)
      const buffer = ctx.createBuffer(2, data[0].length, rate)
      data.forEach((channel, i) => buffer.copyToChannel(channel, i))
      if (cache.size >= 96) cache.delete(cache.keys().next().value)
      cache.set(key, buffer)
    }
    const src = ctx.createBufferSource()
    src.buffer = cache.get(key)
    src.playbackRate.value = speed
    const voice = ctx.createGain()
    voice.gain.value = level
    src.connect(voice)
    if (pan && ctx.createStereoPanner) {
      const position = ctx.createStereoPanner()
      position.pan.value = pan
      voice.connect(position).connect(output)
    } else voice.connect(output)
    // A mute can arrive after a future crossfade was scheduled.
    let stop = Infinity
    function fade(when, duration) {
      if (when <= at) duration = 0
      if (!playing.has(fade) || when + duration >= stop) return
      stop = when + duration
      if (duration) {
        voice.gain.cancelScheduledValues(when)
        voice.gain.setValueAtTime(level, when)
        voice.gain.linearRampToValueAtTime(0, when + duration)
      }
      src.stop(stop)
    }
    playing.add(fade)
    src.onended = () => playing.delete(fade)
    src.start(at)
    return fade
  }
  function hush() {
    if (!ctx) return
    mix.stop(ctx.currentTime)
    for (const fade of playing) fade(ctx.currentTime, 0.012)
  }
  function play(kind, n, material, pan) {
    if (enabled && ctx && !document.hidden) mix.play(ctx.currentTime, kind, n, material, pan)
  }
  return {
    unlock,
    play,
    hush,
    cast(count, charms, options) {
      if (enabled && ctx && !document.hidden) mix.cast(ctx.currentTime, count, charms, options)
    },
    toggle() {
      enabled = !enabled
      if (enabled) unlock()
      else hush()
      if (ctx) output.gain.setTargetAtTime(enabled ? masterGain : 0, ctx.currentTime, 0.008)
      play('sound')
      return enabled
    },
  }
}
