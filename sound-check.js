import { synth, rate } from './src/spellwake/sound.js'
const frames = rate * 6
const pair = [new Float32Array(frames), new Float32Array(frames)]
function hit(t, kind, n) {
  synth(kind, n).forEach((a, k) => {
    const b = pair[k]
    for (let i = 0, j = Math.round(t * rate); i < a.length && j < frames; i++, j++) b[j] += a[i] * 0.83
  })
}
for (let i = 0; i < 3; i++) hit(i * 0.19, 'link', i + 1)
hit(0.56, 'cast', 3)
hit(0.66, 'gale')
hit(0.98, 'land')
for (let i = 0; i < 10; i++) hit(1.5 + i * 0.155, 'link', i + 1)
hit(3.12, 'cast', 10)
hit(3.19, 'nova')
hit(3.49, 'land')
hit(4, 'win')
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
    const v = pair[k][i]
    peak = Math.max(peak, Math.abs(v))
    file.writeInt16LE(Math.round(v * 32767), 44 + 4 * i + 2 * k)
  }
}
await Bun.write('Spellwake.wav', file)
console.log('peak', peak)
