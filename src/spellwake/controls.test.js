import { expect, test } from 'bun:test'
import { begin, cast, extend, hint, preview, towers } from './game.js'
import { cursorStep, tileText, objectiveText, pathText } from './controls.js'

test('Cursor movement stays in bounds. Home and End stay on the active row.', () => {
  for (let i = 0; i < 25; i++) {
    const left = i - (i % 5)
    expect(cursorStep(i, 'Home')).toBe(left)
    expect(cursorStep(i, 'End')).toBe(left + 4)
    expect(cursorStep(i, 'ArrowLeft')).toBe(Math.max(left, i - 1))
    expect(cursorStep(i, 'ArrowRight')).toBe(Math.min(left + 4, i + 1))
    expect(cursorStep(i, 'ArrowUp')).toBe(i >= 5 ? i - 5 : i)
    expect(cursorStep(i, 'ArrowDown')).toBe(i < 20 ? i + 5 : i)
  }
  expect(cursorStep(5, 'Tab')).toBeUndefined()
})

test('Board speech identifies charms, incomplete groups, blockers and trail gates', () => {
  const s = begin()
  expect(tileText(s, 6)).toBe('Row 2, column 2, Ember tonic, Gale charm')
  const path = [0, 1, 6, 7]
  expect(pathText(path, preview(s, path))).toContain('Last group incomplete')
  expect(tileText(begin(17), 12)).toContain('Chained crate')
  const cat = begin(36)
  expect(tileText(cat, 12)).toContain('Locked')
  expect(tileText(cat, 12, [0, 1, 2])).toContain('Open')
  expect(tileText(cat, 2, [0])).toContain('1 fish left')
})

test('Labels include the current target and each mode has valid tile names', () => {
  for (const [i, t] of towers.entries()) {
    const s = begin(i, 15)
    for (let cell = 0; cell < 25; cell++) {
      expect(tileText(s, cell)).not.toMatch(/undefined|null|NaN|, $/)
    }
    const label = objectiveText(s, t.goal)
    expect(label).not.toMatch(/undefined|null|NaN/)
    if (t.boss) {
      expect(label).toContain(t.boss.counter)
      expect(label).toContain(t.boss.attack)
      if (t.weak) expect(label).toContain('with')
    }
    if (t.mode === 'spell') expect(label).toContain('Next')
    if (t.mode === 'vault') {
      expect(tileText(s, s.pairs[0])).toContain('Key 1')
      expect(tileText(s, s.pairs[1])).toContain('Lock 1, Needs key')
    }
    if (t.mode === 'route') expect(tileText(s, t.plan[0])).toContain('Flag')
  }
})

test('Hints can find loops, long stars, three groups and active keys', () => {
  const hit = (i) => {
    const s = begin(i, 0)
    const path = hint(s)
    expect(path.slice(1).reduce((p, j) => extend(s, p, j), [path[0]])).toEqual(path)
    return cast(s, path)
  }
  expect(hit(97).shape).toBe('loop')
  expect(hit(4).star).toBe(true)
  expect(hit(4).state.charged).toBe(true)
  expect(hit(15).gain).toBe(2)
  expect(hit(20).objective.locks).toBe(7)
})

test('The wand can save the final move and never suggests a cast after a loss', () => {
  const s = begin(1, 3)
  s.board.fill(0)
  s.bonuses.fill(0)
  s.bonuses[24] = 3
  s.moves = 1
  expect(cast(s, hint(s)).state.moves).toBe(2)
  s.moves = 0
  expect(hint(s)).toBeUndefined()
  for (const bad of [-1, 25, 1.2, undefined]) expect(extend(s, [0], bad)).toEqual([0])
})
