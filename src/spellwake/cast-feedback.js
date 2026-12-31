import { charms } from './powers.js'
import { modeOf } from './campaign.js'

// Share the fall curve with the renderer. The first impact occurs before the bounce.
const stagger = 0.028
const span = 0.888
const floor = 0.74
export function dropProgress(drop, column) {
  return Math.max(0, Math.min(1, (drop - column * stagger) / span))
}
export function descent(t) {
  return t < floor ? (t / floor) ** 2 : 1 + 0.032 * Math.sin(((t - floor) / (1 - floor)) * Math.PI)
}

export function castTiming(hit, mode) {
  const removal =
    hit.count >= 7 || hit.charged || hit.fusion >= 2
      ? 260
      : hit.magic.length || hit.shape || hit.count >= 5 || hit.cracked?.length
        ? 195
        : 134
  const fall = mode === 'tide' ? 330 : 244
  let first = 5
  hit.drops.forEach((rows, i) => {
    if (rows) first = Math.min(first, i % 5)
  })
  const landing = first < 5 ? removal + fall * (floor * span + first * stagger) : null
  return { removal, fall, landing }
}

export function columnPan(i) {
  return ((i % 5) - 2) * 0.11
}

// Shape spells share their sound with the charm that makes the same motion.
function spellEffect(hit) {
  if (hit.fusion === 3) return 'starfall'
  if (hit.fusion === 2) return 'cross'
  if (hit.charged) return 'prism'
  if (hit.shape === 'line') return Math.abs(hit.links[0] - hit.links[1]) === 5 ? 'torrent' : 'gale'
  return { bolt: 'comet', loop: 'prism', bend: 'nova' }[hit.shape]
}

export function charmEffect(types) {
  if (types.length === 3) return 'starfall'
  if (types.length === 2) return 'cross'
  return charms[types[0]].toLowerCase()
}

export function castCues(tower, old, hit) {
  const spell = spellEffect(hit)
  // A fusion has one distinctive sound, even when every charm on the board fires.
  const sounds = hit.fusion >= 2 ? [] : hit.magic.map(({ type }) => charms[type].toLowerCase())
  if (spell) sounds.unshift(spell)
  if (hit.cracked.length)
    sounds.push(hit.cracked.some((i) => old.boxes[i] === 3) ? 'shatter' : 'crack')
  if (tower.boss && hit.objective.battle.dealt) sounds.push('impact')
  const mode = modeOf(tower, old)
  if (mode === 'tide' && hit.objective.moves.some((i, k) => i > old.marks[k])) sounds.push('pearl')
  if (hit.gain || old.thorns.length > hit.state.thorns.length) {
    if (mode === 'vine') sounds.push('snip')
    if (mode === 'ice') sounds.push('shatter')
  }
  return sounds
}
