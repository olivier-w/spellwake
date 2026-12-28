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
function reward(home, tower, rng) {
  const unowned = treasures.map((_, i) => i).filter((i) => !home.items.includes(i))
  const local = unowned.filter((id) => towerOf(id) === tower)
  const pool = local.length ? local : unowned
  const item = pool.includes(home.wish) ? home.wish : (pool[Math.floor(rng() * pool.length)] ?? null)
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
    if (state.tower >= 5 && !home.grounds.includes(state.tower)) {
      state.loot.ground = additions[home.grounds.length]
      home.grounds.push(state.tower)
    }
  }
  return state.loot
}
