import { retaliate } from './guardians.js'
import { adventure, startTrial, prepare, resolveTrial, trialStar } from './adventures.js'
import { closed, thread, motif, figure, pathPower, arrow } from './weaving.js'
import { random, range, neighbors, runLength } from '../rules.js'
import { catLevel, catLayout, walk, shortest, homeward } from './catwalk.js'
import { crates, openChain, trigger } from './powers.js'
export { charms } from './powers.js'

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
const legacy = [
  ...original.map((t, i) => ({ ...t, mode: modes[i], moves: 15 })),
  ...extension.map((t, i) => {
    const starLength = i < 25 ? 6 + Math.floor(i / 8) : 7 + Math.floor((i - 25) / 25)
    return { ...t, starLength, quest: 'Make a chain of ' + starLength }
  }),
]
export const towers = legacy.map((t, i) => catLevel(t, i + 1) ?? adventure(t, i + 1))
export function extend(s, path, i) {
  if (!Number.isInteger(i) || i < 0 || i >= 25 || !path.length) return path
  const t = towers[s.tower]
  if (t.mode === 'cat') return walk(catLayout(t, s), path, i)
  if (s.boxes?.[i] || s.boxes?.[path[0]]) return path
  return thread(s, path, i, towers[s.tower].mode === 'duet')
}
const oldTargets = [75, 85, 95, 105, 120]
function mission(tower, seed, boxes) {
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
    [
      [],
      [0, 2, 4],
      [0, 1, 3, 4, 5, 9, 11, 12, 13, 15, 19, 20, 22, 24],
      [0, 3, 6, 14, 17, 20, 23],
      [],
    ][tower]
  return {
    marks,
    spell,
    ...startTrial(t, seed, boxes),
    step: 0,
    thorns: ['vine', 'ice'].includes(t.mode) ? marks : [],
    ...(t.seconds ? { remaining: t.seconds * 1000, started: false } : {}),
  }
}

// Retain the player's tower, board and equivalent progress from the spark-only game.
export function upgrade(s) {
  const t = towers[s.tower]
  if (t.plan && !s.trial) {
    const prev = legacy[s.tower]
    const done =
      prev.encore || ['spell', 'chain', 'crown', 'tide'].includes(prev.mode)
        ? s.step
        : prev.target - s.marks.length
    const fraction = Math.max(0, Math.min(1, done / prev.target))
    const migrated = {
      ...s,
      ...startTrial(t, s.seed, s.boxes),
      thorns: [],
      board: s.board.slice(),
      step: Math.floor(fraction * t.target),
    }
    if (t.mode === 'aim') migrated.marks = migrated.marks.slice(migrated.step)
    if (t.mode === 'vault') migrated.marks = migrated.marks.slice(2 * migrated.step)
    if (t.mode === 'gather') {
      let filled = migrated.step
      migrated.baskets = t.plan.map((n) => {
        const amount = Math.min(filled, n)
        filled -= amount
        return n - amount
      })
    }
    if (s.moves > 0) migrated.moves = Math.max(s.moves, Math.ceil(t.moves * (1 - fraction)))
    if (t.mode === 'cat') {
      delete migrated.remaining
      delete migrated.boxes
      migrated.bonuses = range(25).fill(0)
      migrated.charged = false
      if (s.moves > 0) migrated.moves = t.target - migrated.step
    }
    prepare(t, migrated, migrated.board, random(s.seed))
    return migrated
  }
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
  if (
    towers[s.tower].plan ||
    towers[s.tower].encore ||
    ['spell', 'tide', 'crown', 'chain'].includes(towers[s.tower].mode)
  )
    return s.step
  return towers[s.tower].target - s.marks.length
}

function resolve(s, links, cleared, magic, groups) {
  let { marks, step, thorns } = s
  let moves = []
  const t = towers[s.tower]
  const mode = modeOf(t, s)
  if (['tiles', 'beam', 'wisp', 'chain', 'ice'].includes(mode))
    return resolveNew(t, s, links, cleared)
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
  const boxes = crates(tower)
  const initial = mission(tower, seed, boxes)
  prepare(towers[tower], initial, board, rng)
  if (towers[tower].mode !== 'duet' && !openChain(board, boxes)) board[0] = board[1] = board[2]
  const bonuses = range(25).fill(0)
  const chain = openChain(board, boxes) ?? [0, 1]
  bonuses[tower === 0 ? 6 : chain[1]] = tower === 0 ? 1 : [1, 4, 5, 2, 6][tower % 5]
  // Give the player a reachable pair before the first moving clouds.
  const triple = tower === 9 || tower === 34 || tower === 64
  const pair = triple || tower === 3 || (tower > 5 && tower % 6 === 3)
  bonuses[tower === 0 ? 17 : pair ? chain[0] : (chain[1] + 11) % 25] = pair ? 1 : 2
  if (tower >= 2) bonuses[(chain[1] + 8) % 25] = 3
  if (triple) bonuses[chain.at(-1)] = 5
  if (towers[tower].mode === 'cat') bonuses.fill(0)
  if (boxes)
    boxes.forEach((n, i) => {
      if (n) bonuses[i] = 0
    })
  return {
    ...initial,
    boxes,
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
  const t = towers[s.tower]
  if (t.mode === 'cat') return homeward(t, s, path)
  if (s.boxes && path.some((i) => s.boxes[i])) return null
  const loop = closed(path)
  const open = loop ? path.slice(0, -1) : path
  const tail = runLength(s.board, open)
  const links = tail < (t.mode === 'duet' ? 2 : 3) ? open.slice(0, -tail) : open
  const count = links.length
  if (!count) return null
  const groups = links.filter((i, k) => s.board[i] !== s.board[links[k - 1]]).map((i) => s.board[i])
  const shape = groups.length === 1 ? figure(links, loop) : null
  const ray = t.mode === 'aim' ? arrow(links) : []
  let cleared = expand(t, s, links)
  let pivot = links.at(-1)
  let targets = []
  if (shape || s.charged) {
    const power = pathPower(s, links, shape)
    // Keep spell targets separate from tiles cleared by chapter rules or charms.
    if (shape === 'bolt' || shape === 'loop')
      targets = Array.from(power.extras).filter((i) => !links.includes(i))
    if (shape === 'bolt') targets = targets.slice(0, 3)
    pivot = power.pivot
    for (const i of power.extras) if (!cleared.includes(i)) cleared.push(i)
  }
  for (const i of ray) if (!cleared.includes(i)) cleared.push(i)
  const effects = trigger(s, links, cleared)
  const { magic } = effects
  cleared = effects.cleared
  const points = cleared.length + Math.floor((count - 2) ** 2 * 0.45)
  const objective = t.plan
    ? resolveTrial(t, s, links, cleared, groups, shape, ray, magic)
    : resolve(s, links, cleared, magic, groups)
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
      : t.plan || t.encore || ['spell', 'chain', 'crown', 'tide'].includes(t.mode)
        ? objective.step - s.step
        : s.marks.length - objective.marks.length
  const star = t.plan
    ? trialStar(t, gain, groups, objective, s)
    : s.tower >= 5
      ? count >= t.starLength
      : [
          count >= 6,
          groups.length >= 2,
          s.triggered + magic.length >= 4,
          magic.length >= 2,
          count >= 9,
        ][s.tower]
  return {
    ...effects,
    points,
    count,
    star,
    objective,
    gain,
    shape,
    ray,
    pivot,
    targets,
    links,
    charged: !!s.charged,
  }
}

export function cast(s, path) {
  const hit = preview(s, path)
  if (!hit || status(s)) return null
  const { cleared, magic, points, count, time, star } = hit
  if (towers[s.tower].mode === 'cat')
    return {
      ...hit,
      spawn: [],
      drops: [],
      changed: [],
      state: {
        ...s,
        step: s.step + 1,
        turn: s.turn + 1,
        moves: s.moves - 1,
        longest: Math.max(s.longest, count),
        star: s.star || star,
      },
    }
  const rng = random(s.seed)
  const drops = range(25).fill(0)
  const board = s.board.slice(),
    bonuses = s.bonuses.slice()
  const fresh = []
  for (let col = 0; col < 5; col++) {
    const gaps = []
    for (let i = 20 + col; i >= 0; i -= 5) {
      if (s.boxes?.[i]) continue
      gaps.push(i)
      if (cleared.includes(i)) continue
      const dest = gaps.shift()
      board[dest] = s.board[i]
      bonuses[dest] = s.bonuses[i]
      drops[dest] = (dest - i) / 5
    }
    let entry = col - gaps.length * 5
    for (const i of gaps.reverse()) {
      board[i] = Math.floor(rng() * 4)
      bonuses[i] = 0
      fresh.push(i)
      drops[i] = (i - entry) / 5
      entry += 5
    }
  }
  const before = board.slice()
  prepare(towers[s.tower], hit.objective, board, rng)
  let total = bonuses.filter(Boolean).length
  const spawn = []
  for (const i of hit.cracked)
    if (!hit.boxes[i]) {
      bonuses[i] = 4 + ((i + s.turn) % 3)
      spawn.push(i)
      total++
    }
  const guaranteed = count >= (s.tower === 2 ? 5 : 6) || total === 0
  const choice = fresh[Math.floor(rng() * fresh.length)]
  for (const i of [choice, ...fresh.filter((k) => k !== choice)]) {
    if (i !== choice && total >= 4) continue
    if ((guaranteed && i === choice) || (total < 4 && rng() < 0.12)) {
      bonuses[i] = 1 + Math.floor(rng() * Math.min(6, s.tower + 3))
      total++
      spawn.push(i)
    }
  }
  const fight = hit.objective.battle
  if (fight?.strike) {
    hit.beforeAttack = { board: board.slice(), bonuses: bonuses.slice(), boxes: hit.boxes?.slice() }
    hit.attackCells = retaliate(towers[s.tower].boss.id, hit, board, bonuses, s.turn)
  }
  if (!openChain(board, hit.boxes) && towers[s.tower].mode !== 'duet') {
    board[0] = board[1] = board[2]
  }
  return {
    ...hit,
    drops,
    spawn,
    changed: range(25).filter((i) => board[i] !== before[i] && !fresh.includes(i)),
    state: {
      ...s,
      boxes: hit.boxes,
      ...(fight ? { armor: fight.armor, countdown: fight.countdown } : {}),
      charged: count >= 7,
      ...(s.trial ? { baskets: hit.objective.baskets, locks: hit.objective.locks } : {}),
      board,
      bonuses,
      seed: Math.floor(rng() * 4294967296),
      energy: s.energy + points,
      marks: hit.objective.marks,
      step: hit.objective.step,
      thorns: hit.objective.thorns,
      moves: s.moves - 1 - (fight?.cost ?? 0) + (s.remaining === undefined ? time : 0),
      ...(s.remaining !== undefined ? { remaining: s.remaining + time * 2000 } : {}),
      misses: hit.gain ? 0 : (s.misses || 0) + 1,
      turn: s.turn + 1,
      longest: Math.max(s.longest, count),
      triggered: s.triggered + magic.length,
      star: s.star || star,
    },
  }
}

const nearby = range(25).map((i) => range(25).filter((j) => neighbors(i, j)))

// Search complete groups only. The board can have thousands of partial chains.
export function hint(s) {
  if (status(s)) return
  const t = towers[s.tower]
  if (t.mode === 'cat') return shortest(catLayout(t, s))
  if (t.mode === 'sigil' && s.step < t.target) {
    const requested = motif(s.board, t.sequence[s.step])
    if (requested) return requested
  }
  const duet = t.mode === 'duet'
  const min = duet ? 2 : 3
  const limit = duet ? 6 : Math.max(7, s.star ? 0 : s.tower === 4 ? 9 : (t.starLength ?? 0))
  const left = t.target - progress(s)
  let best = -Infinity,
    priority = -1,
    result,
    budget
  function visit(path, run) {
    if (budget <= 0) return
    const loop = closed(path)
    if (run >= min || loop) {
      budget--
      const hit = preview(s, path)
      const fall =
        t.mode === 'tide' ? hit.objective.moves.reduce((n, i, k) => n + (i - s.marks[k]) / 5, 0) : 0
      const keys = t.mode === 'vault' ? s.marks.length - hit.objective.marks.length - hit.gain : 0
      const win = hit.gain >= left
      const star = !s.star && hit.star
      const survives = s.moves === 1 && s.remaining === undefined && hit.time > 0
      const rank = win ? (star ? 3 : 2) : survives ? 1 : 0
      const score =
        hit.gain * 50 +
        keys * 30 +
        (hit.objective.battle?.blocked ? 54 : 0) +
        fall * 10 +
        hit.cracked.length * 3 +
        Math.max(0, s.thorns.length - hit.objective.thorns.length) * 15 +
        hit.count +
        (hit.count >= 7 ? 5 : 0) +
        (star ? 2 : 0) +
        hit.time * 2
      if (rank > priority || (rank === priority && score > best)) {
        priority = rank
        best = score
        result = path
      }
    }
    if (loop || path.length >= limit) return
    const last = path.at(-1)
    for (const i of nearby[last]) {
      if (s.boxes?.[i]) continue
      const same = s.board[i] === s.board[last]
      if (!same && (run < min || path.length + min > limit)) continue
      if (path.includes(i)) {
        if (i === path[0] && run === path.length && run >= 4) visit([...path, i], run)
        continue
      }
      visit([...path, i], same ? run + 1 : 1)
    }
  }
  // Give every starting tile a chance, even on a single-color board.
  for (let i = 0; i < 25; i++) {
    budget = 128
    if (!s.boxes?.[i]) visit([i], 1)
  }
  return result
}
