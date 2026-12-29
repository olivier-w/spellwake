import { test, expect } from 'bun:test'
import { begin, cast, preview, status, hint, towers, upgrade } from './game.js'
import { guardians } from './guardians.js'
import { openChain } from './powers.js'

function ready(level) {
  const s = begin(level - 1, 37)
  s.countdown = 1
  s.marks = [24]
  s.board.fill(0)
  s.bonuses.fill(0)
  s.offset = 0
  return s
}
const match = [0, 1, 2]
test('The first attack is announced for two casts. A pending attack survives a save and invalid swipes.', () => {
  for (const level of Object.keys(guardians)) {
    const s = begin(level - 1, 17)
    const hit = cast(s, hint(s))
    expect(hit.objective.battle.strike).toBe(false)
    expect(hit.state.countdown).toBe(1)
    const saved = upgrade(JSON.parse(JSON.stringify(hit.state)))
    const path = hint(saved)
    expect(cast(saved, path.slice(0, 2))).toBeNull()
    expect(saved.countdown).toBe(1)
    expect(cast(saved, path).objective.battle).toEqual(preview(hit.state, path).objective.battle)
  }
})
test('Frostwing freezes two free cells. A nearby blast thaws them and the top row stays playable.', () => {
  const s = ready(15)
  const old = structuredClone(s)
  const hit = cast(s, match)
  expect(s).toEqual(old)
  expect(hit.attackCells.length).toBe(2)
  for (const i of hit.attackCells) {
    expect(i).toBeGreaterThanOrEqual(5)
    expect(hit.state.boxes[i]).toBe(3)
    expect(hit.state.bonuses[i]).toBe(0)
    expect(hit.state.marks).not.toContain(i)
  }
  hit.state.board.fill(0)
  hit.state.bonuses.fill(3, 0, 3)
  const sweep = cast(hit.state, match)
  expect(sweep.state.boxes.includes(3)).toBe(false)
  s.marks = [1]
  expect(preview(s, match).objective.battle.blocked).toBe(true)
})
test('Galeclaw shifts symbols and charms in alternating rows, skipping crates', () => {
  const s = ready(25)
  s.board.fill(1, 5)
  s.board[24] = 3
  s.bonuses[24] = 3
  s.offset = 1
  const hit = cast(s, match)
  expect(hit.wind[20]).toBe(24)
  expect(hit.state.board[20]).toBe(3)
  expect(hit.state.bonuses[20]).toBe(3)
  expect(hit.wind[5]).toBe(6)
  expect(hit.wind[7]).toBe(9)
  expect(hit.state.boxes[8]).toBe(1)
  s.offset = 0
  expect(preview(s, match).objective.battle.blocked).toBe(true)
})
test('Ironhorn absorbs damage until a long chain breaks the armor', () => {
  const s = ready(40)
  const raised = cast(s, match).state
  expect(raised.armor).toBe(3)
  raised.board.fill(0)
  raised.bonuses.fill(0)
  raised.marks = [24]
  expect(preview(raised, match).gain).toBe(0)
  expect(preview(raised, match).objective.battle.armor).toBe(1)
  const path = [0, 1, 2, 3, 4]
  expect(preview(raised, path).gain).toBe(4)
  expect(preview(raised, path).objective.battle.armor).toBe(0)
  expect(preview(s, path).objective.battle.blocked).toBe(true)
})
test('Undertow steals charms only when no charm fires', () => {
  const s = ready(70)
  s.bonuses[23] = s.bonuses[24] = 2
  const hit = cast(s, match)
  expect(hit.attackCells).toEqual([24, 23])
  expect(hit.state.bonuses[24]).toBe(0)
  s.bonuses[1] = 1
  const parry = cast(s, match)
  expect(parry.objective.battle.blocked).toBe(true)
  expect(parry.state.bonuses[24]).toBe(2)
})
test('Ashplume heals at most three health. Two groups stop the heal and a lethal cast takes priority.', () => {
  const s = ready(85)
  s.step = 8
  s.board[5] = s.board[6] = s.board[10] = 1
  const burn = preview(s, match)
  expect(burn.objective.battle.heal).toBe(3)
  expect(burn.gain).toBe(-1)
  expect(preview(s, [0, 1, 2, 6, 5, 10]).objective.battle.blocked).toBe(true)
  s.step = towers[84].target - 1
  const last = cast(s, match)
  expect(status(last.state)).toBe('win')
  expect(last.objective.battle.strike).toBe(false)
})
test('Thunder takes one spare move. A shape counters it. Attacks speed up at half health.', () => {
  const s = ready(98)
  expect(cast(s, match).state.moves).toBe(s.moves - 2)
  expect(cast(s, match).state.countdown).toBe(3)
  s.step = 16
  const block = cast(s, [0, 1, 2, 3])
  expect(block.objective.battle.blocked).toBe(true)
  expect(block.state.moves).toBe(s.moves - 1)
  expect(block.state.countdown).toBe(2)
  s.moves = 2
  expect(cast(s, match).state.moves).toBe(1)
})
test('A player can always make a chain after repeated attacks', () => {
  for (const level of Object.keys(guardians))
    for (let seed = 1; seed <= 20; seed++) {
      let s = begin(level - 1, seed)
      while (!status(s) && s.turn < 25) {
        const path = openChain(s.board, s.boxes)
        expect(path).toBeDefined()
        const hit = cast(s, path)
        expect(hit.state.boxes[hit.state.marks[0]]).toBe(0)
        s = hit.state
      }
    }
})
