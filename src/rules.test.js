import { test, expect } from 'bun:test'
import { newPuzzle, shift, line, status, bloomHint, trace, harvest } from './rules.js'

test('Every Orbit and Cove scramble reverses with player moves', () => {
  for (const game of [1, 2])
    for (let level = 1; level <= 200; level++) {
      const s = newPuzzle(game, level)
      expect(status(s)).toBe('')
      for (const { kind, index, delta } of s.solution) {
        const cells = line(kind, s.n, index)
        if (kind === 'spoke') {
          s.board = shift(shift(s.board, cells, 1), cells, 1)
        } else s.board = shift(s.board, cells, delta)
      }
      expect(status(s)).toBe('win')
    }
})
test('Bloom permits diagonals, undo within a drag, and complete groups', () => {
  const s = newPuzzle(0, 1)
  let path = [0]
  expect(trace(s.board, path, 5)).toEqual([0])
  expect(trace(s.board, path, 12)).toEqual([0])
  expect(harvest(s, path)).toBeUndefined()
  for (const i of [1, 6, 12, 6, 7, 8]) path = trace(s.board, path, i)
  expect(path).toEqual([0, 1, 6, 7, 8])
  expect(harvest(s, path).state.left).toEqual([7, 10, 10, 10])
  path = trace(s.board, path, 3)
  expect(harvest(s, path).state.left).toEqual([7, 10, 7, 10])
  expect(harvest(s, path).state.moves).toBe(1)
  expect(s.left).toEqual([10, 10, 10, 10])
})
test('Bloom never runs out of legal chains, and the same moves give the same drops', () => {
  for (let level = 1; level <= 100; level++) {
    let s = newPuzzle(0, level)
    while (!status(s)) {
      const p = bloomHint(s.board)
      expect(p).toHaveLength(3)
      const result = harvest(s, p)
      expect(result).toEqual(harvest(s, p))
      expect(result.state.board).toHaveLength(25)
      s = result.state
    }
  }
})
test('Bloom ends when the last target or move is used', () => {
  const s = newPuzzle(0, 1)
  s.limit = 1
  expect(status(harvest(s, [0, 1, 6]).state)).toBe('loss')
  s.left = [3, 0, 0, 0]
  expect(status(harvest(s, [0, 1, 6]).state)).toBe('win')
})
