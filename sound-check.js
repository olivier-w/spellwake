import { synth, rate, mixer, mixSample, masterGain } from './src/spellwake/sound.js'
const frames = rate * 8
const pair = [new Float32Array(frames), new Float32Array(frames)]
const events = []
const mix = mixer((at, kind, n, level) => {
  const event = { at, kind, n, level, stop: Infinity }
  events.push(event)
  return (stop, fade) => Object.assign(event, { stop, fade })
})
function swipe(t, count, interval, charms = []) {
  for (let i = 0; i < count; i++) mix.play(t + i * interval, 'link', i + 1)
  mix.cast(t + count * interval, count, charms)
}
swipe(0, 3, 0.15)
swipe(1.3, 5, 0.14)
swipe(3, 8, 0.115, ['gale'])
swipe(5, 18, 0.078, ['nova', 'nova', 'time'])
for (const { at, kind, n, level, stop, fade } of events) {
  const first = Math.round(at * rate)
  const end = Math.round((stop - at) * rate)
  synth(kind, n).forEach((a, k) => {
    for (let i = 0; i < a.length && i + first < frames; i++) {
      const gain = i < end ? 1 : fade ? Math.max(0, 1 - (i - end) / (fade * rate)) : 0
      if (!gain) break
      pair[k][i + first] += a[i] * level * gain * masterGain
    }
  })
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
