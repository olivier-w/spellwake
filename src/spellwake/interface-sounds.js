// A short, dry attack keeps each cue clear on a phone. The recording adds the
// texture of a page, a catch or a wooden piece after the first contact.
const taps = {
  book: 294,
  close: 215,
  resume: 417,
  pause: 282,
  shelf: 249,
  map: 252,
  fold: 225,
  regions: 335,
  store: 278,
  seal: 323,
  pages: 354,
  compass: 472,
  manor: 226,
  room: 248,
  leave: 192,
  decorate: 268,
  piece: 333,
  swatch: 387,
}

export function interfaceSound(kind, { tone, mallet, air }, variant) {
  const pitch = variant ? 0.968 : 1
  const pan = variant ? 0.044 : -0.044
  function tap(at, hz, level = 0.105) {
    tone(at, hz * pitch, level, 0.025, { rise: 0.001, bend: 115, pan })
    tone(at, hz * 2.71, level * 0.33, 0.011, { rise: 0.0008, bend: 53 })
  }
  function lift(hz, life, level = 0.09) {
    tone(0, hz * pitch, level, life, { bend: -hz * 0.48, rise: 0.006, pan })
  }
  if (Object.hasOwn(taps, kind)) {
    tap(0, taps[kind])
  } else if (kind === 'waypoint' || kind === 'inspect' || kind === 'sound') {
    const hz = kind === 'waypoint' ? 316 : kind === 'inspect' ? 417 : 482
    mallet(0, hz * pitch, 0.11, pan, 0.039)
  } else if (kind === 'ink') {
    lift(573, 0.038, 0.106)
  } else if (kind === 'grounds') {
    lift(386, 0.059)
  } else if (kind === 'hint' || kind === 'spells' || kind === 'relics' || kind === 'enchant') {
    const hz = { hint: 554, spells: 338, relics: 405, enchant: 464 }[kind]
    mallet(0, hz * pitch, 0.094, pan, kind === 'enchant' ? 0.105 : 0.068)
  } else if (kind === 'undo' || kind === 'rewind') {
    // Reverse motion ends in a wooden stop.
    const reset = kind === 'rewind'
    tone(0, reset ? 173 : 258, 0.09, 0.045, { bend: 279, rise: 0.003, pan })
    tap(reset ? 0.125 : 0.086, reset ? 202 : 253, 0.078)
  } else if (kind === 'vista' || kind === 'travel' || kind === 'depart') {
    lift(kind === 'vista' ? 370 : kind === 'travel' ? 292 : 336, 0.086)
  } else if (kind === 'unlock') {
    tap(0, 325)
    tap(0.23, 184, 0.136)
    mallet(0.274, 418 * pitch, 0.092, -pan, 0.098)
  } else if (kind === 'place' || kind === 'welcome') {
    // The object lands about 300 ms into the placement animation.
    lift(295, 0.044, 0.068)
    air(0, 0.079, 0.024, true)
    tap(0.299, 185, 0.147)
    mallet(0.319, (kind === 'welcome' ? 432 : 316) * pitch, 0.096, pan, 0.065)
  } else return false
  return true
}
