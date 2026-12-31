import {
  pi,
  group,
  box,
  ball,
  cone,
  flag,
  gable,
  vase,
  drum,
  hoop,
  light,
  decal,
  glow,
  shadow,
  draw,
  gold,
  cream,
  oak,
  umber,
  walnut,
} from './craft.js'
import { lining } from './surfaces.js'
import { drawPlace } from './sky.js'
import { random } from '../rules.js'
const trim = '#ce9369'
const walls = ['#d08e75', '#80b9a2', '#4d6688', '#bf775f']
const colors = ['#d96351', '#40927f', '#efb758', '#8376a1', '#5381a1', '#fde0ac']
const sides = [-1, 1]
function pane(g, x, w, index) {
  const z = -2.31
  box(g, umber, x, 2.8, z, w + 0.24, 3.47, 0.19)
  const page = index === 1 ? 1 : index === 2 ? 19 : 2
  const view = () =>
    draw(266, 400, (c) => {
      c.translate(x < 0 ? 0 : -178, -88)
      drawPlace(c, page)
    })
  decal(g, 'view' + page + (x < 0 ? 'L' : 'R'), view, x, 2.8, z + 0.1, w, 3.27)
  for (const i of sides) {
    box(g, cream, x + (i * w) / 2, 2.8, z + 0.14, 0.116, 3.36, 0.115)
    box(g, cream, x, 2.8 + i * 1.664, z + 0.14, w + 0.066, 0.124, 0.12)
  }
  box(g, cream, x, 2.8, z + 0.14, 0.086, 3.29, 0.105)
  box(g, cream, x, 3.08, z + 0.14, w, 0.092, 0.104)
  box(g, trim, x, 1.07, z + 0.2, w + 0.36, 0.17, 0.45)
}
function shelf(g, x, rng) {
  box(g, walnut, x, 2.22, -2.12, 2.07, 4.45, 0.52)
  for (let j = 0; j < 5; j++) {
    const y = 0.26 + j * 0.827
    box(g, trim, x, y, -1.925, 2.1, 0.124, 0.729)
    const short = j === 1 || j === 3
    const n = short ? 4 : 8
    for (let k = 0; k < n; k++) {
      const h = 0.456 + rng() * 0.214
      const u = x - 0.782 + k * 0.22 + (j === 1 ? 0.88 : 0)
      const color = colors[Math.floor(rng() * colors.length)]
      box(g, color, u, y + (h + 0.118) / 2, -1.852, 0.201, h, 0.496)
      if (k % 2 === 0) box(g, cream, u, y + h - 0.056, -1.604, 0.163, 0.039, 0.03)
    }
    if (j === 3)
      for (let k = 0; k < 3; k++)
        box(g, colors[k], x + 0.418, y + 0.146 + k * 0.167, -1.84, 0.771, 0.16, 0.413, 0, 0.15 * k)
    if (j === 1) glass(g, x - 0.47, y + 0.056, -1.81, 2)
  }
  for (const s of sides) box(g, oak, x + s * 0.992, 2.23, -1.9, 0.15, 4.44, 0.7)
  box(g, trim, x, 4.419, -1.89, 2.23, 0.197, 0.85)
}
function plant(g, x, y, z, s, rng) {
  const pot = group(g, x, y, z)
  pot.scale.setScalar(s)
  shadow(pot, 0, 0.015, 0, 1.55, 1.2)
  vase(pot, '#ca6950', 0, 0.41, 0, 0.96, 0.8, 0.96)
  drum(pot, trim, 0, 0.77, 0, 1.08, 0.2, 1.08)
  drum(pot, umber, 0, 0.88, 0, 0.9, 0.025, 0.9)
  for (let i = 0; i < 9; i++) {
    const a = i * 2.39
    const k = 0.28 + 0.057 * i
    ball(
      pot,
      ['#4c9f79', '#28665c', '#96bb77', '#409078'][i % 4],
      Math.sin(a) * k * 0.65,
      1.52 - k * 0.46,
      Math.cos(a) * k * 0.65,
      0.44,
      1.38 - 0.51 * k,
      0.2,
      k * 1.6,
      a,
    )
  }
  for (let j = 0; j < 3; j++)
    ball(pot, j ? '#ff9586' : cream, 0.54 * rng() - 0.27, 1.74 + 0.31 * rng(), 0.32 * rng(), 0.21)
  return pot
}
function candle(g, x, y, z, h) {
  drum(g, gold, x, y + 0.04, z, 0.31, 0.08, 0.31)
  drum(g, '#ffe3a1', x, y + h * 0.5, z, 0.17, h, 0.17)
  light(g, '#ffefa2', x, y + h + 0.11, z, 0.125, 0.27, 0.125)
  glow(g, x, y + h + 0.09, z + 0.1, 1.3, '#ff8f24', 0.8)
}
function lantern(g, x, y, z) {
  drum(g, umber, x, y, z, 0.49, 0.103)
  light(g, '#ffdb87', x, y + 0.29, z, 0.41, 0.555, 0.41)
  cone(g, umber, x, y + 0.669, z, 0.687, 0.32)
  for (const side of sides) box(g, umber, x + side * 0.213, y + 0.29, z, 0.049, 0.57, 0.049)
}
function glass(g, x, y, z, t) {
  drum(g, gold, x, y + 0.05, z, 0.35, 0.08, 0.35)
  ball(g, colors[t], x, y + 0.27, z, 0.41, 0.47, 0.41)
  drum(g, colors[t], x, y + 0.55, z, 0.145, 0.31, 0.145)
  drum(g, gold, x, y + 0.67, z, 0.209, 0.099, 0.209)
  light(g, cream, x - 0.081, y + 0.34, z + 0.171, 0.046, 0.096, 0.052)
}

export function chamber(scene, index) {
  const g = group(scene, index % 2 === 0 ? -4 : 4, index < 2 ? 5.68 : 0, 0)
  const rng = random(index + 978)
  const wall = walls[index]
  const wings = []
  const flames = []
  const charms = []
  // The floor and back wall form the permanent shell. Side walls lift out for a clear view.
  box(g, oak, 0, -0.26, 0, 8, 0.46, 5.45)
  box(g, walnut, 0, -0.49, 0, 8, 0.127, 5.55)
  box(g, trim, 0, -0.068, 0, 8, 0.13, 5.51)
  box(g, wall, 0, 2.51, -2.565, 8, 5.1, 0.26)
  box(g, walnut, 0, 0.48, -2.33, 8, 1, 0.19)
  for (let j = -5; j <= 5; j++) box(g, oak, j * 0.69, 0.49, -2.202, 0.642, 0.91, 0.11)
  for (const h of [0.095, 1, 4.91]) {
    box(g, oak, 0, h, -2.27, 8, 0.185, 0.34)
  }
  shadow(g, 0, 0.006, -2.03, 8.71, 1.89)
  for (const s of sides) {
    const side = group(g, 3.91 * s, 0, 0)
    wings.push(side)
    box(side, wall, 0, 2.485, 0, 0.178, 5.066, 5.24)
    for (let j = 0; j < 4; j++) {
      box(side, oak, -0.135 * s, 0.54, j * 1.28 - 1.89, 0.11, 0.86, 1.12)
    }
    for (const h of [0.11, 1.05, 4.91]) box(side, trim, -0.136 * s, h, 0, 0.25, 0.12, 5.24)
    box(side, cream, 0, 2.54, 2.63, 0.309, 5.1, 0.31)
    for (const y of [0.169, 4.91]) box(side, trim, 0, y, 2.64, 0.409, 0.259, 0.39)
    shadow(side, -0.346 * s, 0.009, 0, 1.5, 5.47)
    const cable = 0.55 + (s > 0 ? 0.28 : 0)
    const x = 3.61 * s
    box(g, oak, x, 4.93, 0.28, 0.6, 0.125, 0.15)
    drum(g, gold, x, 5.06 - cable * 0.5, 0.28, 0.041, cable, 0.041)
    lantern(g, x, 4.27 - cable, 0.28)
  }
  // Side table, brass knobs and a place for the player's relic.
  const x = 2.46,
    z = -0.52
  shadow(g, x, 0.015, z, 3.25, 2.14)
  for (const d of sides)
    for (const e of sides) drum(g, oak, x + 0.72 * d, 0.57, z + 0.42 * e, 0.12, 1.14, 0.12)
  box(g, walnut, x, 0.868, z, 1.69, 0.83, 1.09)
  for (let j = 0; j < 2; j++) {
    box(g, trim, x, 0.697 + j * 0.365, z + 0.57, 1.56, 0.317, 0.08)
    for (const s of sides) ball(g, gold, x + 0.396 * s, 0.7 + j * 0.365, z + 0.652, 0.106)
  }
  box(g, gold, x, 1.259, z, 1.96, 0.061, 1.36)
  box(g, oak, x, 1.334, z, 2.03, 0.13, 1.41)
  // The left and right alcoves change with each room.
  let orbit
  if (index === 0) {
    shelf(g, -2.49, rng)
    shelf(g, 2.49, rng)
    for (const s of sides) {
      box(g, '#ce9251', -3.19 + (s + 1) * 0.34, 1.91, -0.86, 0.081, 4, 0.113, -0.27)
    }
    for (let j = 0; j < 10; j++)
      box(g, trim, -2.85, 0.25 + j * 0.384, -0.38 - j * 0.106, 0.71, 0.071, 0.182)
    for (let j = 0; j < 5; j++)
      box(g, colors[j], -0.19, 0.078 + j * 0.148, -1.48, 1.04, 0.14, 0.68, 0, j * 0.179)
    candle(g, 0.03, 0.743, -1.45, 0.47)
    for (let k = 0; k < 3; k++) {
      const tome = group(g, 0.33 + 0.24 * k, 1.02, -1.5)
      box(tome, cream, 0, 0, 0, 0.138, 0.52, 0.322)
      box(tome, colors[k], 0, 0, 0.176, 0.176, 0.546, 0.051)
      box(tome, gold, 0, 0.145, 0.203, 0.146, 0.027, 0.009)
      box(tome, gold, 0, -0.145, 0.203, 0.146, 0.027, 0.009)
      for (const side of sides) box(tome, colors[k], side * 0.081, 0, 0, 0.025, 0.55, 0.393)
      charms.push(tome)
    }
    plant(g, 3.37, 0, 1.69, 0.69, rng)
  } else {
    pane(g, -2.45, 2.21, index)
    if (index === 3) shelf(g, 2.49, rng)
    else pane(g, 2.45, 2.21, index)
  }
  if (index === 1) {
    for (let j = 0; j < 7; j++) plant(g, -3.16 + j * 1.04, 0, -1.59, 0.48 + rng() * 0.61, rng)
    for (const s of sides) {
      plant(g, 3.38 * s, 0, 1.54, 0.96, rng)
      charms.push(plant(g, 2.38 * s, 3.15, -0.75, 0.74, rng))
      for (let j = 0; j < 5; j++) {
        const a = j * 0.72
        ball(
          g,
          j % 2 ? '#458368' : '#72a778',
          2.38 * s + 0.33 * a,
          3.77 - 0.218 * j,
          -0.43,
          0.134,
          0.344,
          0.118,
          0,
          0,
          a,
        )
      }
      for (const d of sides)
        box(g, trim, 2.38 * s + 0.2 * d, 4.087, -0.75, 0.029, 1.94, 0.028, 0, 0, -0.236 * d)
    }
    for (let j = 0; j < 24; j++) {
      const x = j * 0.31 - 3.55
      for (let k = 0; k < Math.sin(j * 0.44) * 1.52 + 2.4; k++)
        ball(
          g,
          k % 2 ? '#65995e' : '#2a7560',
          x,
          4.937 - k * 0.19,
          -1.91,
          0.28,
          0.51,
          0.25,
          0,
          0,
          Math.cos(j + k),
        )
    }
  }
  if (index === 2) {
    const telescope = group(g, 1.998, 0, 1.32)
    for (const i of [0, 1, 2]) {
      const a = (i * pi * 2) / 3
      box(
        telescope,
        trim,
        0.35 * Math.sin(a),
        0.88,
        0.35 * Math.cos(a),
        0.106,
        1.975,
        0.106,
        -0.408,
        a,
      )
    }
    drum(telescope, gold, 0, 1.735, 0, 0.55, 0.22, 0.55)
    const tube = group(telescope, 0, 1.96, 0)
    tube.rotation.z = -1.07
    charms.push(tube)
    drum(tube, gold, 0, 0.07, 0, 0.373, 1.825, 0.373)
    drum(tube, '#174b76', 0, 0.57, 0, 0.524, 1, 0.524)
    for (const y of [0.12, 0.69, 1.06]) drum(tube, gold, 0, y, 0, 0.59, 0.108, 0.59)
    ball(tube, '#8bd2cc', 0, 1.116, 0, 0.459, 0.159, 0.459)
    shadow(g, 1.998, 0.012, 1.32, 2.5, 1.6)
    orbit = group(g, -2.31, 4.023, 0.018)
    drum(g, gold, -2.31, 4.59, 0.018, 0.029, 1.38, 0.029)
    ball(orbit, gold, 0, 0, 0, 0.62)
    for (let i = 0; i < 3; i++) {
      hoop(
        orbit,
        gold,
        0,
        0,
        0,
        1.43 + i * 0.413,
        1.43 + i * 0.413,
        1.43 + i * 0.413,
        1.05 + i * 0.56,
        0,
      )
      ball(orbit, colors[i], (i % 2 ? -1 : 1) * (0.69 + i * 0.19), 0, 0, 0.26)
    }
  }
  if (index === 3) {
    box(g, walnut, 0, 0.76, -1.905, 2.88, 1.54, 0.94)
    box(g, '#30394a', 0, 0.713, -1.413, 2.23, 1.294, 0.101)
    for (const s of sides)
      for (let k = 0; k < 4; k++)
        box(g, k % 2 ? '#d58c66' : '#b36249', 1.27 * s, 0.199 + k * 0.36, -1.41, 0.51, 0.34, 0.42)
    box(g, trim, 0, 1.573, -1.69, 3.26, 0.21, 1.26)
    box(g, gold, 0, 1.481, -1.696, 3.13, 0.05, 1.25)
    for (const s of sides) candle(g, s * 1.214, 1.68, -1.37, 0.391)
    for (const s of sides) drum(g, oak, 0, 0.205, -1.14, 0.24, 1.94, 0.24, 0, s * 0.19, pi * 0.5)
    for (let i = 0; i < 9; i++) {
      const f = group(g, i * 0.203 - 0.81, 0.244, -1.144)
      light(f, i % 2 ? '#f89939' : '#ef5c32', 0, 0.297, 0, 0.391, 0.819, 0.33)
      light(f, '#ffe19e', 0, 0.218, 0.092, 0.26, 0.5, 0.27)
      flames.push(f)
    }
    glow(g, 0, 0.696, -0.789, 4.08, '#ff7221', 0.93)
    plant(g, -3.18, 0, -1.414, 1, rng)
  }
  if (index !== 3 && index !== 0) {
    box(g, oak, 0, 1.25, -1.99, 2.25, 0.153, 0.589)
    for (let j = 0; j < 4; j++) glass(g, -0.72 + j * 0.49, 1.343, -1.912, j + 1)
  }
  box(g, trim, 0, 4.969, -2.513, 8, 0.24, 0.74)
  function enchant(t) {
    const rise = Math.sin(pi * t) ** 2
    if (index === 0)
      charms.forEach((m, k) => {
        m.position.y = 1.02 + rise * (1.12 + 0.22 * Math.sin(k * 3.81 + t * 7))
        m.rotation.z = rise * (1 - k) * 0.6
        m.rotation.y = rise * 2 * pi
        m.position.z = -1.5 + rise * 0.85
      })
    if (index === 1)
      charms.forEach((m, k) => {
        m.rotation.z = 0.29 * rise * Math.sin(t * 12 + k * pi)
        m.scale.setScalar(0.74 + rise * 0.13)
      })
    if (index === 2) charms[0].rotation.z = -1.07 + 0.88 * rise
    return rise
  }
  return { g, finish: lining(g, wings, index), wings, orbit, flames, enchant, items: [] }
}

function turret(g, x) {
  const slate = '#445a79'
  const post = group(g, x, 12.28, 2.248)
  drum(post, cream, 0, 0, 0, 2.34, 2.26)
  drum(post, umber, 0, -1.088, 0, 2.49, 0.236)
  for (const angle of [-0.96, 0, 0.96]) {
    const window = group(post)
    window.rotation.y = angle
    for (const [col, y, z, w, h] of [
      [umber, -0.04, 1.16, 0.68, 0.91],
      ['#ffcf7c', -0.04, 1.22, 0.45, 0.91],
    ]) {
      box(window, col, 0, y, z, w, h, 0.11)
      drum(window, col, 0, y + h / 2, z, w, 0.11, w, pi / 2)
    }
    box(window, umber, 0, 0, 1.29, 0.49, 0.068, 0.08)
    box(window, trim, 0, -0.51, 1.27, 0.82, 0.145, 0.22)
  }
  drum(post, umber, 0, 1.09, 0, 3.02, 0.2)
  cone(post, slate, 0, 2.77, 0, 3.12, 3.34)
  cone(post, '#536e8c', 0, 3.18, 0, 2.56, 3.02)
  ball(post, gold, 0, 4.66, 0, 0.385)
  drum(post, umber, 0, 5.01, 0, 0.083, 0.57)
  flag(post, '#dc5d4b', 0.528, 5.061, 0)
}

function dial(g) {
  const clock = group(g, 0, 12.61, 2.28)
  box(clock, cream, 0, -0.433, 0, 4.38, 2.533, 1.22)
  gable(clock, cream, 0, 1.803, 0, 4.38, 2.247, 1.22)
  for (const s of sides) {
    box(clock, umber, 1.29 * s, 1.847, 0, 3.67, 0.374, 1.84, 0, 0, -s * 0.768)
    box(clock, '#667e95', 1.29 * s, 2.047, 0.014, 3.77, 0.155, 1.87, 0, 0, -s * 0.768)
    box(clock, trim, 1.96 * s, -0.26, 0.624, 0.156, 2.58, 0.122)
  }
  drum(clock, umber, 0, 0, 0.63, 3.09, 0.34, 3.09, pi / 2)
  drum(clock, '#fff8e0', 0, 0, 0.829, 2.71, 0.1, 2.71, pi / 2)
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6
    box(
      clock,
      umber,
      1.1 * Math.sin(a),
      1.1 * Math.cos(a),
      0.891,
      i % 3 ? 0.068 : 0.135,
      i % 3 ? 0.146 : 0.253,
      0.046,
      0,
      0,
      -a,
    )
  }
  box(clock, umber, -0.319, 0.194, 0.932, 0.871, 0.157, 0.08, 0, 0, -0.54)
  const hand = group(clock, 0, 0, 0.981)
  box(hand, umber, 0, 0.444, 0, 0.128, 1.05, 0.092)
  ball(clock, '#e16553', 0, 0, 1.071, 0.32)
  return hand
}

export function facade(scene) {
  const g = group(scene)
  const slate = '#465f7e'
  const wisps = []
  box(g, umber, 0, 10.94, 0, 16.84, 0.39, 5.95)
  for (const s of sides) {
    // Five overlapping roof boards replace the individual shingles.
    for (let i = 0; i < 5; i++) {
      const y = 11.27 + i * 0.423,
        z = s * (2.69 - i * 0.591)
      box(g, i % 2 ? slate : '#506b8b', 0, y, z, 16.78, 0.27, 0.882, 0.608 * s)
    }
    turret(g, s * 6.65)
    const x = s * 3.93
    box(g, '#ce7354', x, 13.27, -1.56, 1.02, 2.78, 1.12)
    box(g, cream, x, 14.36, -1.56, 1.08, 0.22, 1.18)
    box(g, '#b85b46', x, 14.68, -1.56, 1.25, 0.37, 1.38)
    for (let i = 0; i < 3; i++) {
      const puff = group(g)
      ball(puff, '#feeed6', 0, 0, 0, 0.82, 0.68, 0.77)
      wisps.push({ puff, i, x })
    }
    const attic = group(g, x, 11.91, 2.19)
    box(attic, cream, 0, 0, 0, 1.93, 1.66, 1.15)
    box(attic, umber, 0, 0.91, 0, 2.18, 0.205, 1.32)
    box(attic, '#668099', 0, 1.08, 0, 2.12, 0.15, 1.21)
    for (const j of sides) {
      box(attic, slate, j * 0.377, 0.057, 0.585, 0.678, 1.029, 0.133)
      box(attic, '#ffcf78', j * 0.377, 0.057, 0.657, 0.484, 0.841, 0.109)
    }
    box(attic, trim, 0, -0.463, 0.707, 1.65, 0.13, 0.278)
  }
  drum(g, umber, 0, 13.23, 0, 0.32, 16.96, 0.32, 0, 0, pi / 2)
  const hand = dial(g)
  // Beech foot, turf and a short stair to the front door.
  shadow(g, 0, -1.966, 0.3, 21.7, 13.9, 0.63)
  box(g, walnut, 0, -0.87, 0, 16.23, 0.71, 5.67)
  box(g, '#73a684', 0, -1.185, 0.55, 17.65, 0.59, 8.93)
  box(g, '#e2b281', 0, -1.595, 0.55, 17.55, 0.31, 8.84)
  box(g, umber, 0, -1.82, 0.55, 17.04, 0.24, 8.4)
  for (let i = 0; i < 4; i++)
    box(g, '#e7bf97', 0, -0.558 - i * 0.102, 2.84 + i * 0.48, 3.64 + i * 0.228, 0.19, 0.51)
  for (const s of sides) {
    lantern(g, s * 2.68, -0.91, 4.11)
    for (let j = 0; j < 6; j++) {
      const x = s * (3.55 + j * 0.85)
      ball(g, j % 2 ? '#448471' : '#5a9779', x, -0.86, 3.61, 1.54, 1.09 + (j % 3) * 0.33, 1.65)
      if (j % 2 === 0) ball(g, '#ffcb73', x, -0.52, 4.27, 0.265)
    }
    for (let j = 0; j < 2; j++) {
      const x = s * (8.49 - j * 0.22),
        z = j * 1.99 - 0.14,
        h = j ? 2.81 : 4.92
      drum(g, oak, x, -0.27, z, 0.29, 1.31)
      for (let k = 0; k < 2; k++)
        cone(g, k ? '#418472' : '#306960', x, h * (0.29 + k * 0.34), z, 1.92 - 0.34 * k, h * 0.78)
    }
  }
  return {
    g,
    tick(t) {
      hand.rotation.z = -0.98 - t * 0.09
      for (const { puff, x, i } of wisps) {
        const f = (i / 3 + t * 0.16) % 1
        puff.position.set(x + f * (1.12 + 0.29 * Math.sin(t - i)), 14.96 + f * 2.77, -1.56)
        puff.scale.setScalar(0.001 + 0.84 * Math.sin(f * pi))
      }
    },
  }
}
