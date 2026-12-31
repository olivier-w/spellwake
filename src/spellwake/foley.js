import cuts from './foley.json'

// The build embeds the mono PCM16 reel. Read it synchronously so the first touch
// has exactly the same latency and timbre offline and online.
export function readReel(bytes) {
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const samples = new Float32Array((bytes.length - 44) / 2)
  for (let i = 0; i < samples.length; i++) samples[i] = data.getInt16(44 + i * 2, true) / 32768
  return samples
}

// Each layer has a source, gain, playback speed, delay and optional trim in ms.
// Navigation, inventory and construction have separate physical materials.
export const cues = {
  book: [
    ['turn', 0.34, 1.23, 0, 0, 238],
    ['wood', 0.084, 0.81, 0, 47, 115],
  ],
  close: [
    ['paper', 0.19, 1.63, 0, 42, 139],
    ['wood', 0.133, 0.74, 61, 48, 149],
  ],
  resume: [['tick', 0.135, 0.68, 0, 5, 107]],
  pause: [['latch', 0.152, 1.15, 0, 39, 107]],
  sound: [['glass', 0.079, 0.69, 0, 19, 111]],
  hint: [['clink', 0.098, 0.56, 25, 9, 167]],
  undo: [
    ['swirl', 0.073, 1.56, 0, 476, 155],
    ['snap', 0.087, 0.68, 66, 13, 82],
  ],
  ink: [['drops', 0.104, 1.34, 0, 138, 110]],
  spells: [
    ['wave', 0.064, 1.45, 0, 0, 188],
    ['glass', 0.053, 0.65, 5, 22, 174],
  ],
  relics: [
    ['key', 0.129, 1.52, 0, 35, 101],
    ['halo', 0.068, 1.32, 38, 21, 241],
  ],
  shelf: [
    ['fall', 0.172, 0.74, 0, 49, 176],
    ['paper', 0.132, 1.45, 0, 93, 164],
  ],
  inspect: [['clink', 0.112, 0.72, 0, 17, 119]],
  map: [
    ['paper', 0.231, 0.79, 0, 12, 245],
    ['gate', 0.072, 1.74, 0, 256, 285],
  ],
  fold: [
    ['paper', 0.218, 1.45, 0, 86, 138],
    ['snap', 0.091, 0.84, 74, 11, 89],
  ],
  regions: [['turn', 0.214, 0.98, 0, 37, 235]],
  travel: [['gate', 0.09, 1.42, 0, 208, 313]],
  rewind: [
    ['swirl', 0.066, 1.19, 0, 382, 228],
    ['wood', 0.118, 1.3, 109, 49, 119],
  ],
  store: [
    ['latch', 0.15, 0.93, 0, 39, 126],
    ['key', 0.091, 1.7, 57, 36, 111],
  ],
  seal: [['drops', 0.117, 1.47, 17, 133, 188]],
  pages: [['turn', 0.258, 1.6, 0, 0, 149]],
  waypoint: [['latch', 0.14, 1.35, 0, 40, 96]],
  compass: [
    ['tick', 0.114, 0.94, 0, 7, 82],
    ['key', 0.104, 1.26, 12, 44, 102],
  ],
  vista: [['gate', 0.072, 1.23, 0, 326, 241]],
  depart: [['swirl', 0.086, 1.24, 0, 364, 322]],
  manor: [
    ['key', 0.154, 1.14, 0, 27, 199],
    ['latch', 0.158, 0.88, 104, 43, 169],
    ['wood', 0.107, 0.71, 109, 47, 192],
  ],
  room: [
    ['wood', 0.147, 1.33, 0, 43, 133],
    ['latch', 0.088, 0.75, 23, 39, 117],
  ],
  leave: [
    ['wood', 0.123, 0.93, 0, 41, 174],
    ['snap', 0.074, 0.64, 40, 13, 74],
  ],
  decorate: [
    ['fall', 0.163, 1.01, 0, 38, 192],
    ['wood', 0.101, 1.45, 0, 51, 113],
  ],
  piece: [['wood', 0.134, 1.65, 0, 42, 103]],
  swatch: [['paper', 0.206, 1.89, 0, 50, 99]],
  grounds: [['drops', 0.117, 0.84, 0, 126, 176]],
  enchant: [
    ['halo', 0.083, 0.91, 0, 16, 357],
    ['drops', 0.084, 1.21, 27, 147, 186],
  ],
  unlock: [
    ['key', 0.171, 1.16, 0, 22, 217],
    ['latch', 0.197, 0.93, 188, 31, 145],
    ['halo', 0.088, 0.94, 248, 27, 373],
  ],
  place: [
    ['wood', 0.157, 0.96, 261, 46, 197],
    ['fall', 0.104, 1.4, 322, 51, 156],
  ],
  welcome: [
    ['wood', 0.149, 1.12, 278, 42, 154],
    ['halo', 0.089, 1.1, 305, 22, 394],
  ],
  step: [['wood', 0.065, 1.55, 0, 68, 72]],
  fish: [['drops', 0.07, 1.6, 0, 168, 107]],
  key: [['key', 0.119, 1.4, 0, 43, 118]],
  star: [['glass', 0.068, 0.88, 6, 18, 140]],
  charge: [['halo', 0.087, 1.14, 5, 33, 400]],
  cross: [['wave', 0.14, 1.42, 20, 8, 235]],
  starfall: [
    ['bloom', 0.126, 1.12, 36],
    ['shine', 0.093, 1.36, 61],
  ],
  gale: [['gate', 0.116, 1.91, 0, 241, 234]],
  torrent: [
    ['wave', 0.19, 1.38, 0, 60],
    ['drops', 0.088, 1.23, 85],
  ],
  comet: [
    ['swirl', 0.115, 1.67, 0, 100],
    ['snap', 0.12, 1.23, 76],
  ],
  prism: [
    ['halo', 0.14, 1.35],
    ['glass', 0.091, 0.73, 109],
  ],
  crack: [
    ['wood', 0.18, 0.81, 0, 68, 146],
    ['latch', 0.16, 1.29, 68],
  ],
  snip: [
    ['paper', 0.115, 1.45, 0, 63],
    ['snap', 0.128, 0.83, 55],
  ],
  pearl: [
    ['drops', 0.138, 1.23, 0, 165, 213],
    ['clink', 0.067, 0.89, 56, 19],
  ],
  shatter: [
    ['glass', 0.128, 1.3, 0, 17],
    ['clink', 0.109, 1.4, 73],
  ],
  nova: [['wave', 0.166, 1.24]],
  time: [
    ['glass', 0.158, 0.58],
    ['clink', 0.116, 0.61, 135],
  ],
  win: [
    ['bloom', 0.066, 1.1],
    ['halo', 0.069, 1.2, 133],
  ],
  impact: [
    ['wood', 0.189, 0.81, 0, 68, 245],
    ['snap', 0.131, 0.92, 16, 13],
  ],
  parry: [
    ['latch', 0.165, 1.22],
    ['shine', 0.145, 1.36, 54],
  ],
  'attack-frost': [
    ['dust', 0.151, 0.74],
    ['glass', 0.166, 1.26, 145],
    ['clink', 0.124, 1.35, 245],
  ],
  'attack-wind': [
    ['swirl', 0.184, 1.05],
    ['paper', 0.085, 0.79, 112],
  ],
  'attack-stone': [
    ['gate', 0.21, 0.83],
    ['wood', 0.18, 0.62, 168],
  ],
  'attack-tide': [
    ['wave', 0.159, 1.37],
    ['drops', 0.18, 0.75, 140],
  ],
  'attack-fire': [
    ['bloom', 0.156, 1.43],
    ['dust', 0.158, 0.83, 85],
  ],
  'attack-storm': [
    ['snap', 0.187, 0.65],
    ['gate', 0.21, 0.63, 62],
    ['snap', 0.097, 1.32, 159],
  ],
  vanquish: [
    ['swirl', 0.167, 0.84],
    ['latch', 0.197, 0.62, 299],
    ['bloom', 0.22, 1.16, 363],
    ['shine', 0.117, 1.13, 450],
  ],
  reveal: [
    ['latch', 0.165, 0.82, 65],
    ['turn', 0.116, 1.32, 81, 21, 242],
    ['dust', 0.057, 1.19, 279, 0, 335],
    ['glass', 0.063, 0.68, 430],
  ],
  timeout: [
    ['turn', 0.176, 0.86],
    ['glass', 0.112, 0.73, 126],
    ['dust', 0.09, 0.92, 319],
  ],
  turnGlass: [
    ['swirl', 0.11, 1.35],
    ['clink', 0.116, 0.82, 462],
  ],
  spent: [
    ['paper', 0.146, 0.84],
    ['fall', 0.17, 0.73, 218],
    ['clink', 0.082, 1.1, 382],
  ],
}

// Each of the four tile positions in a chapter has its own attack.
const contacts = [
  ['clink', 0.084, 0.73, 0, 23, 82],
  ['glass', 0.088, 0.87, 0, 17, 86],
  ['tick', 0.078, 1.01, 0, 10, 54],
  ['wood', 0.112, 1.73, 0, 66, 63],
]
function layers(kind, n, variant, material) {
  if (kind === 'link') {
    const hit = [contacts[material]]
    if (n === 7 || n === 5) hit.push(['glass', 0.054, 0.68, 14, 18, 117])
    return hit
  }
  if (kind === 'land') return [['fall', 0.133, variant ? 1.32 : 1.15, 0, 71, 117]]
  if (kind === 'cast') {
    const pop = [['wood', 0.132, n >= 5 ? 0.91 : 1.26, 0, 68, 126]]
    if (n >= 5) pop.push(['drops', 0.069, variant ? 1.32 : 1.47, 21, 165, 144])
    if (n >= 7) pop.push(['wave', 0.09, 1.52, 5, 0, 328], ['halo', 0.041, 1.34, 67, 10, 438])
    return pop
  }
  return cues[kind] ?? []
}

export function layerEffects(left, right, rate, bank, kind, n, variant, material) {
  for (const [name, gain, speed, delay = 0, trim = 0, limit = Infinity] of layers(
    kind,
    n,
    variant,
    material,
  )) {
    const [base, length] = cuts[name]
    const start = base + Math.round((trim * rate) / 1000)
    const step = speed * (variant ? 1.041 : 1)
    const offset = Math.floor((delay * rate) / 1000)
    const count = Math.min(
      left.length - offset,
      Math.floor((base + length - 1 - start) / step),
      Math.floor((limit * rate) / 1000),
    )
    const pan = variant ? 0.073 : -0.073
    for (let i = 0; i < count; i++) {
      const x = start + i * step,
        j = Math.floor(x)
      const env = Math.min(1, i / 36, (count - 1 - i) / Math.min(672, count * 0.22))
      const sample = (bank[j] + (bank[j + 1] - bank[j]) * (x - j)) * gain * env
      left[offset + i] += sample * (1 - pan)
      right[offset + i] += sample * (1 + pan)
    }
  }
}
