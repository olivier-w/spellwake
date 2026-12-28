import { test, expect } from 'bun:test'
import { towers, begin, cast, hint, progress, status, preview } from './game.js'
import { chainTarget, modeOf, vertical, expand } from './campaign.js'
import { collect, manorFor, additions } from './manor.js'

function board(number) {
  const s = begin(number - 1, 10)
  s.board.fill(0)
  s.bonuses.fill(0)
  return s
}
test('Each chapter has five distinct levels. Hints can finish all of them within the move limit.', () => {
  expect(towers.length).toBe(100)
  expect(new Set(towers.map((t) => t.name)).size).toBe(100)
  const phases = new Set()
  for (const [i, t] of towers.entries()) {
    for (const seed of [1, 29, 57]) {
      let s = begin(i, seed)
      while (!status(s) && s.turn < 40) {
        if (i === 29) phases.add(modeOf(t, s))
        const path = hint(s)
        expect(path.length).toBeGreaterThanOrEqual(3)
        const hit = cast(s, path)
        expect(progress(hit.state)).toBe(progress(s) + hit.gain)
        expect(new Set(hit.state.marks).size).toBe(hit.state.marks.length)
        s = hit.state
      }
      expect([t.name, status(s)]).toEqual([t.name, 'win'])
    }
  }
  expect([...phases]).toEqual(['chain', 'wisp', 'spell'])
}, 20000)
test('A hint cuts the last vine even when that activates a new wave of thorns', () => {
  const s = begin(16, 3)
  s.step = 23
  s.marks = [12]
  s.thorns = []
  const next = cast(s, hint(s)).state
  expect(next.step).toBe(24)
  expect(next.marks).toEqual(towers[16].encore)
  expect(next.thorns).toEqual(next.marks)
})
test('Only the new chapter finales use clocks. A time charm adds four seconds. A late cast fails.', () => {
  expect(towers.flatMap((t, i) => (t.seconds ? [i + 1] : []))).toEqual(
    Array.from({ length: 19 }, (_, i) => 10 + i * 5),
  )
  const s = board(10)
  s.bonuses[1] = 3
  const next = cast(s, [0, 1, 2]).state
  expect(next.remaining).toBe(104000)
  expect(next.moves).toBe(s.moves - 1)
  next.remaining = 0
  expect(status(next)).toBe('timeout')
  expect(cast(next, [0, 1, 2])).toBeNull()
})
test('The first hit cracks ice. The second removes it. Fireflies move even when missed.', () => {
  const s = board(11)
  const a = cast(s, [0, 1, 2]).state
  expect(a.marks).toContain(2)
  expect(a.thorns).not.toContain(2)
  a.board.fill(0)
  expect(cast(a, [0, 1, 2]).state.marks).not.toContain(2)
  const b = cast(board(6), [0, 1, 2]).state
  expect(b.marks).toContain(4)
  expect(b.marks).not.toContain(3)
})
test('The final tile aims at a row or column. Link five for a second lantern.', () => {
  const s = board(22)
  expect(vertical(towers[21], s)).toBe(false)
  const a = preview(s, [0, 1, 2])
  expect(a.gain).toBe(1)
  expect(a.objective.marks).not.toContain(0)
  expect(preview(s, [0, 1, 2, 3, 4]).gain).toBe(2)
  s.turn++
  expect(vertical(towers[21], s)).toBe(true)
  expect(preview(s, [0, 1, 2]).objective.marks).not.toContain(7)
})
test('Reflections rotate, clear each tile once and can fire a charm', () => {
  const s = board(28)
  const path = [0, 1, 2]
  expect(expand(towers[27], s, path)).toEqual([0, 1, 2, 4, 3])
  s.turn++
  expect(expand(towers[27], s, path)).toEqual([0, 1, 2, 20, 21, 22])
  s.bonuses[22] = 1
  expect(preview(s, path).cleared).toContain(24)
})
test('A short chain lowers the current bell target and success resets it', () => {
  const s = board(18)
  const miss = cast(s, [0, 1, 2]).state
  expect(chainTarget(towers[17], miss)).toBe(3)
  miss.board.fill(0)
  const next = cast(miss, [0, 1, 2]).state
  expect(next.step).toBe(1)
  expect(chainTarget(towers[17], next)).toBe(5)
})
test('Old saves keep furniture. Each new level adds one permanent garden feature, in any order.', () => {
  const prior = manorFor()
  delete prior.grounds
  prior.items.push(4)
  const home = manorFor({ manor: prior })
  expect(home.items).toEqual([4])
  expect(home.grounds).toEqual([])
  const unlocked = []
  for (let tower = 29; tower >= 5; tower--) {
    const state = { tower }
    unlocked.push(collect(home, state).ground)
    expect(collect(home, state)).toEqual(state.loot)
    expect(collect(home, { tower }).ground).toBeUndefined()
  }
  expect(unlocked).toEqual(additions)
  expect(new Set(home.grounds).size).toBe(25)
  expect(new Set(home.items).size).toBe(20)
})
