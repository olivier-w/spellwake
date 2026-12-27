import { expect, test } from 'bun:test'
import { hapticKit, preference, strengths } from './haptics.js'

test('Links build from selection to heavy impacts. Backtracking resets the strength.', () => {
  const cues = []
  let now = 0
  const haptics = hapticKit((cue) => cues.push(cue), 'Med', { now: () => now })
  for (let n = 1; n <= 7; n++) {
    now += 90
    haptics.link(n)
  }
  now += 120
  haptics.back()
  expect(cues).toEqual(['tick', 'tick', 'light', 'light', 'medium', 'medium', 'heavy', 'tick'])
})

test('Quick swipes combine simultaneous contacts. Cancel stops delayed pulses.', async () => {
  const cues = []
  const haptics = hapticKit((cue) => cues.push(cue), 'Med', { now: () => 0 })
  haptics.link(1)
  haptics.link(2)
  haptics.link(3)
  await Bun.sleep(70)
  expect(cues).toEqual(['tick', 'light'])
  haptics.link(9)
  haptics.cancel()
  await Bun.sleep(120)
  expect(cues).toEqual(['tick', 'light'])
})

test('An enchanted long cast has a second impact. Disabling haptics stops all cues.', async () => {
  const cues = []
  const haptics = hapticKit((cue) => cues.push(cue), 'Med')
  haptics.cast(6, true)
  await Bun.sleep(150)
  expect(cues).toEqual(['heavy', 'rigid'])
  haptics.win()
  haptics.setStrength('Off')
  haptics.link(9)
  haptics.back()
  haptics.cast(9, true)
  haptics.win()
  await Bun.sleep(120)
  expect(cues).toEqual(['heavy', 'rigid', 'success'])
  haptics.setStrength('High')
  expect(cues.at(-1)).toBe('heavy')
})
test('Haptic settings preview the fifth link and preserve a saved Off setting', () => {
  const cues = []
  const haptics = hapticKit((cue) => cues.push(cue), 'Off')
  for (const strength of strengths) {
    haptics.setStrength(strength)
    expect(preference({ strength })).toBe(strength)
  }
  expect(cues).toEqual(['light', 'medium', 'heavy'])
  expect(preference({ touchEnabled: false })).toBe('Off')
  expect(preference()).toBe('High')
})
test('High starts with an impact and accents the sixth link', async () => {
  const cues = []
  let now = 0
  const haptics = hapticKit((cue) => cues.push(cue), 'High', { now: () => now })
  for (let i = 1; i <= 6; i++) {
    now += 80
    haptics.link(i)
  }
  await Bun.sleep(116)
  expect(cues).toEqual(['light', 'light', 'medium', 'medium', 'heavy', 'heavy', 'rigid'])
})
