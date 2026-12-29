import { test, expect } from 'bun:test'
import { begin, preview, cast, extend, towers, hint, status, upgrade } from './game.js'
import { catLayout, fishLeft } from './catwalk.js'
import { openChain } from './powers.js'

function plain(level = 1) {
  const s = begin(level - 1, 29)
  s.board.fill(0)
  s.bonuses.fill(0)
  return s
}

test('Torrent clears its column, Comet clears diagonals, Prism follows the symbol', () => {
  const s = plain()
  s.bonuses[1] = 4
  expect(new Set(preview(s, [0, 1, 2]).cleared)).toEqual(new Set([0, 1, 2, 6, 11, 16, 21]))
  s.bonuses[1] = 0
  s.bonuses[12] = 5
  expect(new Set(preview(s, [11, 12, 13]).cleared)).toEqual(
    new Set([0, 4, 6, 8, 11, 12, 13, 16, 18, 20, 24]),
  )
  s.bonuses[12] = 0
  s.bonuses[1] = 6
  s.board.fill(1, 3, 24)
  expect(preview(s, [0, 1, 2]).cleared).toEqual([0, 1, 2, 24])
})

test('Only linked charms count for fusion. Chain reactions fire once per charm.', () => {
  const s = plain()
  for (const i of [0, 1, 7]) s.bonuses[i] = 3
  const pair = preview(s, [0, 1, 2])
  expect(pair.fusion).toBe(2)
  expect(pair.time).toBe(6)
  expect(new Set(pair.cleared)).toEqual(new Set([0, 1, 2, 3, 4, 7, 12, 17, 22]))
  expect(preview(s, [2, 1, 0]).cleared).toContain(20)
  s.bonuses[2] = 4
  const triple = cast(s, [0, 1, 2])
  expect(triple.fusion).toBe(3)
  expect(triple.cleared.length).toBe(25)
  expect(new Set(triple.cleared).size).toBe(25)
  expect(triple.magic.length).toBe(4)
  expect(triple.time).toBe(6)
})

test('Starfall introductions have a reachable triple on the first turn', () => {
  for (const level of [10, 35, 65])
    for (let seed = 0; seed < 50; seed++) {
      const s = begin(level - 1, seed)
      const path = openChain(s.board, s.boxes)
      expect(preview(s, path).fusion).toBe(3)
    }
})

test('Crates block swipes, take one hit per turn and release a charm when open', () => {
  const s = plain(18)
  const saved = structuredClone(s)
  expect(extend(s, [0, 5], 10)).toEqual([0, 5])
  expect(cast(s, [0, 5, 10])).toBeNull()
  const a = cast(s, [5, 6, 7])
  expect(a.cracked).toEqual([10, 12])
  expect(a.state.boxes[10]).toBe(0)
  expect(a.state.bonuses[10]).toBeGreaterThanOrEqual(4)
  expect(a.state.boxes[12]).toBe(1)
  expect(a.state.bonuses[12]).toBe(0)
  expect(a.state.boxes[14]).toBe(1)
  expect(s).toEqual(saved)
  expect(cast(saved, [5, 6, 7])).toEqual(a)
  a.state.board.fill(0)
  a.state.bonuses.fill(0)
  const b = cast(a.state, [6, 7, 8])
  expect(b.state.boxes[12]).toBe(0)
  expect(b.spawn).toContain(12)
})

test('Falling tiles skip crates. A full blast damages each crate only once.', () => {
  const s = plain(18)
  s.board[5] = 2
  const hit = cast(s, [15, 16, 17])
  expect(hit.state.board[15]).toBe(2)
  expect(hit.drops[15]).toBe(2)
  s.bonuses.fill(4, 0, 3)
  const all = cast(s, [0, 1, 2])
  expect(all.cleared.length).toBe(22)
  expect(all.cracked).toEqual([10, 12, 14])
  expect(all.state.boxes[12]).toBe(1)
})

test('Crates leave flags, targets, guardians and the suggested path accessible', () => {
  for (const [i, t] of towers.entries()) {
    let s = begin(i, 29)
    if (!s.boxes) continue
    if (t.mode === 'route') expect(t.plan.some((k) => s.boxes[k])).toBe(false)
    for (let j = 0; j < 5 && !status(s); j++) {
      if (t.mode !== 'tide') expect(s.marks.some((k) => s.boxes[k])).toBe(false)
      const path = hint(s)
      expect(path.some((k) => s.boxes[k])).toBe(false)
      expect(path.slice(1).reduce((p, k) => extend(s, p, k), [path[0]])).toEqual(path)
      s = cast(s, path).state
    }
  }
})

test('Each cat route is solvable with one stroke. The wand collects all fish.', () => {
  let stages = 0
  for (const [i, t] of towers.entries()) {
    if (t.mode !== 'cat') continue
    let s = begin(i, 29)
    for (const layout of t.plan) {
      expect(layout.length).toBe(25)
      expect(catLayout(t, s)).toBe(layout)
      const path = hint(s)
      expect(path.slice(1).reduce((p, k) => extend(s, p, k), [path[0]])).toEqual(path)
      expect(fishLeft(layout, path)).toBe(0)
      expect(cast(s, path.slice(0, -1))).toBeNull()
      const hit = cast(s, path)
      expect(hit.star).toBe(true)
      expect(hit.gain).toBe(1)
      s = hit.state
      stages++
    }
    expect(status(s)).toBe('win')
  }
  expect(stages).toBe(24)
})

test('Cat steps reject rocks, diagonal jumps, early home, revisits and locked gates. Backtracking works.', () => {
  const s = begin(7, 29)
  expect(extend(s, [0, 1], 0)).toEqual([0])
  expect(extend(s, [0, 1, 2], 3)).toEqual([0, 1, 2])
  expect(extend(s, [0, 5, 10, 11], 5)).toEqual([0, 5, 10, 11])
  const loop = [0, 1, 2, 7, 8, 13, 18, 23, 22, 21, 20, 15, 10, 5]
  expect(extend(s, loop, 0)).toEqual(loop)
  const g = begin(36, 29)
  const path = [0, 5, 10, 11]
  expect(extend(g, path, 12)).toEqual(path)
  expect(cast(g, [...path, 12, 13, 14, 9, 4])).toBeNull()
  expect(extend(g, [0, 1, 2, 7], 12)).toEqual([0, 1, 2, 7, 12])
  expect(extend(begin(48, 29), [0], 1)).toEqual([0])
})

test('An old Wick save carries over completed progress and remains playable', () => {
  const old = begin(7, 29)
  delete old.trial
  old.marks = [0, 1, 2]
  old.moves = 8
  const s = upgrade(old)
  expect(s.step).toBe(2)
  expect(s.moves).toBe(1)
  expect(upgrade(s)).toEqual(s)
  expect(status(cast(s, hint(s)).state)).toBe('win')
})
