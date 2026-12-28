export const additions = [
  'Moon garden',
  'Star lanterns',
  'Apple tree',
  'Moon pool',
  'Water lilies',
  'Rose hedge',
  'Marble steps',
  'Koi',
  'Sun bed',
  'Silk parasol',
  'Cypress grove',
  'Sapphire crystals',
  'Fountain',
  'Stone path',
  'Starlight arch',
  'Lavender',
  'Garden bench',
  'Ivy',
  'Floating candles',
  'Wishing well',
  'Sunstone spire',
  'Pixie lights',
  'Cherry tree',
  'Crescent shrine',
  'Crown of stars',
]
export const plots = [
  { name: 'Moon garden', start: 5, items: additions },
  {
    name: 'Stables',
    start: 30,
    items: [
      'Red barn',
      'Paddock fence',
      'Chestnut mare',
      'Hay bales',
      'Water trough',
      'Jump rails',
      'Pinto foal',
      'Apple cart',
      'Saddle rack',
      'Winged stallion',
    ],
  },
  {
    name: 'Farm',
    start: 40,
    items: [
      'Farmhouse',
      'Wheat field',
      'Pumpkin patch',
      'Henhouse',
      'Hens',
      'Scarecrow',
      'Corn rows',
      'Milk cow',
      'Grain silo',
      'Windmill',
    ],
  },
  {
    name: 'Orchard',
    start: 50,
    items: [
      'Pear trees',
      'Beehives',
      'Cherry grove',
      'Berry baskets',
      'Queen bees',
      'Cider press',
      'Peach trees',
      'Picnic table',
      'Honey stall',
      'Crystal tree',
    ],
  },
  {
    name: 'Harbor',
    start: 60,
    items: [
      'Boat shed',
      'Wooden pier',
      'Rowboat',
      'Harbor lights',
      'Sailboat',
      'Reed beds',
      'Fish barrels',
      'Sea gulls',
      'Lighthouse',
      'Royal ship',
    ],
  },
  {
    name: 'Pasture',
    start: 70,
    items: [
      'Stone cottage',
      'Woolly lamb',
      'Dry stone wall',
      'Black sheep',
      'Shepherd dog',
      'Duck pond',
      'Ducks',
      'Shearing cart',
      'Pine grove',
      'Golden ram',
    ],
  },
  {
    name: 'Forge',
    start: 80,
    items: [
      'Smithy',
      'Opal seam',
      'Anvil',
      'Lava spring',
      'Bellows',
      'Timber pile',
      'Quartz cluster',
      'Mine cart',
      'Ruby arch',
      'Magic hammer',
    ],
  },
  {
    name: 'Royal court',
    start: 90,
    items: [
      'Great hall',
      'Rose beds',
      'Twin towers',
      'Royal pool',
      'White swan',
      'Silk banners',
      'Moon obelisk',
      'Guardian lions',
      'Golden throne',
      'Star beacon',
    ],
  },
]
export function plotOf(tower) {
  return plots.findIndex((p) => tower >= p.start && tower < p.start + p.items.length)
}
export const gardenStyles = ['Jade', 'Amethyst', 'Amber']
export function gardenStyle(home, area) {
  // Old saves have one color for the whole estate.
  return home.colors?.[area] ?? home.style ?? 0
}
export function recolor(home, area) {
  if (!land(home, area).items.length) return false
  home.colors ??= {}
  home.colors[area] = (gardenStyle(home, area) + 1) % gardenStyles.length
  return true
}
export function land(home, area) {
  const p = plots[area]
  const wins = home.grounds.filter((i) => plotOf(i) === area)
  const items = wins.map((i, k) => (area === 0 ? k : i - p.start))
  return { wins, items }
}
export function unlockInfo(home, tower) {
  const area = plotOf(tower)
  if (area < 0) return null
  const { wins } = land(home, area)
  const plot = plots[area]
  const owned = wins.includes(tower)
  const id = area ? tower - plot.start : owned ? wins.indexOf(tower) : wins.length
  return { area, id, name: plot.items[id], owned }
}
export const rooms = ['Library', 'Glasshouse', 'Observatory', 'Hearth']
export const cats = ['Inky', 'Clover', 'Cosmo', 'Cinder']
export const slots = ['Chair', 'Art', 'Relic', 'Rug']
// Each tower has one design per slot. Item IDs stay stable across saves.
export const treasures = [
  'Velvet throne',
  'Ember peaks',
  'Phoenix lamp',
  'Ruby weave',
  'Shell chair',
  'Moonlit sea',
  'Pearl globe',
  'Tidal pool',
  'Leaf seat',
  'Emerald vale',
  'Mandrake',
  'Moss garden',
  'Cloud chair',
  'Storm spire',
  'Bolt crystal',
  'Thunder wheel',
  'Sun throne',
  'First light',
  'Sun dial',
  'Golden dawn',
]
export const towerOf = (id) => Math.floor(id / slots.length)
export const roomCost = (home) => home.rooms.filter(Boolean).length + 1
export const owner = (home, id) => home.rooms.findIndex((room) => room?.includes(id))
export const full = (room) => room?.every((id) => id !== null)
export function unlock(home, index) {
  const cost = roomCost(home)
  if (!rooms[index] || home.rooms[index] || home.keys < cost) return false
  home.rooms[index] = slots.map(() => null)
  home.keys -= cost
  return true
}
export function finishes(home, index) {
  return home.finishes?.[index]?.slice() ?? [index, index]
}
export function redecorate(home, index, choices) {
  if (
    !home.rooms[index] ||
    choices.length !== 2 ||
    !choices.every((n) => Number.isInteger(n) && n >= 0 && n < 4)
  )
    return false
  home.finishes ??= {}
  home.finishes[index] = choices.slice()
  return true
}
export function place(home, index, id) {
  const room = home.rooms[index]
  if (!room || !home.items.includes(id)) return false
  const prior = owner(home, id)
  const slot = id % slots.length
  if (prior >= 0) home.rooms[prior][slot] = null
  if (prior === index) return true
  room[slot] = id
  if (full(room) && !home.cats.includes(index)) {
    home.cats.push(index)
    home.pet = index
  }
  return true
}
export function findTreasure(home, id, room) {
  if (!treasures[id] || home.items.includes(id)) return false
  home.wish = id
  home.destination = room
  return true
}
export function nextItem(home, tower, rng = () => home.draw ?? 0) {
  const unowned = treasures.map((_, i) => i).filter((i) => !home.items.includes(i))
  const local = unowned.filter((id) => towerOf(id) === tower)
  const pool = local.length ? local : unowned
  return pool.includes(home.wish) ? home.wish : (pool[Math.floor(rng() * pool.length)] ?? null)
}
function reward(home, tower, rng) {
  const item = nextItem(home, tower, rng)
  if (item !== null) home.items.push(item)
  const destination = item !== null && item === home.wish ? home.destination : null
  if (item === home.wish) {
    home.wish = null
    home.destination = null
  }
  // Stop issuing keys when the player can open every remaining room.
  let cost = 0
  for (let price = roomCost(home); price <= rooms.length; price++) cost += price
  const key = home.keys < cost
  if (key) home.keys++
  return { item, key, destination }
}
export function manorFor(saved, winningBoard = null) {
  if (saved?.manor) {
    saved.manor.grounds ??= []
    return saved.manor
  }
  const home = {
    grounds: [],
    rooms: rooms.map(() => null),
    items: [],
    keys: 0,
    cats: [],
    pet: null,
    wish: null,
  }
  if (saved) {
    // Old saves only record completed nights and medals from this night.
    for (let n = 1; n < saved.night && home.items.length < treasures.length; n++) {
      for (let t = 0; t < 5; t++) reward(home, t, () => 0)
    }
    saved.medals.forEach((medal, t) => {
      if (medal) {
        const loot = reward(home, t, () => 0)
        if (t === winningBoard?.tower) winningBoard.loot = loot
      }
    })
  }
  return home
}
export function collect(home, state, rng = Math.random) {
  if (!state.loot) {
    state.loot = reward(home, state.tower % 5, rng)
    const upgrade = unlockInfo(home, state.tower)
    if (upgrade && !upgrade.owned) {
      state.loot.ground = upgrade.name
      home.grounds.push(state.tower)
    }
  }
  return state.loot
}
