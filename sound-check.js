import { begin, cast, status, towers } from './src/spellwake/game.js'
import { castCues, castTiming, columnPan } from './src/spellwake/cast-feedback.js'
import { synth, rate, mixer, mixSample, masterGain, variations } from './src/spellwake/sound.js'
import { readReel } from './src/spellwake/foley.js'
const bank = readReel(await Bun.file('src/spellwake/foley.wav').bytes())
const next = variations()
const frames = rate * 19
const pair = [new Float32Array(frames), new Float32Array(frames)]
const events = []
const mix = mixer((at, kind, n, level, material, pan = 0) => {
  const event = { at, kind, n, level, material, pan, stop: Infinity }
  events.push(event)
  return (stop, fade) => Object.assign(event, { stop, fade })
})
// Short and long test boards use the same rules, timing and mixer from live play.
function swipe(t, path, interval, color, bonuses = []) {
  const state = begin(0, 29)
  if (color !== undefined) {
    state.bonuses.fill(0)
    path.forEach((i) => (state.board[i] = color))
    bonuses.forEach((type, k) => (state.bonuses[path[k]] = type))
  }
  path.forEach((i, k) => mix.play(t + k * interval, 'link', k + 1, state.board[i], columnPan(i)))
  const hit = cast(state, path)
  const at = t + (path.length - 1) * interval + 0.058
  const timing = castTiming(hit, 'energy')
  mix.cast(at, hit.count, castCues(towers[0], state, hit), {
    ...timing,
    size: hit.cleared.length,
    pan: columnPan(hit.pivot) * 0.5,
  })
  if (!status(hit.state) && hit.star) mix.play(at + (timing.removal + timing.fall) / 1000, 'star')
  return at + (timing.removal + timing.fall) / 1000
}

const trail = [0, 1, 6, 7, 8, 3, 4, 9, 14, 13, 12, 11, 10, 15, 20, 21, 22, 17]
swipe(0, trail.slice(0, 3), 0.154, 0)
swipe(1.14, trail.slice(0, 5), 0.138, 1)
swipe(2.62, trail.slice(0, 6), 0.115)
swipe(4.24, trail.slice(0, 8), 0.111, 2, [1, 4])
for (const [at, kind] of [
  [6.04, 'step'],
  [6.19, 'step'],
  [6.35, 'fish'],
  [6.52, 'step'],
  [6.69, 'key'],
  [6.85, 'purr'],
  [7.85, 'book'],
  [8.37, 'pages'],
  [8.86, 'torrent'],
  [9.58, 'prism'],
  [10.32, 'close'],
  [10.95, 'map'],
  [11.63, 'waypoint'],
  [12.12, 'manor'],
  [12.84, 'place'],
  [13.74, 'unlock'],
  [14.68, 'depart'],
])
  mix.play(at, kind)
const finish = swipe(15.43, trail, 0.072, 3, [2, 4, 5])
mix.play(finish, 'win')
mix.play(finish + 0.33, 'reveal')

for (const { at, kind, n, level, material, pan, stop, fade } of events) {
  const first = Math.round(at * rate)
  const end = Math.round((stop - at) * rate)
  const { variant, speed } = next(kind)
  const [left, right] = synth(kind, n, bank, variant, material)
  // Match StereoPannerNode's equal-power balance on two-channel input.
  const theta = (Math.abs(pan) * Math.PI) / 2
  const direct = Math.cos(theta)
  const cross = Math.sin(theta)
  for (let i = 0; i * speed < left.length - 1 && first + i < frames; i++) {
    const gain = i < end ? 1 : fade ? Math.max(0, 1 - (i - end) / (fade * rate)) : 0
    if (!gain) break
    const j = Math.floor(i * speed)
    const u = i * speed - j
    const amp = gain * level * masterGain
    const l = (left[j] + (left[j + 1] - left[j]) * u) * amp
    const r = (right[j] + (right[j + 1] - right[j]) * u) * amp
    pair[0][first + i] += pan > 0 ? l * direct : l + r * cross
    pair[1][first + i] += pan > 0 ? r + l * cross : r * direct
  }
}
const file = Buffer.alloc(frames * 4 + 44)
file.write('RIFF')
file.writeUInt32LE(file.length - 8, 4)
file.write('WAVEfmt ', 8)
file.writeUInt32LE(16, 16)
file.writeUInt16LE(1, 20)
file.writeUInt16LE(2, 22)
file.writeUInt32LE(rate, 24)
file.writeUInt32LE(rate * 4, 28)
file.writeUInt16LE(4, 32)
file.writeUInt16LE(16, 34)
file.write('data', 36)
file.writeUInt32LE(frames * 4, 40)
let peak = 0
for (let i = 0; i < frames; i++) {
  for (let k = 0; k < 2; k++) {
    const v = mixSample(pair[k][i])
    peak = Math.max(peak, Math.abs(v))
    file.writeInt16LE(Math.round(v * 32767), 44 + 4 * i + 2 * k)
  }
}
await Bun.write('Spellwake.wav', file)
console.log('peak', peak)
