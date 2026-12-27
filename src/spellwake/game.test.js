import { test, expect } from 'bun:test'
import { cast, preview, status, begin, hint, towers, progress, upgrade } from './game.js'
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
function boardFor(tower) {
  const s = begin(tower, 11)
  s.board.fill(0)
  s.bonuses.fill(0)
  return s
}
test('Tide drops pearls over cleared tiles and starts a new wave only after all three reach bottom', () => {
  const s = boardFor(1)
  const path = [20, 21, 22, 23, 24]
  expect(preview(s, [20, 21, 22]).objective.marks).toEqual([5, 7, 4])
  expect(preview(s, path).objective.marks).toEqual([10, 12, 14])
  s.marks = [15, 17, 19]
  const wave = cast(s, path)
  expect(wave.state.marks).toEqual([0, 2, 4])
  expect(progress(wave.state)).toBe(3)
  s.step = 3
  expect(status(cast(s, path).state)).toBe('win')
})
test('Briar takes two cuts. Orthogonal neighbors count, diagonal neighbors do not.', () => {
  const s = boardFor(2)
  s.marks = s.thorns = [0, 1, 2]
  const path = [6, 7, 8]
  const first = cast(s, path)
  expect(first.gain).toBe(0)
  expect(first.state.thorns).toEqual([0])
  const second = cast({ ...first.state, board: s.board, bonuses: s.bonuses }, path)
  expect(second.gain).toBe(2)
  expect(second.state.marks).toEqual([0])
  expect(s.thorns).toEqual([0, 1, 2])
})
test('Storm strikes the charm column before clouds drift right. Long chains earn a strike.', () => {
  const s = boardFor(3)
  s.marks = [0, 5, 3, 9]
  s.bonuses[20] = 3
  expect(cast(s, [20, 21, 22]).state.marks).toEqual([4, 5])
  expect(cast(s, [20, 21, 22, 23, 24]).state.marks).toEqual([5])
})
test('Dawn counts complete groups in order. Six unmatched links fill one symbol.', () => {
  const s = boardFor(4)
  s.spell = [0, 1, 2, 1, 0, 2]
  s.board.fill(1, 3, 6)
  const two = [0, 1, 2, 3, 4, 9]
  s.board[9] = 1
  expect(preview(s, two).gain).toBe(2)
  expect(preview(s, two.slice(0, 5)).gain).toBe(1)
  s.step = 5
  expect(preview(s, two.slice(0, 5)).gain).toBe(0)
  expect(status(cast(s, two).state)).toBe('win')
})
test('Older saves retain their board and proportional tower progress', () => {
  for (const [tower, goal] of [75, 85, 95, 105, 120].entries()) {
    const old = begin(tower, 7)
    delete old.marks
    old.energy = Math.floor(goal * 0.75)
    const s = upgrade(old)
    expect(s.board).toEqual(old.board)
    expect(progress(s)).toBe(Math.floor((old.energy / goal) * towers[tower].target))
    expect(upgrade(s)).toEqual(s)
    expect(status(upgrade({ ...old, energy: goal }))).toBe('win')
  }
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
test('Links rise through eight, then stay below 450 Hz. Stereo samples do not clip.', () => {
  let prev = 0
  for (let i = 1; i <= 25; i++) {
    const [a, b] = synth('link', i)
    expect(a).not.toEqual(b)
    for (const channel of [a, b]) expect(channel.every((sample) => Math.abs(sample) < 1)).toBe(true)
    const freq = linkHz(i)
    if (i <= 8) expect(freq).toBeGreaterThan(prev)
    expect(freq).toBeLessThan(450)
    prev = freq
  }
})
