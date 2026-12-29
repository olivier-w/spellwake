import { towers, charms, progress } from './game.js'
import { modeOf } from './campaign.js'
import { catLayout, fishLeft } from './catwalk.js'
import { names, sets } from './relics.js'
import { weakSpot } from './adventures.js'
import { closed } from './weaving.js'

export function cursorStep(i, key) {
  const x = i % 5,
    row = i - x
  switch (key) {
    case 'ArrowLeft':
      return x ? i - 1 : i
    case 'ArrowRight':
      return x < 4 ? i + 1 : i
    case 'ArrowUp':
      return i >= 5 ? i - 5 : i
    case 'ArrowDown':
      return i < 20 ? i + 5 : i
    case 'Home':
      return row
    case 'End':
      return row + 4
  }
}

const symbol = (s, color) => names[sets[Math.floor(s.tower / 5)][color]]
const terrain = { C: 'Cat', F: 'Fish', K: 'Key', G: 'Gate', '#': 'Rock', H: 'Home', '.': 'Path' }
const markers = {
  tide: 'Pearl',
  storm: 'Cloud',
  wisp: 'Firefly',
  tiles: 'Marked square',
  beam: 'Lantern',
  guardian: 'Guardian target',
  aim: 'Target',
}
export const position = (i) => 'Row ' + (Math.floor(i / 5) + 1) + ', column ' + ((i % 5) + 1)
export function tileText(s, i, path = []) {
  const t = towers[s.tower]
  const mode = modeOf(t, s)
  const parts = [position(i)]
  if (mode === 'cat') {
    const layout = catLayout(t, s)
    parts.push(terrain[layout[i]])
    if (layout[i] === 'G') parts.push(path.includes(layout.indexOf('K')) ? 'Open' : 'Locked')
    if (path.length) parts.push(fishLeft(layout, path) + ' fish left')
  } else if (s.boxes?.[i]) {
    parts.push(['', 'Crate', 'Chained crate', 'Ice block'][s.boxes[i]])
  } else {
    parts.push(symbol(s, s.board[i]))
    if (s.bonuses[i]) parts.push(charms[s.bonuses[i]] + ' charm')
  }
  if (mode === 'route' && t.plan[s.step] === i) parts.push('Flag')
  if (s.marks.includes(i)) {
    if (mode === 'vault') {
      const k = s.pairs.indexOf(i)
      parts.push((k % 2 ? 'Lock ' : 'Key ') + (1 + Math.floor(k / 2)))
      if (k % 2 && !(s.locks & (1 << Math.floor(k / 2)))) parts.push('Needs key')
    } else if (mode === 'ice') parts.push(s.thorns.includes(i) ? 'Ice' : 'Cracked ice')
    else if (mode === 'vine') parts.push(s.thorns.includes(i) ? 'Thorny vine' : 'Vine')
    else if (markers[mode]) parts.push(markers[mode])
  }
  if (path.includes(i)) parts.push('Selected')
  return parts.join(', ')
}

export function objectiveText(s, goal) {
  const t = towers[s.tower]
  const mode = modeOf(t, s)
  const parts = [goal, progress(s) + ' of ' + t.target]
  if (mode === 'spell' && s.step < t.target) parts.push('Next ' + symbol(s, s.spell[s.step]))
  if (mode === 'gather')
    s.baskets.forEach((n, i) => {
      if (n) parts.push(symbol(s, i) + ' ' + n)
    })
  if (mode === 'guardian') {
    const spot = weakSpot(t, s)
    parts[1] = t.target - s.step + ' health left'
    parts.push(t.boss.attack + ' in ' + (s.countdown ?? 2), t.boss.counter)
    if (spot) parts.push((spot.end ? 'End with ' : 'Start with ') + symbol(s, spot.id))
    if (s.armor) parts.push('Armor ' + s.armor)
  }
  if (s.charged) parts.push('Charged')
  return parts.join('. ')
}

export function pathText(path, hit) {
  if (!hit) return path.length + ' selected'
  const parts = [hit.count + ' linked']
  if (closed(path)) parts.push('Loop closed')
  else if (hit.count < path.length) parts.push('Last group incomplete')
  if (hit.gain > 0) parts.push('Gain ' + hit.gain)
  if (hit.objective.battle?.blocked) parts.push('Attack blocked')
  if (hit.objective.battle?.heal) parts.push('Guardian heals ' + hit.objective.battle.heal)
  if (hit.star) parts.push('Gold star')
  return parts.join('. ')
}
