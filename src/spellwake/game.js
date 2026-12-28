import { random, range, trace, bloomHint, runLength } from '../rules.js'

import { extension, expand, resolveNew, modeOf, drift } from './campaign.js'
const original = [
  {
    name: 'Ember',
    goal: 'Light Ember Tower',
    rule: 'Cast chains to collect 75 sparks. Longer chains give more sparks.',
    target: 75,
    quest: 'Make a chain of 6',
    story: 'The stars went out last night. Light the five towers to wake the sun.',
    ending: 'A spark leaps from the tower. Across the river, the sleeping city stirs.',
  },
  {
    name: 'Tide',
    goal: 'Sink the pearls',
    rule: 'Drop two waves of pearls to the bottom. Clear items below them. Link five or more to lower every pearl one extra row.',
    target: 6,
    quest: 'Cast two groups in one drag',
    story: 'Six lost pearls hold back the tide.',
    ending: 'The river turns. A bell rings high above the forest.',
  },
  {
    name: 'Briar',
    goal: 'Cut the vines',
    rule: 'Clear items on or beside the vines twice. The first cut removes the thorns. Diagonal contact does not count.',
    target: 14,
    quest: 'Trigger 4 charms',
    story: 'A thorn hedge has sealed the forest gate.',
    ending: 'The thorns turn to gold. You find the path into the clouds.',
  },
  {
    name: 'Storm',
    goal: 'Break the storm',
    rule: 'Trigger a charm to strike clouds in its column. Link five or more for a free strike. Clouds drift right after each cast.',
    target: 7,
    quest: 'Trigger two charms in one cast',
    story: 'Seven thunderclouds guard the mountain pass.',
    ending: 'The clouds part. The mountain pass opens.',
  },
  {
    name: 'Dawn',
    goal: 'Cast the sunrise',
    rule: 'Match the symbols from left to right. Each matching group fills one symbol. If none match, a chain of six fills the next symbol.',
    target: 6,
    quest: 'Make a chain of 9',
    story: 'The sunrise spell is written in the sky.',
    ending: 'A ribbon of sunlight spills over the city walls.',
  },
]
const modes = ['energy', 'tide', 'vine', 'storm', 'spell']
export const towers = [
  ...original.map((t, i) => ({ ...t, mode: modes[i], moves: 15 })),
  ...extension.map((t, i) => {
    const starLength = i < 25 ? 6 + Math.floor(i / 8) : 7 + Math.floor((i - 25) / 25)
    return { ...t, starLength, quest: 'Make a chain of ' + starLength }
  }),
]
export const charms = ['', 'Gale', 'Nova', 'Time']
const oldTargets = [75, 85, 95, 105, 120]
function mission(tower, seed) {
  const rng = random(seed + 423)
  const spell = []
  const t = towers[tower]
  if (t.mode === 'spell' || t.mode === 'crown') {
    let type = Math.floor(rng() * 4)
    for (let i = 0; i < towers[tower].target; i++) {
      spell.push(type)
      type = (type + 1 + Math.floor(rng() * 3)) % 4
    }
  }
  const marks =
    t.waves?.[0] ??
    t.marks ??
    [[], [0, 2, 4], [0, 1, 3, 4, 5, 9, 11, 12, 13, 15, 19, 20, 22, 24], [0, 3, 6, 14, 17, 20, 23], []][
      tower
    ]
  return {
    marks,
    spell,
    step: 0,
    thorns: ['vine', 'ice'].includes(t.mode) ? marks : [],
    ...(t.seconds ? { remaining: t.seconds * 1000, started: false } : {}),
  }
}

// Retain the player's tower, board and equivalent progress from the spark-only game.
export function upgrade(s) {
  if (s.marks) return s
  const next = { ...s, ...mission(s.tower, s.seed) }
  if (s.tower === 0) return next
  const fraction = Math.min(1, s.energy / oldTargets[s.tower])
  const done = Math.floor(towers[s.tower].target * fraction)
  if (s.tower === 4) next.step = done
  else if (s.tower === 1) {
    next.step = done
    next.marks = next.marks.slice(done % 3)
    if (done === 6) next.marks = []
  } else next.marks = next.marks.slice(done)
  if (s.tower === 2) next.thorns = next.marks
  if (fraction < 1 && s.moves > 0) next.moves = Math.max(s.moves, Math.ceil(15 * (1 - fraction)))
  return next
}

export function progress(s) {
  if (s.tower === 0) return s.energy
  if (towers[s.tower].encore || ['spell', 'tide', 'crown', 'chain'].includes(towers[s.tower].mode))
    return s.step
  return towers[s.tower].target - s.marks.length
}

function resolve(s, links, cleared, magic, groups) {
  let { marks, step, thorns } = s
  let moves = []
  const t = towers[s.tower]
  const mode = modeOf(t, s)
  if (['tiles', 'beam', 'wisp', 'chain', 'ice'].includes(mode)) return resolveNew(t, s, links, cleared)
  if (mode === 'tide') {
    moves = marks.map((i) => {
      const below = cleared.filter((j) => j > i && j % 5 === i % 5).length
      return Math.min(i + 5 * (below + (links.length >= 5 ? 1 : 0)), 20 + (i % 5))
    })
    marks = moves.filter((i) => i < 20)
    step += s.marks.length - marks.length
    if (!marks.length && step < t.target) {
      const waves = t.waves ?? [
        [0, 2, 4],
        [0, 2, 4],
      ]
      marks = waves[step / waves[0].length]
    }
  }
  if (mode === 'vine') {
    const cut = marks.filter((i) =>
      cleared.some(
        (j) => Math.abs((i % 5) - (j % 5)) + Math.abs(Math.floor(i / 5) - Math.floor(j / 5)) <= 1,
      ),
    )
    if (!cut.length && links.length >= 6) cut.push(marks[0])
    moves = marks.map((i) => (cut.includes(i) && !thorns.includes(i) ? -1 : i))
    thorns = thorns.filter((i) => !cut.includes(i))
    marks = moves.filter((i) => i >= 0)
  }
  if (mode === 'storm') {
    moves = marks.map((i) => {
      const struck = magic.some((m) => m.i % 5 === i % 5)
      return struck ? -1 : drift(t, s, i, mode)
    })
    const extra = moves.findIndex((i) => i >= 0)
    if (links.length >= 5 && extra >= 0) moves[extra] = -1
    marks = moves.filter((i) => i >= 0)
  }
  if (mode === 'spell') {
    for (const group of groups) if (s.spell[step] === group) step++
    if (step === s.step && links.length >= 6) step++
  }
  return { marks, step, moves, thorns }
}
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
    ...mission(tower, seed),
    tower,
    seed,
    board,
    bonuses,
    energy: 0,
    moves: towers[tower].moves,
    turn: 0,
    longest: 0,
    triggered: 0,
    star: false,
  }
}
export function status(s) {
  return progress(s) >= towers[s.tower].target
    ? 'win'
    : s.remaining <= 0
      ? 'timeout'
      : s.moves <= 0
        ? 'loss'
        : ''
}

// Only full groups cast. Each bonus can fire once, including those in the blast.
export function preview(s, path) {
  const tail = runLength(s.board, path)
  const links = tail < 3 ? path.slice(0, -tail) : path
  const count = links.length
  if (!count) return null
  const groups = links.filter((i, k) => s.board[i] !== s.board[links[k - 1]]).map((i) => s.board[i])
  const t = towers[s.tower]
  const cleared = expand(t, s, links)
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
  const points = cleared.length + Math.floor((count - 2) ** 2 * 0.45)
  const objective = resolve(s, links, cleared, magic, groups)
  if (t.encore) {
    objective.step = s.step + s.marks.length - objective.marks.length
    if (!objective.marks.length && objective.step < t.target) {
      objective.marks = t.encore
      if (['vine', 'ice'].includes(t.mode)) objective.thorns = t.encore
    }
  }
  const gain =
    s.tower === 0
      ? points
      : t.encore || ['spell', 'chain', 'crown', 'tide'].includes(t.mode)
        ? objective.step - s.step
        : s.marks.length - objective.marks.length
  const star =
    s.tower >= 5
      ? count >= t.starLength
      : [count >= 6, groups.length >= 2, s.triggered + magic.length >= 4, magic.length >= 2, count >= 9][
          s.tower
        ]
  return { cleared, magic, points, count, time, star, objective, gain }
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
      marks: hit.objective.marks,
      step: hit.objective.step,
      thorns: hit.objective.thorns,
      moves: s.moves - 1 + (s.remaining === undefined ? time : 0),
      ...(s.remaining !== undefined ? { remaining: s.remaining + time * 2000 } : {}),
      misses: hit.gain ? 0 : (s.misses || 0) + 1,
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
    const fall =
      towers[s.tower].mode === 'tide' && hit
        ? hit.objective.moves.reduce((n, i, k) => n + (i - s.marks[k]) / 5, 0)
        : 0
    const score = hit
      ? hit.gain * 50 +
        fall * 10 +
        Math.max(0, s.thorns.length - hit.objective.thorns.length) * 15 +
        hit.count +
        hit.time * 2
      : 0
    if (score > best) {
      best = score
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
