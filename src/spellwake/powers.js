import { bloomHint } from '../rules.js'

export const charms = ['', 'Gale', 'Nova', 'Time', 'Torrent', 'Comet', 'Prism']
// Crates stay in their sockets while tiles fall past them. The second list is chained shut.
const patterns = {
  5: [[12]],
  9: [[11, 13]],
  12: [[7, 17]],
  14: [[6, 18]],
  15: [[8, 16]],
  18: [[10, 14], [12]],
  20: [[11, 13], [17]],
  22: [[5, 9]],
  23: [[6, 18], [13]],
  25: [[6, 8], [17]],
  26: [[11, 13], [7]],
  31: [[6, 16], [17]],
  35: [[7, 11, 17]],
  39: [
    [7, 12],
    [11, 13],
  ],
  40: [
    [6, 18],
    [8, 16],
  ],
  43: [[7, 17], [12]],
  44: [[13, 14, 16, 18]],
  47: [
    [10, 14],
    [7, 17],
  ],
  52: [
    [5, 9],
    [10, 14],
  ],
  53: [
    [11, 13],
    [6, 18],
  ],
  59: [
    [7, 17],
    [11, 13],
  ],
  61: [
    [6, 12, 18],
    [8, 16],
  ],
  64: [
    [8, 16],
    [11, 13],
  ],
  70: [
    [7, 17],
    [10, 14],
  ],
  72: [
    [6, 18],
    [11, 13],
  ],
  77: [
    [6, 8],
    [7, 12, 17],
  ],
  84: [
    [5, 9, 17],
    [15, 19],
  ],
  85: [
    [7, 12],
    [11, 13, 17],
  ],
  87: [[6, 8, 16, 18], [12]],
  88: [
    [9, 19],
    [14, 22],
  ],
  93: [
    [11, 13],
    [7, 17],
  ],
  94: [
    [7, 17],
    [6, 12, 18],
  ],
  98: [
    [10, 14, 16, 18],
    [11, 13],
  ],
}
export function crates(tower) {
  const pattern = patterns[tower + 1]
  if (!pattern) return
  const cells = Array(25).fill(0)
  pattern.forEach((row, k) =>
    row.forEach((i) => {
      cells[i] = k + 1
    }),
  )
  return cells
}
export function openChain(board, boxes) {
  return bloomHint(boxes ? board.map((v, i) => (boxes[i] ? -i - 1 : v)) : board)
}

export function trigger(s, links, area) {
  const magic = []
  let time = 0
  const cleared = new Set(area)
  const end = links.at(-1)
  const fusion = Math.min(3, links.filter((i) => s.bonuses[i]).length)
  if (fusion >= 2) {
    for (let j = 0; j < 25; j++)
      if (fusion === 3 || j % 5 === end % 5 || Math.floor(j / 5) === Math.floor(end / 5)) cleared.add(j)
  }
  // Iteration also visits new cells reached by a blast. Each can fire only once.
  for (const i of cleared) {
    const type = s.bonuses[i]
    if (!type || s.boxes?.[i]) continue
    magic.push({ type, i })
    if (type === 3) {
      time += 2
      continue
    }
    for (let j = 0; j < 25; j++) {
      const dx = Math.abs((i % 5) - (j % 5)),
        dy = Math.abs(Math.floor(i / 5) - Math.floor(j / 5))
      if (
        (type === 1 && dy === 0) ||
        (type === 2 && Math.max(dx, dy) <= 1) ||
        (type === 4 && dx === 0) ||
        (type === 5 && dx === dy) ||
        (type === 6 && s.board[i] === s.board[j])
      )
        cleared.add(j)
    }
  }
  const boxes = s.boxes?.slice()
  const cracked = []
  if (boxes) {
    for (let i = 0; i < 25; i++) {
      if (!boxes[i]) continue
      if (
        cleared.has(i) ||
        [i - 5, i + 5, i - 1, i + 1].some(
          (j) => cleared.has(j) && !s.boxes[j] && Math.abs((i % 5) - (j % 5)) <= 1,
        )
      ) {
        boxes[i] = boxes[i] === 3 ? 0 : boxes[i] - 1
        cracked.push(i)
      }
    }
    for (let i = 0; i < 25; i++) if (s.boxes[i]) cleared.delete(i)
  }
  return { magic, time, fusion, boxes, cracked, cleared: [...cleared] }
}
