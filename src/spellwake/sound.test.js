import { test, expect } from 'bun:test'
import { synth, mixer, mixSample } from './sound.js'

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
