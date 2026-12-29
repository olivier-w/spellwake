// Attacks run on casts, never on a wall clock. A saved board contains the entire fight.
export const guardians = {
  15: {
    id: 'frost',
    name: 'Frostwing',
    color: '#75efff',
    attack: 'Freeze',
    counter: 'Hit target',
    story: 'An ice dragon guards the mountain pass.',
    rule: 'Hit the target to stop Freeze. Clear beside an ice block to break it.',
  },
  25: {
    id: 'wind',
    name: 'Galeclaw',
    color: '#91ffce',
    attack: 'Gust',
    counter: 'Match start',
    story: 'A great wind owl has stolen the ferry sail.',
    rule: 'Gust shifts the rows in opposite directions. Start with the symbol shown to stop it.',
  },
  40: {
    id: 'stone',
    name: 'Ironhorn',
    color: '#ffc367',
    attack: 'Armor',
    counter: 'Link 5',
    story: 'A stone ram has trapped the winged stallion.',
    rule: 'Armor absorbs three damage. Link five to stop the attack or break the armor.',
  },
  70: {
    id: 'tide',
    name: 'The Kraken',
    color: '#64ffe7',
    attack: 'Undertow',
    counter: 'Use charm',
    story: 'A kraken has wrapped its arms around the helm.',
    rule: 'Undertow steals up to two charms. Trigger a charm to turn the attack back.',
  },
  85: {
    id: 'fire',
    name: 'Ashplume',
    color: '#ff9962',
    attack: 'Heal',
    counter: 'Two groups',
    story: 'A phoenix feeds on the heat of the forge.',
    rule: 'The phoenix can recover three health. Link two color groups in one cast to stop it.',
  },
  98: {
    id: 'storm',
    name: 'Storm Hydra',
    color: '#c999ff',
    attack: 'Thunder',
    counter: 'Cast shape',
    story: 'Three heads guard the storm bell.',
    rule: 'Thunder takes one extra move. Cast a line, bend, bolt or loop to stop it.',
  },
}

export function encounter(t, s, links, cleared, groups, shape, spot, magic) {
  const direct = cleared.includes(s.marks[0])
  const weak = spot && s.board[spot.end ? links.at(-1) : links[0]] === spot.id
  const kind = t.boss.id
  const due = (s.countdown ?? 2) === 1
  const block = {
    frost: direct,
    wind: weak,
    stone: links.length >= 5,
    tide: magic.length > 0,
    fire: groups.length >= 2,
    storm: !!shape,
  }[kind]
  const nextTo = cleared.some(
    (i) =>
      Math.abs((i % 5) - (s.marks[0] % 5)) <= 1 &&
      Math.abs(Math.floor(i / 5) - Math.floor(s.marks[0] / 5)) <= 1,
  )
  const damage =
    (direct ? 3 : nextTo ? 1 : 0) +
    (shape || links.length >= 6 ? 2 : 0) +
    (weak ? 2 : 0) +
    (due && block ? 2 : 0)
  const armor = kind === 'stone' && !block ? (s.armor ?? 0) : 0
  const dealt = Math.max(0, damage - armor)
  const strike = due && !block && s.step + dealt < t.target
  const heal = strike && kind === 'fire' ? Math.min(s.step + dealt, 3) : 0
  const step = Math.min(t.target, s.step + dealt - heal)
  const interval = step * 2 >= t.target ? 2 : 3
  return {
    step,
    direct,
    blocked: due && !!block,
    strike,
    heal,
    dealt,
    cost: Number(strike && kind === 'storm' && s.moves > 2),
    armor: strike && kind === 'stone' ? 3 : Math.max(0, armor - damage),
    countdown: due ? interval : Math.min(interval, (s.countdown ?? 2) - 1),
  }
}

// Apply the attack after gravity, on the new board only. Keep row one free of blockers.
export function retaliate(kind, hit, board, bonuses, turn) {
  const cells = []
  const boxes = hit.boxes ?? Array(25).fill(0)
  if (kind === 'frost') {
    let count = boxes.filter((n) => n === 3).length
    for (let k = 0; k < 20 && cells.length < 2 && count < 4; k++) {
      const i = 5 + ((turn * 3 + k * 7) % 20)
      if (boxes[i] || bonuses[i] || i === hit.objective.marks[0]) continue
      boxes[i] = 3
      count++
      cells.push(i)
    }
    hit.boxes = boxes
  }
  if (kind === 'wind') {
    hit.wind = []
    for (let row = 0; row < 5; row++) {
      const slots = Array.from({ length: 5 }, (_, j) => row * 5 + j).filter((i) => !boxes[i])
      const distance = row % 2 ? 1 : slots.length - 1
      slots.forEach((i, j) => {
        hit.wind[i] = slots[(j + distance) % slots.length]
      })
      for (const list of [board, bonuses]) {
        const entries = slots.map((i) => list[i])
        slots.forEach((i, j) => {
          list[i] = entries[(j + distance) % slots.length]
        })
      }
      cells.push(...slots)
    }
  }
  if (kind === 'tide') {
    for (let i = 24; i >= 0 && cells.length < 2; i--)
      if (bonuses[i]) {
        bonuses[i] = 0
        cells.push(i)
      }
  }
  return cells
}
