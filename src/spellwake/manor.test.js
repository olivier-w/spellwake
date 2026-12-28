import { test, expect } from 'bun:test'
import {
  finishes,
  redecorate,
  recolor,
  gardenStyle,
  manorFor,
  collect,
  unlock,
  place,
  roomCost,
  owner,
  findTreasure,
  treasures,
  towerOf,
} from './manor.js'
test('The first clear opens any room. Later rooms cost two, three and four keys.', () => {
  const home = manorFor()
  let clears = 0
  for (const i of [3, 1, 0, 2]) {
    const cost = roomCost(home)
    expect(unlock(home, i)).toBe(false)
    for (let j = 0; j < cost; j++) {
      expect(collect(home, { tower: clears++ % 5 }).key).toBe(true)
    }
    expect(unlock(home, i)).toBe(true)
    expect(unlock(home, i)).toBe(false)
    expect(home.keys).toBe(0)
  }
  expect(clears).toBe(10)
  expect(collect(home, { tower: 0 }).key).toBe(false)
})
test('A tower drops its own set first. Replays never give duplicates or unusable keys.', () => {
  const home = manorFor()
  for (let i = 0; i < treasures.length; i++) {
    const { item } = collect(home, { tower: 3 })
    expect(i < 4).toBe(towerOf(item) === 3)
  }
  expect(new Set(home.items).size).toBe(20)
  expect(collect(home, { tower: 1 }).item).toBeNull()
  expect(home.keys).toBe(10)
})
test('A selected treasure survives reload, grants on the matching win and remembers the room', () => {
  const home = manorFor()
  collect(home, { tower: 0 }, () => 0)
  unlock(home, 1)
  expect(findTreasure(home, 0, 1)).toBe(false)
  expect(findTreasure(home, 11, 1)).toBe(true)
  collect(home, { tower: 3 })
  const loaded = manorFor(JSON.parse(JSON.stringify({ manor: home })))
  expect(loaded.wish).toBe(11)
  const state = { tower: 2 }
  expect(collect(loaded, state, () => 0)).toEqual({ item: 11, key: true, destination: 1 })
  expect(loaded.wish).toBeNull()
  const copy = JSON.parse(JSON.stringify({ manor: loaded, state }))
  expect(collect(copy.manor, copy.state)).toEqual(state.loot)
  expect(copy.manor).toEqual(loaded)
})
test('One piece occupies one spot. Cats stay unlocked after moves and swaps.', () => {
  const home = manorFor()
  for (let t = 0; t < 5; t++) collect(home, { tower: t }, () => (t % 4) / 4)
  expect(place(home, 0, 0)).toBe(false)
  unlock(home, 0)
  unlock(home, 1)
  expect(place(home, 1, 7)).toBe(false)
  for (const id of [0, 5, 10]) place(home, 0, id)
  expect(home.pet).toBeNull()
  place(home, 0, 15)
  expect(home.pet).toBe(0)
  place(home, 0, 16)
  expect(owner(home, 0)).toBe(-1)
  expect(home.rooms[0]).toEqual([16, 5, 10, 15])
  for (const id of [16, 5, 10, 15]) place(home, 1, id)
  expect(home.rooms[0]).toEqual([null, null, null, null])
  expect(home.pet).toBe(1)
  place(home, 1, 16)
  expect(owner(home, 16)).toBe(-1)
  expect(home.cats).toEqual([0, 1])
})
test('An old save earns credit for previous nights and medals without paying twice on reload', () => {
  const state = { tower: 3 }
  const home = manorFor({ night: 2, medals: [2, null, null, 1] }, state)
  expect(home.items).toHaveLength(7)
  expect(home.keys).toBe(7)
  expect(collect(home, state).item).toBe(13)
  expect(home.keys).toBe(7)
  const last = manorFor({ night: 9, medals: [] })
  expect(last.items).toHaveLength(20)
  expect(last.keys).toBe(10)
})
test('Every order of opening rooms costs ten wins', () => {
  let orders = 0
  function check(home, remaining, clears) {
    if (!remaining.length) {
      expect(clears).toBe(10)
      expect(home.keys).toBe(0)
      expect(collect(home, { tower: 0 }).key).toBe(false)
      orders++
      return
    }
    const cost = roomCost(home)
    for (let i = 0; i < cost; i++) expect(collect(home, { tower: 0 }).key).toBe(true)
    for (const room of remaining) {
      const copy = structuredClone(home)
      expect(unlock(copy, room)).toBe(true)
      check(
        copy,
        remaining.filter((n) => n !== room),
        clears + cost,
      )
    }
  }
  check(manorFor(), [0, 1, 2, 3], 0)
  expect(orders).toBe(24)
})
test('Changing one room only saves the wall and floor on confirmation', () => {
  const h = manorFor()
  h.keys = 3
  expect(redecorate(h, 1, [1, 2])).toBe(false)
  unlock(h, 0)
  unlock(h, 1)
  h.items.push(0)
  place(h, 1, 0)
  const before = structuredClone(h)
  const sample = finishes(h, 1)
  sample[0] = 3
  expect(h).toEqual(before)
  expect(redecorate(h, 1, [9, 2])).toBe(false)
  expect(redecorate(h, 1, sample)).toBe(true)
  sample[0] = 0
  const saved = manorFor({ manor: JSON.parse(JSON.stringify(h)) })
  expect(finishes(saved, 1)).toEqual([3, 1])
  expect(finishes(saved, 0)).toEqual([0, 0])
  expect(saved.rooms).toEqual(before.rooms)
  expect(saved.keys).toBe(before.keys)
})
test('Grounds inherit the old estate color until the player changes that plot', () => {
  const h = manorFor()
  h.style = 2
  h.grounds.push(5, 32)
  expect(recolor(h, 2)).toBe(false)
  expect(gardenStyle(h, 0)).toBe(2)
  expect(recolor(h, 0)).toBe(true)
  expect(gardenStyle(h, 0)).toBe(0)
  expect(gardenStyle(h, 1)).toBe(2)
  expect(h.grounds).toEqual([5, 32])
})
