import { neighbors, range, runLength, trace } from '../rules.js'
const cells = range(25)
const x = (i) => i % 5,
  y = (i) => Math.floor(i / 5)
export const shapes = {
  line: {
    label: 'Ray',
    prompt: 'Draw a ray',
    dots: [
      [3, 12],
      [13, 12],
      [23, 12],
      [33, 12],
    ],
    color: '#22d4fa',
    effect: 'Four in a line clear that line.',
  },
  bend: {
    label: 'Elbow',
    prompt: 'Draw an L',
    dots: [
      [8, 4],
      [8, 12],
      [8, 20],
      [24, 20],
    ],
    color: '#ff8561',
    effect: 'Turn a right angle to blast the corner.',
  },
  bolt: {
    label: 'Bolt',
    prompt: 'Draw a bolt',
    dots: [
      [4, 5],
      [18, 5],
      [18, 19],
      [32, 19],
    ],
    color: '#ba87ff',
    effect: 'Zigzag to strike up to three more matches.',
  },
  loop: {
    label: 'Loop',
    prompt: 'Close a loop',
    dots: [
      [10, 4],
      [26, 4],
      [26, 20],
      [10, 20],
    ],
    color: '#29f3bb',
    effect: 'Link back to the start to clear every matching symbol.',
  },
}
export const closed = (p) => p.length >= 5 && p[0] === p.at(-1)
export function thread(s, path, i, duet) {
  if (closed(path)) return i === path.at(-2) ? path.slice(0, -1) : path
  if (
    path.length >= 4 &&
    i === path[0] &&
    neighbors(path.at(-1), i) &&
    path.every((j) => s.board[j] === s.board[i])
  )
    return [...path, i]
  if (duet && neighbors(path.at(-1), i) && !path.includes(i) && runLength(s.board, path) >= 2)
    return [...path, i]
  return trace(s.board, path, i)
}
export function figure(p, loop) {
  if (loop) return 'loop'
  if (p.length < 4) return null
  const a = p[1] - p[0],
    b = p.at(-1) - p.at(-2)
  const d = p.slice(1).map((v, i) => v - p[i])
  if (d.every((k) => k === a)) return 'line'
  if (a === b && d[1] !== a && d.every((k, i) => k === d[i % 2])) return 'bolt'
  const bend = d.findIndex((k) => k !== a)
  if (
    d.slice(bend).every((k) => k === b) &&
    (x(p[1]) - x(p[0])) * (x(p.at(-1)) - x(p.at(-2))) +
      (y(p[1]) - y(p[0])) * (y(p.at(-1)) - y(p.at(-2))) ===
      0
  )
    return 'bend'
  return null
}
export function pathPower(s, p, shape) {
  const first = p[0],
    end = p.at(-1)
  const dx = x(p[1]) - x(first),
    dy = y(p[1]) - y(first)
  const extras = new Set()
  let pivot = end
  if (shape === 'bend') {
    pivot = p[p.findIndex((v, k) => k > 0 && v - p[k - 1] !== p[1] - first) - 1]
  }
  for (const i of cells) {
    if (shape === 'line' && (x(i) - x(first)) * dy === (y(i) - y(first)) * dx) extras.add(i)
    if (shape === 'bend' && neighbors(i, pivot)) extras.add(i)
    if (shape === 'loop' && s.board[i] === s.board[first]) extras.add(i)
    if (shape === 'bolt' && !p.includes(i) && s.board[i] === s.board[end] && extras.size < 3)
      extras.add(i)
  }
  if (s.charged) for (const i of cells) if (s.board[i] === s.board[first]) extras.add(i)
  return { extras, pivot }
}

// A legal four-tile motif is planted only when the next request has no solution.
const patterns = { line: [], bend: [], bolt: [], loop: [] }
for (const origin of cells) {
  for (const [shape, points] of Object.entries({
    line: [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
    ],
    bend: [
      [0, 0],
      [1, 0],
      [2, 0],
      [2, 1],
    ],
    bolt: [
      [0, 0],
      [1, 0],
      [1, 1],
      [2, 1],
    ],
    loop: [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
  })) {
    for (const sign of [-1, 1])
      for (let rotation = 0; rotation < 4; rotation++) {
        const path = []
        for (const [u, v] of points) {
          let a = u,
            b = v * sign
          for (let r = 0; r < rotation; r++) [a, b] = [-b, a]
          const col = x(origin) + a,
            row = y(origin) + b
          if (col < 0 || col > 4 || row < 0 || row > 4) break
          path.push(row * 5 + col)
        }
        if (path.length === 4) patterns[shape].push(path)
      }
  }
}
export function motif(board, shape, rng) {
  const options = patterns[shape]
  const start = rng ? Math.floor(rng() * options.length) : 0
  let best,
    changes = 5,
    color
  for (let j = 0; j < options.length; j++) {
    const path = options[(start + j) % options.length]
    for (const i of path) {
      const cost = path.reduce((n, k) => n + Number(board[k] !== board[i]), 0)
      if (cost < changes) {
        best = path
        changes = cost
        color = board[i]
      }
    }
    if (changes === 0) break
  }
  if (changes && !rng) return null
  if (changes) for (const i of best) board[i] = color
  return shape === 'loop' ? [...best, best[0]] : best
}

export function arrow(p) {
  const end = p.at(-1),
    i = p.at(-2)
  const dx = x(end) - x(i),
    dy = y(end) - y(i)
  const ray = []
  let u = x(end) + dx,
    v = y(end) + dy
  while ((dx || dy) && u >= 0 && u < 5 && v >= 0 && v < 5) {
    ray.push(u + v * 5)
    u += dx
    v += dy
  }
  return ray
}
