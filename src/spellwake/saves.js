import { begin, towers, upgrade, status } from './game.js'
import { manorFor, plots, rooms, treasures, gardenStyles } from './manor.js'
import { names } from './relics.js'
import { chapters } from './campaign.js'
import { preference } from './haptics.js'

const key = 'spellwake-1'
const index = (n, size) => Number.isInteger(n) && n >= 0 && n < size
const count = (n) => Number.isSafeInteger(n) && n >= 0
const list = (a, size, length) =>
  Array.isArray(a) &&
  (length === undefined || a.length === length) &&
  a.every((n) => index(n, size))

function restoreBoard(raw, tower) {
  if (
    !index(tower, towers.length) ||
    raw?.tower !== tower ||
    !list(raw.board, 4, 25) ||
    !list(raw.bonuses, 7, 25) ||
    !count(raw.seed) ||
    !count(raw.moves) ||
    !count(raw.energy) ||
    (raw.boxes != null && !list(raw.boxes, 4, 25))
  )
    return
  if (!raw.marks && tower >= 5) return
  const s = upgrade({ turn: 0, longest: 0, triggered: 0, star: false, ...raw })
  const t = towers[tower]
  if (
    !list(s.marks, 25) ||
    !list(s.thorns, 25) ||
    !count(s.step) ||
    ![s.turn, s.longest, s.triggered].every(count)
  )
    return
  if (['spell', 'crown'].includes(t.mode) && !list(s.spell, 4, t.target)) return
  if (t.mode === 'vault' && !list(s.pairs, 25, 2 * t.target)) return
  if (t.mode === 'gather' && !list(s.baskets, t.target + 1, 4)) return
  if (t.mode === 'guardian' && (!count(s.offset) || s.marks.length !== 1)) return
  if (t.seconds && (!Number.isFinite(s.remaining) || s.remaining < 0))
    s.remaining = t.seconds * 1000
  if (!t.seconds) delete s.remaining
  s.started = false
  if (s.loot) {
    // Only use names from the game's own catalog in the victory dialog.
    if (status(s) !== 'win') delete s.loot
    else {
      const loot = s.loot
      s.loot = {
        key: !!loot.key,
        item: index(loot.item, treasures.length) ? loot.item : null,
        destination: index(loot.destination, rooms.length) ? loot.destination : null,
        ground: plots.some((p) => p.items.includes(loot.ground)) ? loot.ground : undefined,
        ink: index(loot.ink, chapters.length) ? loot.ink : undefined,
      }
    }
  }
  return s
}

export function restore(raw) {
  let repaired = false
  function recover(value) {
    repaired = true
    return value
  }
  const medals = Array.isArray(raw?.medals)
    ? raw.medals.slice(0, towers.length).map((v) => (v === 1 || v === 2 ? v : null))
    : []
  const night = count(raw?.night) && raw.night ? raw.night : 1
  const slots = {}
  function history(data, tower) {
    const past = []
    if (Array.isArray(data)) {
      for (const entry of data) {
        const board = restoreBoard(entry, tower)
        // Never jump across a damaged undo point.
        if (!board || status(board)) {
          recover()
          past.length = 0
        } else past.push(board)
      }
    }
    return past
  }
  for (const [id, slot] of Object.entries(raw?.slots ?? {})) {
    const tower = Number(id)
    const board = restoreBoard(slot?.state, tower)
    if (String(tower) !== id || !board || status(board)) recover()
    else slots[tower] = { state: board, past: history(slot.past, tower) }
  }
  let state = restoreBoard(raw?.state, raw?.state?.tower)
  let past = state ? history(raw.past, state.tower) : []
  if (!state) {
    if (raw != null) recover()
    const fallback = Object.values(slots)[0]
    state = fallback?.state ?? begin()
    past = fallback?.past ?? []
  }
  delete slots[state.tower]
  const old = raw?.manor
  const manor =
    old && typeof old === 'object' && !Array.isArray(old)
      ? { ...manorFor(), ...old }
      : manorFor(raw ? { medals, night } : null, status(state) === 'win' ? state : null)
  function ids(values, size, min = 0) {
    if (values == null) return []
    if (!Array.isArray(values)) return recover([])
    const valid = [...new Set(values.filter((v) => index(v, size) && v >= min))]
    return valid.length === values.length ? valid : recover(valid)
  }
  manor.items = ids(manor.items, treasures.length)
  manor.grounds = ids(manor.grounds, towers.length, 5)
  manor.cats = ids(manor.cats, rooms.length)
  manor.relics = ids(manor.relics, names.length)
  manor.inks = ids(manor.inks, chapters.length)
  if (!manor.inks.includes(manor.ink)) manor.ink = -1
  if (!manor.cats.includes(manor.pet)) manor.pet = null
  if (!count(manor.keys)) manor.keys = recover(0)
  const placed = new Set()
  manor.rooms = rooms.map((_, i) => {
    const room = manor.rooms?.[i]
    if (room == null) return null
    if (!Array.isArray(room)) return recover(null)
    return Array.from({ length: 4 }, (_, slot) => {
      const item = room[slot]
      if (item == null) return null
      if (!manor.items.includes(item) || item % 4 !== slot || placed.has(item)) return recover(null)
      placed.add(item)
      return item
    })
  })
  if (
    !index(manor.wish, treasures.length) ||
    manor.items.includes(manor.wish) ||
    !index(manor.destination, rooms.length) ||
    !manor.rooms[manor.destination]
  ) {
    manor.wish = manor.destination = null
  }
  if (!index(manor.style, gardenStyles.length)) manor.style = 0
  manor.colors = Object.fromEntries(
    plots.flatMap((_, i) =>
      index(manor.colors?.[i], gardenStyles.length) ? [[i, manor.colors[i]]] : [],
    ),
  )
  manor.finishes = Object.fromEntries(
    rooms.flatMap((_, i) => (list(manor.finishes?.[i], 4, 2) ? [[i, manor.finishes[i]]] : [])),
  )
  if (!(Number.isFinite(manor.draw) && manor.draw >= 0 && manor.draw < 1))
    manor.draw = Math.random()
  return {
    repaired,
    game: {
      state,
      past,
      medals,
      night,
      manor,
      sound: raw?.sound !== false,
      strength: preference(raw),
      slots,
    },
  }
}

export function storageSession(storage = () => window.localStorage) {
  let previous,
    backup,
    loaded = false,
    game
  try {
    previous = storage().getItem(key)
    const result = restore(JSON.parse(previous))
    game = result.game
    backup = result.repaired
    loaded = true
  } catch {
    // Preserve unreadable data before any write. A blocked read disables saving.
    loaded = typeof previous === 'string'
    backup = loaded
    game = restore(null).game
  }
  function save(data) {
    if (!loaded) return 'Storage unavailable. Progress is not saved.'
    try {
      const store = storage()
      if (store.getItem(key) !== previous) return 'Save changed in another tab. Reload to use it.'
      if (backup) {
        store.setItem(key + '-recovery-' + Date.now(), previous)
        backup = false
      }
      const value = JSON.stringify(data)
      if (value !== previous) store.setItem(key, value)
      previous = value
      return ''
    } catch {
      return 'Cannot save progress. Check device storage.'
    }
  }
  return { game, save }
}
