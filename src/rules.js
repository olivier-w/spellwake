export const mod = (n, m) => ((n % m) + m) % m
export const range = (n) => Array.from({ length: n }, (_, i) => i)
export function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function neighbors(a, b) {
  return Math.max(Math.abs((a % 5) - (b % 5)), Math.abs(Math.floor(a / 5) - Math.floor(b / 5))) === 1
}

export function bloomHint(board) {
  for (let i = 0; i < 25; i++) {
    const near = range(25).filter((j) => board[j] === board[i] && neighbors(i, j))
    if (near.length >= 2) return [near[0], i, near[1]]
  }
}
export function runLength(board, path) {
  let n = 1
  while (n < path.length && board[path.at(-n - 1)] === board[path.at(-1)]) n++
  return n
}
export function trace(board, path, i) {
  if (path.at(-2) === i) return path.slice(0, -1)
  if (path.includes(i) || !neighbors(i, path.at(-1))) return path
  if (board[i] !== board[path.at(-1)] && runLength(board, path) < 3) return path
  return [...path, i]
}
export function harvest(state, path) {
  const board = state.board.slice()
  const left = state.left.slice()
  const tail = runLength(board, path)
  const picked = tail < 3 ? path.slice(0, -tail) : path
  if (!picked.length) return
  const rng = random(state.seed)
  const drops = range(25).fill(0)
  for (const i of picked) left[board[i]] = Math.max(0, left[board[i]] - 1)
  for (let col = 0; col < 5; col++) {
    let holes = 0
    for (let i = 20 + col; i >= 0; i -= 5) {
      if (picked.includes(i)) holes++
      else {
        board[i + holes * 5] = board[i]
        drops[i + holes * 5] = holes
      }
    }
    const needed = range(4).filter((i) => left[i] > 0)
    for (let row = 0; row < holes; row++) {
      const i = row * 5 + col
      board[i] =
        needed.length && rng() < 0.5 ? needed[Math.floor(rng() * needed.length)] : Math.floor(rng() * 4)
      drops[i] = holes
    }
  }
  if (!bloomHint(board)) {
    const column = picked[0] % 5
    for (let i = 0; i < 3; i++) board[column + i * 5] = board[column + 10]
  }
  return {
    state: { ...state, board, left, seed: Math.floor(rng() * 2 ** 32), moves: state.moves + 1 },
    drops,
    picked,
  }
}

export function line(kind, n, index) {
  if (kind === 'spoke') return [index, index + 6, index + 12]
  if (kind === 'ring') return range(6).map((i) => index * 6 + i)
  return range(n).map((i) => (kind === 'row' ? index * n + i : index + n * i))
}
export function shift(board, indices, offset) {
  const next = board.slice()
  indices.forEach((i, k) => (next[indices[mod(k + offset, indices.length)]] = board[i]))
  return next
}
export const aligned = (board, i) => board[i] === board[i + 6] && board[i] === board[i + 12]
export const matches = (board) => range(6).filter((i) => aligned(board, i)).length
export function status(s) {
  if (s.game === 0) return s.left.every((n) => n === 0) ? 'win' : s.moves >= s.limit ? 'loss' : ''
  if (s.game === 1) return matches(s.board) === 6 ? 'win' : ''
  return s.board.every((v, i) => v === i) ? 'win' : ''
}

export function newPuzzle(game, level) {
  const seed = 37258 + level * 131
  const rng = random(seed)
  const s = { game, level, moves: 0, seed }
  if (game === 0) {
    const goal = 9 + Math.min(6, level)
    const board =
      level === 1
        ? [0, 0, 1, 2, 3, 1, 0, 2, 2, 1, 3, 1, 0, 1, 1, 3, 3, 2, 0, 3, 2, 1, 2, 3, 0]
        : range(25).map(() => Math.floor(rng() * 4))
    if (!bloomHint(board)) board[0] = board[1] = board[2]
    return { ...s, left: range(4).fill(goal), limit: Math.ceil(goal * 1.45), board }
  }
  const orbit = game === 1
  const n = orbit ? 6 : level <= 2 ? 3 : 4
  const count = orbit ? 18 : n * n
  const steps = Math.min(14, (orbit ? 3 : 4) + level)
  const kinds = orbit ? ['ring', 'spoke'] : ['row', 'col']
  let board, solution
  do {
    board = range(count).map((i) => (orbit ? i % 3 : i))
    solution = []
    for (let step = 0; step < steps; step++) {
      const kind = kinds[step % 2]
      const index = Math.floor(rng() * (kind === 'ring' ? 3 : n))
      const delta = kind === 'spoke' ? 1 : rng() > 0.5 ? 1 : -1
      const cells = line(kind, n, index)
      board = shift(board, cells, delta)
      solution.unshift({ kind, index, delta: -delta })
    }
  } while (orbit ? matches(board) > 1 : board.filter((v, i) => v === i).length > n)
  return { ...s, n, board, solution }
}
