import { test, expect } from 'bun:test'
import { begin, cast, extend, hint, preview, status, towers, upgrade } from './game.js'
import { sets } from './relics.js'
import { weakSpot } from './adventures.js'
import { epicenter, knot } from './nova.js'
import { spellColor } from './trail.js'

function plain(level = 1) {
  const s = begin(level - 1, 24)
  s.board.fill(0)
  s.bonuses.fill(0)
  return s
}
function drag(s, path) {
  const linked = path.slice(1).reduce((p, i) => extend(s, p, i), [path[0]])
  expect(linked).toEqual(path)
  return linked
}
test('Each chapter has a distinct set of four symbols', () => {
  expect(new Set(sets.map((items) => items.join())).size).toBe(towers.length / 5)
  for (const items of sets) expect(new Set(items).size).toBe(4)
})
test('Line, elbow, bolt and closed loop have different footprints', () => {
  const s = plain()
  const ray = preview(s, drag(s, [0, 1, 2, 3]))
  expect(ray.shape).toBe('line')
  expect(ray.cleared).toEqual([0, 1, 2, 3, 4])
  const bend = preview(s, drag(s, [0, 1, 2, 7]))
  expect(bend.shape).toBe('bend')
  expect(bend.pivot).toBe(2)
  expect(bend.cleared).toContain(8)
  const bolt = preview(s, drag(s, [0, 1, 6, 7]))
  expect(bolt.shape).toBe('bolt')
  expect(bolt.cleared).toHaveLength(7)
  const loop = drag(s, [0, 1, 6, 5, 0])
  const result = preview(s, loop)
  expect(result.shape).toBe('loop')
  expect(result.cleared).toHaveLength(25)
  expect(result.count).toBe(4)
  expect(extend(s, loop, 5)).toEqual(loop.slice(0, -1))
  expect(extend(s, loop, 6)).toEqual(loop)
})
test('Spell effects track the ray midpoint, elbow pivot and loop center', () => {
  const s = plain()
  const center = (path) => epicenter(preview(s, drag(s, path)))
  expect(center([0, 1, 2, 3])).toEqual([400, 94])
  expect(center([18, 12, 6, 0])).toEqual([400, 394])
  expect(center([10, 11, 12, 17])).toEqual(knot(12))
  expect(center([6, 7, 12, 11, 6])).toEqual([400, 394])
  expect(spellColor(null, '#ffc541')).toBe('#ffc541')
  expect(spellColor({ count: 7 }, '#ffc541')).toBe('#32ebe0')
  expect(spellColor({ count: 8, shape: 'loop' }, '#ffc541')).toBe('#29f3bb')
})
test('Bolt arcs only reach matching symbols, even with a chapter clear and row charm', () => {
  const s = plain(1 + towers.findIndex((t) => t.twist === 'mirror'))
  s.board.fill(1)
  for (const i of [0, 1, 6, 7, 12, 16, 22, 24]) s.board[i] = 0
  s.bonuses[1] = 1
  const result = preview(s, drag(s, [0, 1, 6, 7]))
  expect(result.targets).toEqual([12, 16, 22])
  expect(result.cleared).toContain(4)
  expect(result.cleared).toContain(2)
})
test('Seven actual links charge one cast. A short drag does not spend it.', () => {
  const s = plain()
  const before = structuredClone(s)
  expect(cast(s, drag(s, [0, 1, 2, 7, 6, 5, 0])).state.charged).toBe(false)
  const next = cast(s, drag(s, [0, 1, 2, 3, 4, 9, 8])).state
  expect(s).toEqual(before)
  expect(next.charged).toBe(true)
  next.board.fill(1)
  for (const i of [0, 1, 2, 24]) next.board[i] = 0
  next.bonuses.fill(0)
  expect(cast(next, [0, 1])).toBeNull()
  const spent = cast(next, drag(next, [0, 1, 2, 3, 4, 9]))
  expect(spent.cleared).toContain(24)
  expect(spent.cleared).not.toContain(23)
  expect(spent.state.charged).toBe(false)
})
test('Each requested rune can be drawn and earns a star on a perfect run', () => {
  for (const [i, t] of towers.entries()) {
    if (t.mode !== 'sigil') continue
    for (let seed = 1; seed <= 8; seed++) {
      let s = begin(i, seed)
      for (const shape of t.sequence) {
        const h = cast(s, drag(s, hint(s)))
        expect(h.shape).toBe(shape)
        expect(h.gain).toBe(1)
        s = h.state
      }
      expect(status(s)).toBe('win')
      expect(s.star).toBe(true)
    }
  }
  const s = plain(7)
  expect(preview(s, [0, 1, 2, 7]).gain).toBe(0)
})
test('Duets allow two pairs and ignore a single trailing tile', () => {
  const s = plain(16)
  s.board[2] = s.board[3] = 1
  const p = drag(s, [0, 1, 2, 3, 4])
  const h = preview(s, p)
  expect(h.count).toBe(4)
  expect(h.gain).toBe(1)
  expect(h.shape).toBeNull()
  expect(extend({ ...s, tower: 0 }, [0, 1], 2)).toEqual([0, 1])
})
test('Only direct links fill baskets. A blast can advance a flag.', () => {
  const s = plain(19)
  s.bonuses[1] = 1
  const h = preview(s, [0, 1, 2])
  expect(h.cleared).toHaveLength(5)
  expect(h.gain).toBe(3)
  expect(s.baskets[0]).toBe(5)
  expect(h.objective.baskets[0]).toBe(2)
  const route = plain(12)
  route.bonuses[21] = 1
  expect(preview(route, [11, 16, 21]).gain).toBe(2)
})
test('Aiming depends on the final direction. A key cannot open its lock on the same cast.', () => {
  const aim = plain(14)
  expect(preview(aim, [11, 12, 13]).ray).toEqual([14])
  expect(preview(aim, [13, 12, 11]).ray).toEqual([10])
  const s = plain(21)
  const h = cast(s, drag(s, [0, 1, 6, 5, 0]))
  expect(h.gain).toBe(0)
  expect(h.state.locks).toBe(7)
  expect(h.state.marks).toEqual(s.pairs.filter((_, i) => i % 2))
  h.state.board.fill(0)
  expect(status(cast(h.state, [0, 1, 6, 5, 0]).state)).toBe('win')
})
test('Late guardians alternate between first and last symbol', () => {
  const s = plain(98)
  s.offset = 0
  s.marks = [24]
  s.board[7] = s.board[8] = s.board[9] = 1
  expect(weakSpot(towers[97], s)).toEqual({ id: 0, end: false })
  expect(preview(s, [0, 1, 2, 7, 8, 9]).gain).toBe(4)
  expect(preview(s, [9, 8, 7, 2, 1, 0]).gain).toBe(2)
  s.turn++
  expect(weakSpot(towers[97], s)).toEqual({ id: 1, end: true })
})
test('An old Mosaic board keeps its progress and can resume after a reload', () => {
  const old = { ...begin(6, 25), trial: false, marks: [0, 1, 2, 3, 4, 5, 6, 7], turn: 5 }
  const s = upgrade(old)
  expect(s.step).toBe(1)
  expect(upgrade(s)).toEqual(s)
  expect(cast(s, drag(s, hint(s))).gain).toBe(1)
})
