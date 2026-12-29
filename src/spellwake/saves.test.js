import { expect, test } from 'bun:test'
import { restore, storageSession } from './saves.js'
import { begin, cast, hint, status, towers } from './game.js'
import { collect, findTreasure, manorFor, place, unlock } from './manor.js'

function roundTrip(value) {
  return restore(JSON.parse(JSON.stringify(value)))
}

test('Every level and its undo point survive a reload with the clock stopped', () => {
  for (const [tower] of towers.entries()) {
    const start = begin(tower, 452)
    const state = cast(start, hint(start)).state
    if (state.remaining) {
      state.started = true
      state.remaining -= 1024.25
    }
    const result = roundTrip({ state, past: [start], night: 1 })
    expect(result.repaired).toBe(false)
    expect(result.game.state).toEqual({ ...state, started: false })
    expect(result.game.past).toEqual([{ ...start, started: false }])
    if (!status(state)) expect(hint(result.game.state)).toEqual(hint(state))
  }
})

test('A damaged current board falls back to an intact checkpoint with its own history', () => {
  const start = begin(12, 4)
  const state = cast(start, hint(start)).state
  const { game, repaired } = restore({
    state: { ...begin(), board: [3] },
    medals: [2],
    sound: false,
    night: 2,
    slots: { 12: { state, past: [start] }, 10: { state: begin(11) }, 25: { state: begin(25) } },
  })
  expect(repaired).toBe(true)
  expect(game.state.tower).toBe(12)
  expect(game.past[0].tower).toBe(12)
  expect(Object.keys(game.slots)).toEqual(['25'])
  expect(game.sound).toBe(false)
  expect(game.night).toBe(2)
  expect(game.medals).toEqual([2])
})

test('Undo retains only the valid tail after a damaged board or a level mismatch', () => {
  const { game } = restore({ state: begin(), past: [begin(), null, begin(1), begin(0, 73)] })
  expect(game.past.map((s) => s.seed)).toEqual([73])
})

test('A partial manor keeps keys, valid rooms and distinct rewards in their original order', () => {
  const { game, repaired } = restore({
    state: begin(5),
    manor: {
      items: [0, 1, 1, 89],
      rooms: [
        [0, 1],
        [0, 3],
      ],
      keys: 4,
      relics: [0, 63, 64, -1, 63],
      grounds: [8, 6, 8, 3, 100],
      inks: [0, 19, 20],
      finishes: { 0: [3, 2], 1: 'bad' },
      colors: { 0: 2, 1: 7 },
      pet: 99,
    },
  })
  expect(repaired).toBe(true)
  expect(game.manor).toMatchObject({
    keys: 4,
    items: [0, 1],
    rooms: [[0, 1, null, null], [null, null, null, null], null, null],
    relics: [0, 63],
    grounds: [8, 6],
    inks: [0, 19],
    finishes: { 0: [3, 2] },
    colors: { 0: 2 },
    pet: null,
  })
})

test('An intact manor keeps the equipped cat, wish, colors, draw, relics and trail', () => {
  const manor = manorFor()
  for (let k = 0; k < 4; k++) collect(manor, { tower: 0 }, () => 0)
  unlock(manor, 0)
  for (let k = 0; k < 4; k++) place(manor, 0, k)
  findTreasure(manor, 6, 0)
  Object.assign(manor, {
    draw: 0.98,
    relics: [61, 0],
    inks: [4, 5],
    ink: 5,
    colors: { 1: 2 },
    finishes: { 0: [2, 3] },
    grounds: [32, 31],
    style: 1,
  })
  const { game, repaired } = roundTrip({ state: begin(), manor })
  expect(repaired).toBe(false)
  expect(game.manor).toEqual(manor)
})

test('A saved win cannot supply markup or grant a second reward', () => {
  const state = begin()
  state.energy = 75
  const manor = manorFor()
  collect(manor, state)
  state.loot.ground = '<b>Unknown</b>'
  const { game } = roundTrip({ state, manor })
  expect(game.state.loot.ground).toBeUndefined()
  collect(game.manor, game.state)
  expect(game.manor.items).toEqual(manor.items)
  expect(game.manor.keys).toBe(1)
})

function memoryStore(raw) {
  const data = new Map([['spellwake-1', raw]])
  const writes = []
  const storage = {
    getItem(key) {
      return data.get(key) ?? null
    },
    setItem(key, value) {
      writes.push(key)
      data.set(key, value)
    },
  }
  return { data, writes, storage }
}

test('Unreadable data is copied verbatim before a new game replaces it', () => {
  for (const raw of ['{', '{"state":{}}']) {
    const { data, writes, storage } = memoryStore(raw)
    const session = storageSession(() => storage)
    expect(writes).toHaveLength(0)
    expect(session.save(session.game)).toBe('')
    expect(writes[0]).toStartWith('spellwake-1-recovery-')
    expect(data.get(writes[0])).toBe(raw)
    expect(writes[1]).toBe('spellwake-1')
    expect(session.save(session.game)).toBe('')
    expect(writes).toHaveLength(2)
  }
})

test('A blocked read or failed backup cannot overwrite a save', () => {
  const denied = storageSession(() => {
    throw Error('blocked')
  })
  expect(denied.save(denied.game)).toContain('unavailable')
  const { data, storage } = memoryStore('{')
  storage.setItem = () => {
    throw Error('full')
  }
  const session = storageSession(() => storage)
  expect(session.save(session.game)).toContain('Cannot save')
  expect(data.get('spellwake-1')).toBe('{')
})

test('A stale session preserves the newer tab. Normal writes recover after a storage error.', () => {
  const { writes, storage } = memoryStore(null)
  const a = storageSession(() => storage)
  const b = storageSession(() => storage)
  const put = storage.setItem
  storage.setItem = () => {
    throw Error('quota')
  }
  expect(a.save(a.game)).toContain('Cannot save')
  storage.setItem = put
  expect(a.save(a.game)).toBe('')
  expect(b.save(b.game)).toContain('another tab')
  expect(writes).toHaveLength(1)
})
