import { random, range, trace, bloomHint, runLength } from '../rules.js'

export const towers = [
  {
    name: 'Ember',
    target: 75,
    quest: 'Make a chain of 6',
    story: 'The stars went out last night. Light the five towers to wake the sun.',
    ending: 'A spark leaps from the tower. Across the river, the sleeping city stirs.',
  },
  {
    name: 'Tide',
    target: 85,
    quest: 'Cast two groups in one drag',
    story: 'The river flows backward. Wizard hats give twice the sparks here.',
    ending: 'The river turns. A bell rings high above the forest.',
  },
  {
    name: 'Briar',
    target: 95,
    quest: 'Trigger 4 charms',
    story: 'Thorns cover the gate. Chains of five now bring a charm.',
    ending: 'The thorns turn to gold. You find the path into the clouds.',
  },
  {
    name: 'Storm',
    target: 105,
    quest: 'Trigger two charms in one cast',
    story: 'The storm feeds on magic. Each charm gives four extra sparks.',
    ending: 'The clouds part. One dark tower stands between you and the sun.',
  },
  {
    name: 'Dawn',
    target: 120,
    quest: 'Make a chain of 9',
    story: 'The sun is trapped inside the last tower. Mix groups for six extra sparks each.',
    ending: 'All five towers shine. The sun wakes, and the city opens its gates.',
  },
]
export const charms = ['', 'Gale', 'Nova', 'Time']
export function begin(tower = 0, seed = Math.floor(Math.random() * 4294967296)) {
  const rng = random(seed)
  const board =
    tower === 0
      ? [0, 0, 1, 2, 3, 1, 0, 2, 2, 1, 3, 1, 0, 1, 1, 3, 3, 2, 0, 3, 2, 1, 2, 3, 0]
      : range(25).map(() => Math.floor(rng() * 4))
  if (!bloomHint(board)) board[0] = board[1] = board[2]
  const bonuses = range(25).fill(0)
  const chain = bloomHint(board)
  bonuses[tower === 0 ? 6 : chain[1]] = 1
  bonuses[tower === 0 ? 17 : (chain[1] + 11) % 25] = 2
  if (tower >= 2) bonuses[(chain[1] + 8) % 25] = 3
  return {
    tower,
    seed,
    board,
    bonuses,
    energy: 0,
    moves: 15,
    turn: 0,
    longest: 0,
    triggered: 0,
    star: false,
  }
}
export function status(s) {
  return s.energy >= towers[s.tower].target ? 'win' : s.moves <= 0 ? 'loss' : ''
}

// Only full groups cast. Each bonus can fire once, including those in the blast.
export function preview(s, path) {
  const tail = runLength(s.board, path)
  const links = tail < 3 ? path.slice(0, -tail) : path
  const count = links.length
  if (!count) return null
  const groups = links.filter((i, k) => s.board[i] !== s.board[links[k - 1]]).length
  const cleared = links.slice()
  const magic = []
  let time = 0
  for (const i of cleared) {
    const type = s.bonuses[i]
    if (!type) continue
    magic.push({ type, i })
    if (type === 3) {
      time += 2
      continue
    }
    for (let j = 0; j < 25; j++) {
      const dx = Math.abs((j % 5) - (i % 5)),
        dy = Math.abs(Math.floor(j / 5) - Math.floor(i / 5))
      if ((type === 1 ? dy === 0 : Math.max(dx, dy) <= 1) && !cleared.includes(j)) cleared.push(j)
    }
  }
  const special = [
    0,
    cleared.filter((i) => s.board[i] === 3).length,
    0,
    4 * magic.length,
    (groups - 1) * 6,
  ][s.tower]
  const points = cleared.length + Math.floor((count - 2) ** 2 * 0.45) + special
  const star = [count >= 6, groups >= 2, s.triggered + magic.length >= 4, magic.length >= 2, count >= 9][
    s.tower
  ]
  return { cleared, magic, points, count, time, star }
}

export function cast(s, path) {
  const hit = preview(s, path)
  if (!hit || status(s)) return null
  const { cleared, magic, points, count, time, star } = hit
  const rng = random(s.seed)
  const drops = range(25).fill(0)
  const board = s.board.slice(),
    bonuses = s.bonuses.slice()
  const fresh = []
  for (let col = 0; col < 5; col++) {
    let holes = 0
    for (let i = 20 + col; i >= 0; i -= 5) {
      if (cleared.includes(i)) {
        holes++
        continue
      }
      const dest = i + holes * 5
      board[dest] = s.board[i]
      bonuses[dest] = s.bonuses[i]
      drops[dest] = holes
    }
    for (let i = col; i < holes * 5; i += 5) {
      board[i] = Math.floor(rng() * 4)
      bonuses[i] = 0
      fresh.push(i)
      drops[i] = holes
    }
  }
  if (!bloomHint(board)) {
    const i = fresh[0]
    board[i] = board[i + 5] = board[i + 10]
  }
  let total = bonuses.filter(Boolean).length
  const spawn = []
  const guaranteed = count >= (s.tower === 2 ? 5 : 6) || total === 0
  const choice = fresh[Math.floor(rng() * fresh.length)]
  for (const i of [choice, ...fresh.filter((k) => k !== choice)]) {
    if (i !== choice && total >= 4) continue
    if ((guaranteed && i === choice) || (total < 4 && rng() < 0.12)) {
      bonuses[i] = 1 + Math.floor(rng() * 3)
      total++
      spawn.push(i)
    }
  }
  return {
    ...hit,
    drops,
    spawn,
    state: {
      ...s,
      board,
      bonuses,
      seed: Math.floor(rng() * 4294967296),
      energy: s.energy + points,
      moves: s.moves - 1 + time,
      turn: s.turn + 1,
      longest: Math.max(s.longest, count),
      triggered: s.triggered + magic.length,
      star: s.star || star,
    },
  }
}

export function hint(s) {
  let best = 0,
    result
  function visit(path) {
    const hit = preview(s, path)
    if (hit && hit.points + hit.time * 4 > best) {
      best = hit.points + hit.time * 4
      result = path
    }
    if (path.length >= 6) return
    for (let i = 0; i < 25; i++) {
      const next = trace(s.board, path, i)
      if (next.length > path.length) visit(next)
    }
  }
  for (let i = 0; i < 25; i++) visit([i])
  return result
}
