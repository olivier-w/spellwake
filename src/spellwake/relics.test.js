import { test, expect } from 'bun:test'
import { begin, cast } from './game.js'
import { names, sets, discover } from './relics.js'
import { manorFor } from './manor.js'

test('Each relic has a matchable slot and retains its column color', () => {
  expect(new Set(names).size).toBe(64)
  expect([...new Set(sets.flat())].sort((a, b) => a - b)).toEqual(names.map((_, i) => i))
  for (const row of sets) expect(row.map((item) => item % 4)).toEqual([0, 1, 2, 3])
})
test('Only complete groups enter the collection, once per relic', () => {
  const state = begin(0, 3)
  const path = [0, 1, 6, 7, 8, 3, 4]
  const hit = cast(state, path)
  expect(hit.cleared).toContain(5)
  const found = []
  expect(discover(found, state, hit.links)).toEqual([
    { item: 0, i: 0 },
    { item: 2, i: 7 },
  ])
  expect(found).toEqual([0, 2])
  expect(discover(found, state, hit.links)).toEqual([])
  expect(manorFor(JSON.parse(JSON.stringify({ manor: { relics: found } }))).relics).toEqual([0, 2])
})
test('One item shared by two chapters has one shelf slot', () => {
  const found = []
  for (const tower of [5, 30]) {
    const state = begin(tower, 3)
    state.board.fill(1)
    discover(found, state, [0, 1, 2])
  }
  expect(found).toEqual([5])
})
