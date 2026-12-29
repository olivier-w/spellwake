import { neighbors, range } from '../rules.js'
import { motif } from './weaving.js'

const types = {
  sigil: [
    'Draw the runes',
    'Link four identical tiles in the shape shown. Turn or flip the shape. For a loop, return to the first tile.',
  ],
  route: [
    'Follow the trail',
    'Clear the gold flag to advance two spaces. Link five for one extra step.',
  ],
  guardian: [
    'Hit the guardian',
    'Clear the guardian’s tile for three hits. Clear a neighbor for one. Cast a shape or link six for two extra hits.',
  ],
  duet: [
    'Join pairs',
    'Switch symbols after two matches here. Each complete group after the first rings one bell.',
  ],
  gather: ['Fill the baskets', 'Collect the items shown by linking them directly. Blasts do not count.'],
  aim: [
    'Aim at targets',
    'Your last two tiles fire a beam. Hit targets with the beam or end on one. Link five for a free hit.',
  ],
  vault: [
    'Unlock the seals',
    'Clear a key, then its matching lock on a later turn. Link six to open one extra key or lock.',
  ],
}
const runes = { R: 'line', L: 'bend', Z: 'bolt', O: 'loop' }
// Each entry uses the original tower position, rewards and deadline.
const missions = {
  7: ['sigil', 'RLR', 10],
  12: ['route', [20, 21, 16, 11, 12, 13, 8, 3, 4], 13],
  13: ['sigil', 'RLOZ', 12],
  14: ['aim', [0, 4, 10, 14, 20, 24], 12],
  15: ['guardian', 16, 14],
  16: ['duet', 5, 13],
  19: ['gather', [5, 0, 7, 4], 13],
  21: ['vault', 3, 13],
  23: ['route', [24, 23, 22, 17, 12, 11, 10, 5, 0, 1, 2], 14],
  24: ['sigil', 'OZLR', 11],
  25: ['guardian', 20, 14],
  26: ['aim', [1, 3, 5, 9, 15, 19, 21, 23], 13],
  29: ['duet', 7, 14],
  31: ['route', [15, 10, 11, 12, 7, 8, 13, 18, 19, 24], 13],
  32: ['duet', 6, 13],
  34: ['gather', [6, 6, 5, 0], 13],
  36: ['sigil', 'ZORLZ', 12],
  38: ['vault', 4, 14],
  40: ['guardian', 23, 14],
  41: ['gather', [0, 7, 8, 4], 14],
  43: ['aim', [0, 1, 2, 3, 4, 20, 21, 22, 23, 24], 14],
  44: ['route', [0, 1, 2, 3, 4, 9, 8, 7, 6, 5, 10, 11, 12], 14],
  46: ['vault', 4, 13],
  48: ['duet', 7, 13],
  50: ['sigil', 'ROZLOR', 13],
  51: ['gather', [7, 8, 0, 6], 14],
  52: ['route', [0, 1, 6, 11, 16, 17, 18, 13, 8, 7, 12], 12],
  54: ['vault', 4, 13],
  57: ['duet', 8, 14],
  59: ['aim', [0, 2, 4, 6, 8, 16, 18, 20, 22, 24], 14],
  61: ['aim', [0, 4, 5, 9, 10, 14, 15, 19, 20, 24], 14],
  63: ['sigil', 'ZOLRZ', 11],
  64: ['route', [20, 15, 10, 5, 6, 7, 12, 17, 18, 19, 14, 9, 4], 14],
  67: ['duet', 8, 14],
  68: ['gather', [5, 6, 7, 5], 14],
  70: ['guardian', 25, 15],
  71: ['vault', 4, 14],
  72: ['route', [4, 3, 8, 7, 12, 17, 16, 15, 10, 5, 0, 1, 2], 14],
  74: ['gather', [9, 0, 8, 5], 15],
  76: ['sigil', 'ORZLZO', 12],
  77: ['aim', [0, 1, 3, 4, 10, 11, 13, 14, 20, 21, 23, 24], 15],
  79: ['duet', 8, 14],
  82: ['gather', [6, 8, 6, 5], 15],
  83: ['sigil', 'LZOZLR', 13],
  84: ['aim', [2, 6, 8, 10, 11, 12, 13, 14, 16, 18, 22], 14],
  85: ['guardian', 26, 16],
  86: ['vault', 5, 15],
  88: ['route', [12, 11, 6, 7, 8, 13, 18, 17, 16, 15, 10, 5, 0, 1, 2], 15],
  89: ['duet', 9, 15],
  91: ['vault', 5, 15],
  93: ['aim', [0, 1, 3, 4, 6, 8, 16, 18, 20, 21, 23, 24], 15],
  94: ['route', [10, 5, 0, 1, 2, 3, 4, 9, 14, 19, 24, 23, 22, 21, 20, 15], 16],
  95: ['sigil', 'RLOZLOR', 14],
  96: ['gather', [7, 7, 7, 6], 16],
  98: ['guardian', 28, 16],
  99: ['duet', 10, 16],
}
const stories = {
  7: 'Three runes seal the garden gate.',
  12: 'Guide the meltwater to the frozen mill.',
  13: 'Four runes light the beacon on the ridge.',
  14: 'Aim at the ice pins to free the bridge.',
  15: 'A frost imp guards the mountain pass.',
  16: 'Two bells call to each other across the water.',
  19: 'Gather the gifts that washed ashore.',
  21: 'Find the keys to the cloud gates.',
  23: 'Follow the flags across the glacier.',
  25: 'The wind imp has stolen the ferry sail.',
  26: 'Bring down the two rings around the moon.',
  29: 'Ring the twin bells to open the final gate.',
  32: 'Call the horses with a two-note whistle.',
  34: 'Fill the baskets before the foal wakes.',
  38: 'Open the hayloft before the snow comes.',
  40: 'Free the winged stallion from the ridge imp.',
  46: 'Unlock the storehouse before the storm.',
  50: 'Trace the marks on the old millstone.',
  54: 'Break the seals on the sleeping hives.',
  59: 'Send sunlight into the hollow tree.',
  63: 'Carve the tide marks into the jetty.',
  67: 'Ring the bells to guide the fleet through the fog.',
  70: 'A sea imp has taken the helm.',
  72: 'Find the lost lamb in the fog.',
  77: 'Split the stones that block the pass.',
  83: 'Trace the marks on the forge door.',
  85: 'An ember imp guards the anvil.',
  89: 'Strike the two anvils in turn.',
  93: 'Light the windows in the royal tower.',
  95: 'Trace the royal seal to wake the empress.',
  98: 'One last imp guards the storm bell.',
  99: 'Play the last two notes of the royal spell.',
}
export function adventure(base, number) {
  const spec = missions[number]
  if (!spec) return base
  const [mode, plan, moves] = spec
  const [goal, rule] = types[mode]
  const target =
    mode === 'gather' ? plan.reduce((a, b) => a + b) : typeof plan === 'number' ? plan : plan.length
  const t = {
    name: base.name,
    story: stories[number] ?? base.story,
    seconds: base.seconds,
    mode,
    plan,
    moves,
    goal,
    rule,
    target,
    marks: [],
    quest: base.quest,
    starLength: base.starLength,
  }
  if (mode === 'sigil') {
    t.sequence = Array.from(plan, (k) => runes[k])
    t.quest = 'Finish in ' + target + ' casts'
  }
  if (mode === 'duet') t.quest = 'Join three groups'
  if (mode === 'guardian') {
    t.quest = 'Deal five hits'
    if (number > 15) {
      t.weak = number === 25 ? 'start' : number === 40 ? 'end' : 'alternate'
      t.rule += ' For two more hits, start or end with the symbol beside the health bar. Follow the cue.'
      t.target += 4
    }
  }
  if (mode === 'aim') t.quest = 'Hit two targets'
  if (mode === 'route') t.quest = 'Advance three steps'
  if (mode === 'vault') t.quest = 'Turn two seals'
  if (mode === 'gather') t.quest = 'Collect six at once'
  return t
}
const orbit = [12, 4, 15, 8, 21, 13, 1, 19, 6, 24, 10, 3, 18, 5, 22, 9, 16, 0, 14, 7, 23, 11, 2, 17, 20]
export function startTrial(t, s, boxes) {
  if (!t.plan) return {}
  const order = orbit.map((_, j) => orbit[(j + s) % 25])
  const marks =
    t.mode === 'aim'
      ? t.plan
      : t.mode === 'guardian'
        ? [order.find((i) => !boxes?.[i])]
        : t.mode === 'vault'
          ? order.slice(0, t.target * 2)
          : []
  return {
    trial: true,
    marks,
    pairs: t.mode === 'vault' ? marks : undefined,
    locks: 0,
    baskets: t.mode === 'gather' ? t.plan : undefined,
    offset: s % 25,
  }
}
export function prepare(t, s, board, rng) {
  if (!t.plan || s.step >= t.target) return
  if (t.mode === 'sigil') motif(board, t.sequence[s.step], rng)
  if (t.mode === 'duet') {
    // Keep at least one pair next to a different pair.
    const start = Math.floor(rng() * 16)
    for (let j = 0; j < 16; j++) {
      const index = (start + j) % 16,
        i = index + Math.floor(index / 4)
      const [a, b, c, d] = [i, i + 1, i + 5, i + 6].map((k) => board[k])
      if (
        (a === b && c === d && a !== c) ||
        (a === c && b === d && a !== b) ||
        (a === d && b === c && a !== b)
      )
        return
    }
    const k = start + Math.floor(start / 4)
    board[k + 1] = board[k]
    if (board[k + 5] === board[k]) board[k + 5] = (board[k] + 1) % 4
    board[k + 6] = board[k + 5]
  }
  if (t.mode === 'gather') {
    // When a basket is nearly full it must still be possible to make a useful move.
    const needed = s.baskets.findIndex((n) => n > 0)
    const offset = Math.floor(rng() * 5) * 5 + Math.floor(rng() * 3)
    if (
      !board.some(
        (v, i) => v === needed && range(25).filter((j) => board[j] === needed && near(i, j)).length >= 3,
      )
    )
      board[offset] = board[offset + 1] = board[offset + 2] = needed
  }
}
const near = (a, b) =>
  Math.abs((a % 5) - (b % 5)) <= 1 && Math.abs(Math.floor(a / 5) - Math.floor(b / 5)) <= 1
// Select a weak spot that has a connected group on this board.
export function weakSpot(t, s) {
  if (!t.weak) return
  const end = t.weak === 'end' || (t.weak === 'alternate' && s.turn % 2 === 1)
  for (let j = 0; j < 4; j++) {
    const id = (s.offset + s.turn + j) % 4
    const tiles = range(25).filter((i) => !s.boxes?.[i] && s.board[i] === id)
    if (tiles.some((i) => tiles.filter((k) => neighbors(k, i)).length >= 2)) return { id, end }
  }
}
export function resolveTrial(t, s, links, cleared, groups, shape, ray) {
  const { marks } = s
  let { locks, baskets } = s
  const long = links.length >= 6
  const end = links.at(-1)
  let gain = 0
  let moves = marks.slice()
  switch (t.mode) {
    case 'sigil':
      gain = Number(shape === t.sequence[s.step])
      break
    case 'duet':
      gain = groups.length - 1
      break
    case 'guardian': {
      const spot = weakSpot(t, s)
      gain =
        (cleared.includes(marks[0]) ? 3 : cleared.some((i) => near(i, marks[0])) ? 1 : 0) +
        (shape || long ? 2 : 0)
      if (spot && s.board[spot.end ? end : links[0]] === spot.id) gain += 2
      let next = orbit.indexOf(marks[0])
      do {
        next = (next + 1) % orbit.length
      } while (s.boxes?.[orbit[next]])
      moves = [orbit[next]]
      break
    }
    case 'route':
      gain = (cleared.includes(t.plan[s.step]) ? 2 : 0) + Number(links.length >= 5)
      break
    case 'aim': {
      moves = moves.map((i) => (ray.includes(i) || i === end ? -1 : i))
      const extra = moves.findIndex((i) => i >= 0)
      if (links.length >= 5 && extra >= 0) moves[extra] = -1
      gain = moves.filter((i) => i < 0).length
      break
    }
    case 'gather':
      baskets = baskets.slice()
      for (const i of links) {
        const id = s.board[i]
        if (baskets[id]) {
          baskets[id]--
          gain++
        }
      }
      break
    case 'vault': {
      const active = marks.map((i) => {
        const k = s.pairs.indexOf(i)
        return k % 2 === Number(!!(locks & (1 << Math.floor(k / 2))))
      })
      const hits = marks.map((i, k) => i >= 0 && active[k] && cleared.includes(i))
      if (long) {
        const extra = marks.findIndex((i, k) => i >= 0 && active[k] && !hits[k])
        if (extra >= 0) hits[extra] = true
      }
      for (const [k, hit] of hits.entries())
        if (hit) {
          const pair = s.pairs.indexOf(marks[k])
          if (pair % 2) gain++
          else locks |= 1 << (pair / 2)
          moves[k] = -1
        }
      break
    }
  }
  const step = Math.min(t.target, s.step + gain)
  return { step, marks: moves.filter((i) => i >= 0), moves, thorns: [], locks, baskets }
}
export function trialStar(t, gain, groups, objective, s) {
  const { mode } = t
  if (mode === 'sigil') return objective.step === t.target && s.turn + 1 <= t.target
  if (mode === 'duet') return groups.length >= 3
  if (mode === 'vault') return s.marks.filter((i, k) => i >= 0 && objective.moves[k] < 0).length >= 2
  return gain >= { route: 3, guardian: 5, aim: 2, gather: 6 }[mode]
}
