import { test, expect } from 'bun:test'
import { synth, mixer, mixSample, variations, rate } from './sound.js'
import { readReel, cues } from './foley.js'
import cuts from './foley.json'

const bytes = await Bun.file(new URL('./foley.wav', import.meta.url)).bytes()
const bank = readReel(bytes)

test('The embedded recording has a complete mono PCM16 sample for every cut', () => {
  const header = new DataView(bytes.buffer, bytes.byteOffset)
  expect(header.getUint16(22, true)).toBe(1)
  expect(header.getUint32(24, true)).toBe(rate)
  expect(header.getUint16(34, true)).toBe(16)
  expect(header.getUint32(40, true)).toBe(bank.length * 2)
  for (const [offset, length] of Object.values(cuts)) {
    expect(offset + length).toBeLessThanOrEqual(bank.length)
    expect(bank.subarray(offset, offset + length).some((x) => Math.abs(x) > 0.1)).toBe(true)
  }
})

test('Each cue has two clean takes and a distinct waveform', () => {
  const prints = new Set()
  for (const name of Object.keys(cues)) {
    for (const variant of [0, 1]) {
      const channels = synth(name, 0, bank, variant)
      for (const channel of channels) {
        expect(channel.every((x) => Math.abs(x) < 0.8)).toBe(true)
        expect(channel.some((x) => Math.abs(x) > 0.015)).toBe(true)
        expect(Math.abs(channel.at(-1))).toBeLessThan(0.001)
      }
      prints.add(Bun.hash(channels[0]))
    }
  }
  expect(prints.size).toBe(Object.keys(cues).length * 2)
})

test('Repeated touches vary independently for each sound', () => {
  const next = variations()
  const speeds = new Set()
  for (let i = 0; i < 6; i++) {
    speeds.add(next('link').speed)
    if (!i) expect(next('book').speed).toBe(1)
  }
  expect(speeds.size).toBe(6)
  expect(next('link').speed).toBe(1)
})
test('The four tile types have distinct attacks at the same chain length', () => {
  const attacks = [0, 1, 2, 3].map((material) => synth('link', 3, bank, 0, material)[0].slice(0, 2400))
  expect(new Set(attacks.map((data) => Bun.hash(data))).size).toBe(4)
})
test('Rapid menu changes fade the previous sound', () => {
  const { events, mix } = record()
  mix.play(0, 'map')
  mix.play(0.1, 'waypoint')
  expect(events[0].stop).toBe(0.1)
  expect(events[0].fade).toBe(0.036)
  expect(events[1].stop).toBeUndefined()
})

function record() {
  const events = []
  const mix = mixer((at, kind, n, level) => {
    const event = { at, kind, n, level }
    events.push(event)
    return (stop, fade) => Object.assign(event, { stop, fade })
  })
  return { events, mix }
}

test('Five changes both the contact and release. Large casts have a longer tail.', () => {
  function energy(kind, n, start = 0) {
    return synth(kind, n).reduce((sum, ch) => sum + ch.slice(start).reduce((v, x) => v + x * x, 0), 0)
  }
  expect(energy('link', 5)).toBeGreaterThan(energy('link', 4) * 1.25)
  expect(energy('cast', 5)).toBeGreaterThan(energy('cast', 4) * 1.2)
  expect(energy('cast', 12, 4800)).toBeGreaterThan(energy('cast', 5, 4800))
})
test('A fast swipe keeps the latest contact and leaves room for the release', () => {
  const { events, mix } = record()
  for (let n = 1; n <= 25; n++) mix.play(0, 'link', n)
  mix.cast(0, 25, [])
  const audible = events.filter((e) => e.stop !== e.at)
  expect(audible.map((e) => e.kind)).toEqual(['link', 'link', 'cast', 'land'])
  expect(audible[1].n).toBe(25)
  expect(audible[2].at).toBeLessThan(0.09)
  expect(audible[0].stop).toBe(audible[1].at)
  expect(audible[1].stop).toBe(audible[2].at)
})
test('Backtracking and missed casts fade the last contact', () => {
  const { mix, events } = record()
  mix.play(0, 'link', 5)
  mix.play(0.09, 'back')
  mix.play(0.135, 'miss')
  expect(events[0].stop).toBe(0.09)
  expect(events[1].stop).toBe(0.135)
  for (const e of events.slice(0, 2)) expect(e.fade).toBeGreaterThan(0.01)
})
test('Simultaneous charms play once per type with reduced gain', () => {
  const { mix, events } = record()
  mix.cast(0, 8, ['time', 'nova', 'nova', 'gale', 'time'])
  expect(events.map((e) => e.kind)).toEqual(['cast', 'time', 'nova', 'gale', 'land'])
  const power = events.slice(1, 4).reduce((n, e) => n + e.level ** 2, 0)
  expect(power).toBeLessThan(0.5)
})
test('The master mix preserves quiet samples and leaves headroom for large peaks', () => {
  for (const level of [-4, -1, -0.51, 0, 0.25, 0.52, 1, 4]) {
    if (Math.abs(level) <= 0.52) expect(mixSample(level)).toBe(level)
    expect(Math.abs(mixSample(level))).toBeLessThanOrEqual(0.78)
  }
})

test('Manor sounds have a clean fade and leave headroom', () => {
  for (const name of ['unlock', 'place', 'welcome', 'purr']) {
    for (const data of synth(name)) {
      expect(data.every((sample) => Math.abs(sample) < 0.7)).toBe(true)
      expect(data.some((sample) => Math.abs(sample) > 0.05)).toBe(true)
      expect(Math.abs(data.at(-1))).toBeLessThan(0.001)
    }
  }
})
