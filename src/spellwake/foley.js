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
    ['turn', 0.41, 1.23],
    ['wood', 0.112, 0.81, 0],
    ['dust', 0.043, 1.31, 65],
  ],
  close: [
    ['paper', 0.24, 1.63],
    ['wood', 0.17, 0.74, 84],
  ],
  resume: [
    ['tick', 0.16, 0.68],
    ['dust', 0.038, 0.94],
  ],
  pause: [
    ['latch', 0.22, 1.15],
    ['glass', 0.05, 0.55, 34],
  ],
  sound: [
    ['glass', 0.13, 0.69],
    ['tick', 0.18, 1.1],
  ],
  hint: [
    ['dust', 0.126, 0.91],
    ['clink', 0.091, 0.56, 59],
  ],
  undo: [
    ['swirl', 0.084, 1.56, 0, 288],
    ['snap', 0.135, 0.68, 72],
  ],
  ink: [['drops', 0.155, 1.34]],
  spells: [
    ['wave', 0.117, 1.45],
    ['glass', 0.069, 0.65],
  ],
  relics: [
    ['key', 0.18, 1.52],
    ['halo', 0.071, 1.32],
  ],
  shelf: [
    ['fall', 0.235, 0.74],
    ['paper', 0.14, 1.45],
  ],
  inspect: [
    ['clink', 0.15, 0.72],
    ['glass', 0.065, 0.87, 48],
  ],
  map: [
    ['paper', 0.29, 0.79],
    ['gate', 0.097, 1.74],
  ],
  fold: [
    ['paper', 0.23, 1.45, 0, 86],
    ['snap', 0.141, 0.84, 114],
  ],
  regions: [
    ['swirl', 0.086, 1.82],
    ['turn', 0.2, 0.98, 55],
  ],
  travel: [
    ['gate', 0.128, 1.42],
    ['dust', 0.092, 1.32, 130],
  ],
  rewind: [
    ['swirl', 0.102, 1.19, 0, 182],
    ['wood', 0.183, 1.3, 132],
  ],
  store: [
    ['latch', 0.183, 0.93],
    ['key', 0.103, 1.7, 86],
  ],
  seal: [
    ['dust', 0.102, 1.32],
    ['drops', 0.115, 1.47, 60],
  ],
  pages: [
    ['turn', 0.2, 1.6],
    ['swirl', 0.059, 1.63, 0, 222],
  ],
  waypoint: [
    ['latch', 0.197, 1.35],
    ['drops', 0.083, 1.32, 0, 110],
  ],
  compass: [
    ['tick', 0.117, 0.94],
    ['key', 0.17, 1.26, 22, 0, 282],
  ],
  vista: [['gate', 0.088, 1.23]],
  depart: [
    ['swirl', 0.131, 1.24],
    ['dust', 0.046, 0.92, 160],
  ],
  manor: [
    ['key', 0.278, 1.14],
    ['latch', 0.2, 0.88, 219],
    ['wood', 0.12, 0.71, 269],
  ],
  room: [
    ['wood', 0.202, 1.33],
    ['latch', 0.11, 0.75, 31],
  ],
  leave: [
    ['wood', 0.185, 0.93],
    ['snap', 0.112, 0.64, 69],
  ],
  decorate: [
    ['fall', 0.2, 1.01],
    ['wood', 0.12, 1.45, 15],
  ],
  piece: [
    ['wood', 0.174, 1.65],
    ['tick', 0.107, 0.69],
  ],
  swatch: [['paper', 0.18, 1.89, 0, 50, 221]],
  grounds: [
    ['drops', 0.173, 0.84],
    ['dust', 0.064, 0.71, 77],
  ],
  enchant: [
    ['halo', 0.127, 0.91],
    ['drops', 0.108, 1.21],
  ],
  unlock: [
    ['key', 0.25, 1.16],
    ['latch', 0.27, 0.93, 201],
    ['halo', 0.112, 0.94, 295],
  ],
  place: [
    ['wood', 0.235, 0.96, 239],
    ['fall', 0.14, 1.4, 336],
  ],
  welcome: [
    ['wood', 0.175, 1.12, 251],
    ['halo', 0.147, 1.1, 267],
  ],
  gale: [['gate', 0.116, 1.91, 0, 211]],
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
    ['wood', 0.21, 0.81],
    ['latch', 0.16, 1.29, 68],
  ],
  snip: [
    ['paper', 0.115, 1.45, 0, 63],
    ['snap', 0.128, 0.83, 55],
  ],
  pearl: [
    ['drops', 0.149, 0.87, 112],
    ['clink', 0.067, 0.89, 205],
  ],
  shatter: [
    ['glass', 0.128, 1.3],
    ['clink', 0.109, 1.4, 73],
  ],
  nova: [['wave', 0.166, 1.24]],
  time: [
    ['glass', 0.158, 0.58],
    ['clink', 0.116, 0.61, 135],
  ],
  win: [
    ['bloom', 0.238, 0.92],
    ['halo', 0.098, 1.12, 95],
  ],
  impact: [
    ['wood', 0.21, 0.65, 65],
    ['snap', 0.135, 0.92, 102],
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
    ['swirl', 0.11, 1.24, 110, 214],
    ['drops', 0.125, 0.91, 324],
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
  ['clink', 0.092, 0.75, 0, 0, 108],
  ['tick', 0.09, 0.81, 0, 7, 91],
  ['snap', 0.083, 1.18, 0, 0, 84],
  ['glass', 0.086, 0.7, 0, 0, 117],
]
function layers(kind, n, variant, material) {
  if (kind === 'link') {
    const [name, gain, speed, ...timing] = contacts[material]
    const hit = [[name, gain * (n >= 5 ? 1.24 : 1), speed * (variant ? 1.1 : 1), ...timing]]
    if (n === 5 || n === 7 || (n >= 10 && n % 3 === 1)) hit.push(['glass', 0.063, 0.56, 9])
    return hit
  }
  if (kind === 'land') return [['fall', 0.24, variant ? 1.17 : 0.94, 0, variant ? 23 : 0]]
  if (kind === 'cast') {
    if (n >= 7)
      return [
        ['wave', 0.146, n >= 10 ? 0.88 : 1.07],
        ['halo', 0.099, 1.25, 18],
      ]
    if (n >= 5)
      return [
        ['drops', 0.143, 1.12],
        ['dust', 0.074, 0.93, 34],
      ]
    return [['wood', 0.123, 1.32, 0, 38]]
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
