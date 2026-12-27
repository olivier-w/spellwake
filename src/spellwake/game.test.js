import { test, expect } from 'bun:test'
import { cast, preview, status, begin, hint, towers } from './game.js'
import { bloomHint, trace, range } from '../rules.js'
import { synth, linkHz } from './sound.js'
test('An incomplete group stays on the board. Preview and cast agree.', () => {
  const s = begin(0, 24)
  const before = structuredClone(s)
  expect(cast(s, [0, 1])).toBeNull()
  const first = cast(s, [0, 1, 6])
  expect(first.cleared).toEqual([0, 1, 6, 5, 7, 8, 9])
  expect(first.state.energy).toBe(7)
  expect(cast(s, [0, 1, 6, 12, 7, 8])).toEqual(cast(s, [0, 1, 6, 12]))
  const path = [0, 1, 6, 7, 8, 3]
  const full = cast(s, path)
  expect(full.state.energy).toBe(preview(s, path).points)
  expect(full.state.star).toBe(true)
  expect(full.state.energy).toBe(15)
  expect(full.spawn.length).toBeGreaterThan(0)
  expect(s).toEqual(before)
  expect(cast(s, path)).toEqual(full)
})
test('A gale can hit a nova and a time charm. Overlaps never pay twice.', () => {
  const s = begin(0, 35)
  s.bonuses = range(25).fill(0)
  s.bonuses[6] = 1
  s.bonuses[7] = 2
  s.bonuses[13] = 3
  const hit = cast(s, [0, 1, 6])
  expect(hit.magic.map((m) => m.type)).toEqual([1, 2, 3])
  expect(hit.state.triggered).toBe(3)
  expect(hit.state.moves).toBe(16)
  expect(hit.cleared.length).toBe(new Set(hit.cleared).size)
  expect(hit.points).toBe(hit.cleared.length)
})
test('A charm drops with its tile and survives undo and replay', () => {
  const s = begin(0, 31)
  s.bonuses[5] = 3
  const hit = cast(s, [10, 15, 16])
  expect(hit.state.bonuses[15]).toBe(3)
  expect(hit.state.board[15]).toBe(s.board[5])
  expect(hit.drops[15]).toBe(2)
  expect(hit).toEqual(cast(JSON.parse(JSON.stringify(s)), [10, 15, 16]))
})
test('The last move can light a tower. Finishing blocks further casts.', () => {
  const s = begin(0, 17)
  s.moves = 1
  const loss = cast(s, [0, 1, 6]).state
  expect(status(loss)).toBe('loss')
  expect(cast(loss, bloomHint(loss.board))).toBeNull()
  s.energy = towers[0].target - 7
  const win = cast(s, [0, 1, 6]).state
  expect(status(win)).toBe('win')
  expect(cast(win, bloomHint(win.board))).toBeNull()
})
test('The five towers apply distinct bonuses and challenges', () => {
  const s = begin(0, 3)
  const hats = [10, 15, 16]
  expect(preview({ ...s, tower: 1 }, hats).points).toBe(6)
  expect(preview({ ...s, tower: 2, triggered: 3 }, [0, 1, 6]).star).toBe(true)
  expect(preview({ ...s, tower: 3 }, [0, 1, 6]).points).toBe(11)
  const two = [0, 1, 6, 7, 8, 3]
  expect(preview({ ...s, tower: 4 }, two).points).toBe(21)
  expect(preview({ ...s, tower: 1 }, two).star).toBe(true)
})
test('Every tower can be completed with legal hints across sampled nights', () => {
  for (let seed = 1; seed <= 8; seed++)
    for (const i of range(5)) {
      let s = begin(i, seed)
      while (!status(s) && s.turn < 40) {
        const path = hint(s)
        expect(path.slice(1).reduce((p, i) => trace(s.board, p, i), [path[0]])).toEqual(path)
        s = cast(s, path).state
        expect(s.board.length).toBe(25)
        expect(s.bonuses.length).toBe(25)
        expect(s.bonuses.some(Boolean)).toBe(true)
      }
      expect(status(s)).toBe('win')
    }
})
test('Every link has a higher fundamental and a bounded stereo sample', () => {
  let prev = 0
  for (let i = 1; i <= 25; i++) {
    const [a, b] = synth('link', i)
    expect(a).not.toEqual(b)
    expect(Math.max(...a)).toBeLessThan(1)
    const freq = linkHz(i)
    expect(freq).toBeGreaterThan(prev)
    prev = freq
  }
})
