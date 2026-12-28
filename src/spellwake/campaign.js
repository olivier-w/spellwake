import { range } from '../rules.js'
export const chapters = [
  'The five towers',
  'Firefly vale',
  'The ice road',
  'Mirror coast',
  'Sky islands',
  'The last eclipse',
]
const halo = [0, 1, 2, 3, 4, 9, 14, 19, 24, 23, 22, 21, 20, 15, 10, 5]
const inner = [6, 7, 8, 13, 18, 17, 16, 11]
const cross = [0, 4, 6, 8, 12, 16, 18, 20, 24]
const ring = [1, 3, 5, 9, 15, 19, 21, 23]
const diamond = [2, 6, 8, 10, 12, 14, 16, 18, 22]
const rules = {
  wisp: 'Clear glowing fireflies. They move one space around the board after each cast. Link five to catch an extra one.',
  ice: 'Clear a crystal twice to break the ice. A chain of five cracks an extra crystal.',
  tiles: 'Clear each marked square. Chains of five also fill one missed square.',
  beam: 'End a chain in a lantern’s row to light one lantern. Link five to light another lantern.',
  chain:
    'Follow the numbers in order. Each number sets the minimum chain length. A miss lowers the current target by one.',
  tide: 'Clear below the pearls to sink them. Link five to lower them all an extra row. Sink every wave.',
  storm:
    'Trigger charms to strike clouds in their columns. Clouds drift after each cast. Link five for a free strike.',
  spell:
    'Trace the symbols in order. Each matching group counts. A chain of six can replace one missing symbol.',
  vine: 'Cut each vine twice. Clear its tile or a tile beside it. Diagonals do not cut.',
  crown: 'Complete three trials. Cast the numbered chains, catch the fireflies, then match the symbols.',
}
const twists = {
  mirror: 'Each linked tile also clears its reflection across the center column.',
  flip: 'Each linked tile also clears its reflection across the center row.',
  sweep: 'Link five to sweep the last row you touch.',
  column: 'Link five to clear the last column you touch.',
  shift: 'The wind reverses after every cast.',
  alternate: 'Aim at rows and columns on alternate turns.',
  cycle: 'The mirror alternates between left to right and top to bottom.',
}
function level(name, mode, goal, layout, moves, story, opts = {}) {
  const marks = typeof layout === 'number' ? [] : layout
  const target = typeof layout === 'number' ? layout : marks.length
  const rule =
    opts.twist === 'alternate'
      ? 'End a chain in a lantern’s row or column to light one lantern. Link five to light a second one.'
      : opts.twist === 'vertical'
        ? rules.beam.replace('row', 'column')
        : rules[mode]
  return {
    name,
    mode,
    goal,
    marks,
    target: target + (opts.encore?.length || 0),
    moves,
    story,
    rule: [rule, opts.encore ? 'Clear both waves.' : '', twists[opts.twist]].filter(Boolean).join(' '),
    ...opts,
  }
}
export const extension = [
  level(
    'Glow',
    'wisp',
    'Catch fireflies',
    [0, 3, 6, 8, 10, 13, 16, 18, 22, 24],
    15,
    'Fireflies lead you beyond the towers.',
  ),
  level(
    'Mosaic',
    'tiles',
    'Paint the path',
    [...cross, ...ring],
    15,
    'Restore the path to the garden gate.',
  ),
  level(
    'Wick',
    'beam',
    'Light the rows',
    [0, 3, 6, 9, 12, 15, 17, 21, 24],
    14,
    'A lantern hangs at each bend.',
  ),
  level('Chime', 'chain', 'Ring the bells', 6, 14, 'Wake the sleeping bell tree.', {
    beats: [3, 4, 3, 5, 4, 5],
  }),
  level(
    'Swarm',
    'wisp',
    'Catch fireflies',
    [...ring, 2, 7, 17, 22],
    15,
    'Bring the last lights home before dawn.',
    { seconds: 100, encore: inner },
  ),
  level('Rime', 'ice', 'Break the ice', diamond, 15, 'The garden stream has frozen.'),
  level('Flume', 'tide', 'Sink the pearls', 9, 14, 'Send three waves through the sluice.', {
    waves: [
      [0, 2, 4],
      [1, 2, 3],
      [0, 1, 4],
    ],
  }),
  level('Beacon', 'beam', 'Light columns', [...ring, 6, 18], 13, 'The signal lamps point north.', {
    twist: 'vertical',
  }),
  level(
    'Snowcap',
    'ice',
    'Free the pass',
    [...ring, ...diamond],
    14,
    'A gust can carve a path through the ice.',
    { twist: 'sweep' },
  ),
  level('Aurora', 'spell', 'Weave the lights', 7, 14, 'Trace the colors of the northern sky.', {
    seconds: 95,
  }),
  level('Prism', 'tiles', 'Paint both sides', range(25), 12, 'A second path appears in the reflection.', {
    twist: 'mirror',
    encore: diamond,
  }),
  level(
    'Dewfall',
    'vine',
    'Cut the vines',
    [...halo, ...inner],
    12,
    'The hedge has grown over the quay.',
    { twist: 'column', encore: diamond },
  ),
  level('Ripple', 'chain', 'Cast in rhythm', 7, 12, 'Echo the tide against the rocks.', {
    beats: [4, 5, 4, 6, 4, 5, 6],
  }),
  level(
    'Drift',
    'wisp',
    'Catch fireflies',
    [...halo, 7, 13, 17, 11],
    12,
    'The lights reverse course in the sea mist.',
    { twist: 'shift', encore: halo },
  ),
  level('Undertow', 'tide', 'Sink the pearls', 12, 14, 'Reach the far shore before the tide turns.', {
    seconds: 90,
    twist: 'mirror',
    waves: [
      [0, 1, 3, 4],
      [0, 1, 2, 4],
      [0, 2, 3, 4],
    ],
  }),
  level(
    'Nimbus',
    'storm',
    'Strike the clouds',
    [...ring, 6, 8, 16, 18, 12],
    13,
    'A crosswind catches the storm.',
    { twist: 'shift', encore: ring },
  ),
  level(
    'Zenith',
    'beam',
    'Light the rows',
    [...inner, 0, 4, 10, 14, 20, 24],
    13,
    'The lighthouse turns with every cast.',
    { twist: 'alternate' },
  ),
  level('Glacier', 'ice', 'Break the ice', range(25), 13, 'The peaks reflect in the ice beneath you.', {
    twist: 'flip',
  }),
  level('Aether', 'spell', 'Trace the sky', 9, 13, 'Join the islands with a spell bridge.', {
    twist: 'sweep',
  }),
  level('Zephyr', 'chain', 'Call the wind', 8, 12, 'Beat the wind to the last crossing.', {
    beats: [4, 5, 6, 3, 5, 6, 5, 6],
    seconds: 85,
  }),
  level(
    'Halo',
    'wisp',
    'Catch fireflies',
    [...halo, ...inner],
    11,
    'The fireflies form two moving rings.',
    { twist: 'column', encore: [...inner, ...halo] },
  ),
  level(
    'Tempest',
    'storm',
    'Strike the clouds',
    [...halo, ...inner],
    12,
    'Strike through the eye of the storm.',
    { twist: 'mirror', encore: halo },
  ),
  level('Veil', 'ice', 'Break the ice', range(25), 11, 'The mirror turns with each cast.', {
    twist: 'cycle',
  }),
  level(
    'Solstice',
    'beam',
    'Light the rows',
    [...halo, 7, 17],
    14,
    'The final gate has eighteen lanterns.',
    { twist: 'alternate' },
  ),
  level('Eclipse', 'crown', 'Ring the bells', 16, 18, 'Bring the sun back to Starfall Manor.', {
    beats: [4, 5, 6],
    seconds: 120,
  }),
]
export function modeOf(t, s) {
  if (t.mode !== 'crown') return t.mode
  return s.step < 3 ? 'chain' : s.step < 11 ? 'wisp' : 'spell'
}
export function vertical(t, s) {
  return t.twist === 'vertical' || (t.twist === 'alternate' && s.turn % 2 === 1)
}
export function drift(t, s, i, mode) {
  const direction = t.twist === 'shift' && s.turn % 2 ? -1 : 1
  if (mode === 'storm') return i - (i % 5) + (((i % 5) + direction + 5) % 5)
  const path = inner.includes(i) ? inner : halo
  return path[(path.indexOf(i) + path.length + direction) % path.length]
}
export function expand(t, s, links) {
  const clear = new Set(links)
  const end = links.at(-1)
  const flip = t.twist === 'flip' || (t.twist === 'cycle' && s.turn % 2 === 1)
  if (flip || ['cycle', 'mirror'].includes(t.twist)) {
    for (const i of links) clear.add(flip ? 20 - i + (i % 5) * 2 : i + 4 - (i % 5) * 2)
  }
  if (links.length >= 5) {
    for (let i = 0; i < 5; i++) {
      if (t.twist === 'sweep') clear.add(end - (end % 5) + i)
      if (t.twist === 'column') clear.add((end % 5) + i * 5)
    }
  }
  return [...clear]
}
export function resolveNew(t, s, links, cleared) {
  const mode = modeOf(t, s)
  const end = links.at(-1)
  const bonus = links.length >= 5
  const col = vertical(t, s)
  let { step, marks, thorns } = s
  let moves = []
  if (mode === 'chain') {
    if (links.length >= chainTarget(t, s)) step++
    if (t.mode === 'crown' && step === 3) marks = ring.slice()
  } else {
    const touched = (i) =>
      mode === 'beam'
        ? col
          ? i % 5 === end % 5
          : Math.floor(i / 5) === Math.floor(end / 5)
        : cleared.includes(i)
    const hits = marks.filter(touched)
    if (mode === 'beam' && hits.length > 1) hits.splice(1)
    const extra = marks.find((i) => !hits.includes(i))
    if (extra !== undefined && bonus) hits.push(extra)
    moves = marks.map((i) => {
      if (hits.includes(i)) return thorns.includes(i) ? i : -1
      return mode === 'wisp' ? drift(t, s, i, mode) : i
    })
    thorns = thorns.filter((i) => !hits.includes(i))
    marks = moves.filter((i) => i >= 0)
    step += s.marks.length - marks.length
  }
  return { step, marks, moves, thorns }
}
export function chainTarget(t, s) {
  return Math.max(3, t.beats[s.step] - (s.misses || 0))
}
