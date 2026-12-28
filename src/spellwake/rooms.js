import {
  pi,
  group,
  box,
  ball,
  cone,
  vase,
  drum,
  hoop,
  light,
  jewel,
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
const trim = '#bf643e'
const walls = ['#9f4951', '#238271', '#49447f', '#ba5336']
const colors = ['#c7404a', '#379a86', '#f7a93b', '#5a4cb2', '#429ccb', '#ede288']
const sides = [-1, 1]
function pane(g, x, w, index) {
  const z = -2.31
  box(g, umber, x, 2.8, z, w + 0.24, 3.47, 0.19)
  const page = index === 1 ? (x < 0 ? 1 : 10) : index === 2 ? (x < 0 ? 19 : 16) : 2
  decal(g, 'view' + page, () => draw(444, 660, (c) => drawPlace(c, page)), x, 2.8, z + 0.1, w, 3.27)
  for (const s of sides) {
    box(g, gold, x + (s * w) / 2, 2.8, z + 0.14, 0.064, 3.36, 0.09)
    box(g, walnut, x, 2.8 + s * 1.18, z + 0.17, w, 0.085, 0.08)
  }
  box(g, oak, x, 2.8, z + 0.14, 0.085, 3.29, 0.103)
  box(g, walnut, x, 2.99, z + 0.14, w, 0.083, 0.095)
  box(g, trim, x, 1.07, z + 0.2, w + 0.36, 0.17, 0.45)
  hoop(g, gold, x, 3.565, z + 0.17, 0.83)
  jewel(g, cream, x, 3.57, z + 0.24, 0.22, 0.46, 0.13)
  glow(g, x, 3, z + 0.45, 3.7, '#90a3ff', 0.31)
}
function books(g, x, y, z, rng, count) {
  for (let i = 0; i < count; i++) {
    const h = 0.298 + 0.19 * rng(),
      col = colors[Math.floor(rng() * 6)]
    box(g, col, x + i * 0.145, y + h / 2, z, 0.136, h, 0.39)
    box(g, gold, x + i * 0.145, y + h * 0.82, z + 0.2, 0.125, 0.026, 0.02)
    box(g, gold, x + i * 0.145, y + 0.07, z + 0.2, 0.126, 0.04, 0.022)
  }
}
function shelf(g, x, rng) {
  box(g, umber, x, 2.22, -2.12, 2.07, 4.45, 0.52)
  for (let j = 0; j < 6; j++) {
    const y = 0.25 + j * 0.729
    box(g, oak, x, y, -1.94, 2.1, 0.11, 0.67)
    box(g, trim, x, y, -1.57, 2.12, 0.054, 0.068)
    if (j === 3) {
      books(g, x - 0.87, y + 0.054, -1.855, rng, 5)
      for (let k = 0; k < 3; k++)
        box(g, colors[k], x + 0.35, y + 0.13 + k * 0.134, -1.84, 0.78, 0.12, 0.38, 0, 0.13 * k)
      ball(g, gold, x + 0.32, y + 0.61, -1.827, 0.24)
    } else books(g, x - 0.87, y + 0.056, -1.856, rng, 13)
  }
  for (const s of sides) {
    box(g, gold, x + s * 0.983, 2.23, -1.555, 0.038, 4.33, 0.061)
    for (const h of [0.16, 0.31, 4.19, 4.34]) box(g, trim, x + s * 0.98, h, -1.72, 0.24, 0.096, 0.48)
  }
  for (const s of sides) box(g, oak, x + s * 0.992, 2.23, -1.9, 0.13, 4.44, 0.67)
  box(g, trim, x, 4.397, -1.89, 2.23, 0.16, 0.85)
  box(g, gold, x, 4.468, -1.89, 2.28, 0.046, 0.83)
  box(g, walnut, x, 4.56, -1.86, 2.31, 0.134, 0.846)
  for (let i = -5; i <= 5; i++) jewel(g, gold, x + i * 0.185, 4.53, -1.417, 0.102, 0.147, 0.066)
  for (const side of sides) {
    drum(g, oak, x + 0.706 * side, 4.699, -1.811, 0.28, 0.144)
    ball(g, gold, x + 0.706 * side, 4.809, -1.811, 0.203)
  }
}
function plant(g, x, y, z, s, rng) {
  const pot = group(g, x, y, z)
  pot.scale.setScalar(s)
  shadow(pot, 0, 0.015, 0, 1.55, 1.2)
  vase(pot, '#bb5235', 0, 0.41, 0, 0.96, 0.8, 0.96)
  drum(pot, trim, 0, 0.77, 0, 1.08, 0.2, 1.08)
  drum(pot, gold, 0, 0.71, 0, 1.1, 0.045, 1.1)
  drum(pot, umber, 0, 0.88, 0, 0.9, 0.025, 0.9)
  for (let i = 0; i < 14; i++) {
    const a = i * 2.39
    const k = 0.28 + 0.036 * i
    ball(
      pot,
      ['#55ac48', '#11725a', '#a9ce47', '#39b373'][i % 4],
      Math.sin(a) * k * 0.65,
      1.52 - k * 0.46,
      Math.cos(a) * k * 0.65,
      0.38,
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
  drum(g, gold, x, y, z, 0.52, 0.079, 0.52)
  light(g, '#fff3ac', x, y + 0.29, z, 0.382, 0.52, 0.382)
  cone(g, oak, x, y + 0.669, z, 0.65, 0.32, 0.65)
  for (const side of sides) box(g, gold, x + side * 0.21, y + 0.29, z, 0.048, 0.59, 0.048)
  glow(g, x, y + 0.29, z + 0.1, 1.96, '#ff9837', 0.68)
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
  box(g, walnut, 0, -0.26, 0, 8, 0.46, 5.45)
  box(g, trim, 0, -0.49, 0, 8.12, 0.127, 5.56)
  box(g, gold, 0, -0.089, 0, 8.07, 0.074, 5.55)
  box(g, oak, 0, -0.04, 0, 7.95, 0.07, 5.33)
  for (const side of sides) {
    box(g, gold, side * 3.75, 0.008, 0, 0.035, 0.012, 5.1)
    box(g, gold, 0, 0.008, side * 2.46, 7.54, 0.012, 0.035)
  }
  box(g, wall, 0, 2.51, -2.565, 8, 5.1, 0.26)
  box(g, walnut, 0, 0.48, -2.33, 8, 1, 0.19)
  for (let j = -9; j <= 9; j++) box(g, oak, j * 0.42, 0.49, -2.202, 0.36, 0.69, 0.11)
  for (const h of [0.095, 1, 4.91]) {
    box(g, oak, 0, h, -2.27, 8, 0.185, 0.34)
    box(g, gold, 0, h + 0.054, -2.083, 8, 0.04, 0.055)
  }
  shadow(g, 0, 0.006, -2, 12.4, 1.96)
  for (const s of sides) {
    const side = group(g, 3.91 * s, 0, 0)
    wings.push(side)
    box(side, wall, 0, 2.485, 0, 0.178, 5.066, 5.24)
    for (let j = 0; j < 4; j++) {
      box(side, oak, -0.135 * s, 0.54, j * 1.28 - 1.89, 0.11, 0.86, 1.12)
      jewel(side, gold, -0.195 * s, 2.5, j * 1.28 - 1.89, 0.085, 0.48, 0.26)
    }
    for (const h of [0.11, 1.05, 4.91]) box(side, trim, -0.136 * s, h, 0, 0.25, 0.12, 5.24)
    box(side, walnut, 0, 2.54, 2.63, 0.27, 5.1, 0.31)
    box(side, trim, 0, 2.54, 2.795, 0.155, 5.1, 0.04)
    for (const y of [0.21, 0.42, 4.71, 4.91]) box(side, gold, 0, y, 2.64, 0.355, 0.086, 0.39)
    shadow(g, s * 3.56, 0.009, 0, 1.68, 7)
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
    for (let j = 0; j < 15; j++) plant(g, -3.5 + j * 0.49, 0, -1.59, 0.4 + rng() * 0.63, rng)
    for (const s of sides) {
      plant(g, 3.38 * s, 0, 1.54, 0.96, rng)
      charms.push(plant(g, 2.38 * s, 3.15, -0.75, 0.74, rng))
      for (let j = 0; j < 5; j++) {
        const a = j * 0.72
        ball(
          g,
          j % 2 ? '#3faf5d' : '#a0cd41',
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
    for (let j = 0; j < 36; j++) {
      const x = j * 0.21 - 3.7
      for (let k = 0; k < Math.sin(j * 0.44) * 1.52 + 2.4; k++)
        ball(
          g,
          k % 2 ? '#519d32' : '#237454',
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
      box(telescope, trim, 0.35 * Math.sin(a), 0.88, 0.35 * Math.cos(a), 0.106, 1.975, 0.106, -0.408, a)
    }
    drum(telescope, gold, 0, 1.735, 0, 0.55, 0.22, 0.55)
    const tube = group(telescope, 0, 1.96, 0)
    tube.rotation.z = -1.07
    charms.push(tube)
    drum(tube, gold, 0, 0.07, 0, 0.373, 1.825, 0.373)
    drum(tube, '#174b76', 0, 0.57, 0, 0.524, 1, 0.524)
    for (const y of [0.12, 0.69, 1.06]) drum(tube, gold, 0, y, 0, 0.59, 0.108, 0.59)
    ball(tube, '#4fecff', 0, 1.116, 0, 0.459, 0.159, 0.459)
    shadow(g, 1.998, 0.012, 1.32, 2.5, 1.6)
    orbit = group(g, -2.31, 4.023, 0.018)
    drum(g, gold, -2.31, 4.59, 0.018, 0.029, 1.38, 0.029)
    ball(orbit, gold, 0, 0, 0, 0.62)
    for (let i = 0; i < 3; i++) {
      hoop(orbit, gold, 0, 0, 0, 1.43 + i * 0.413, 1.43 + i * 0.413, 1.43 + i * 0.413, 1.05 + i * 0.56, 0)
      ball(orbit, colors[i], (i % 2 ? -1 : 1) * (0.69 + i * 0.19), 0, 0, 0.26)
    }
  }
  if (index === 3) {
    box(g, walnut, 0, 0.76, -1.905, 2.88, 1.54, 0.94)
    box(g, '#1a102a', 0, 0.713, -1.413, 2.23, 1.294, 0.101)
    for (const s of sides)
      for (let k = 0; k < 4; k++)
        box(g, k % 2 ? '#d58c66' : '#b36249', 1.27 * s, 0.199 + k * 0.36, -1.41, 0.51, 0.34, 0.42)
    box(g, trim, 0, 1.573, -1.69, 3.26, 0.21, 1.26)
    box(g, gold, 0, 1.481, -1.696, 3.13, 0.05, 1.25)
    for (const s of sides) candle(g, s * 1.214, 1.68, -1.37, 0.391)
    for (const s of sides) drum(g, oak, 0, 0.205, -1.14, 0.24, 1.94, 0.24, 0, s * 0.19, pi * 0.5)
    for (let i = 0; i < 9; i++) {
      const f = group(g, i * 0.203 - 0.81, 0.244, -1.144)
      light(f, i % 2 ? '#ff9e26' : '#ff4b19', 0, 0.297, 0, 0.391, 0.819, 0.33)
      light(f, '#fff074', 0, 0.218, 0.092, 0.26, 0.5, 0.27)
      flames.push(f)
    }
    glow(g, 0, 0.696, -0.789, 4.08, '#ff7221', 0.93)
    plant(g, -3.18, 0, -1.414, 1, rng)
  }
  if (index !== 3 && index !== 0) {
    box(g, oak, 0, 1.25, -1.99, 2.25, 0.153, 0.589)
    for (let j = 0; j < 4; j++) glass(g, -0.72 + j * 0.49, 1.343, -1.912, j + 1)
  }
  for (const s of sides) candle(g, s * 1.626, 0.016, 2.05, s > 0 ? 0.427 : 0.672)
  // Crown molding and ivy frame the open side of the room.
  for (const side of sides) {
    for (const y of [0.13, 4.72]) {
      box(g, walnut, 3.72 * side, y, -2.14, 0.33, 0.244, 0.33)
      jewel(g, gold, 3.72 * side, y, -1.955, 0.16, 0.25, 0.12)
    }
    box(g, walnut, 3.71 * side, 2.43, -2.18, 0.19, 4.92, 0.23)
    box(g, gold, 3.71 * side, 2.43, -2.05, 0.03, 4.78, 0.057)
    for (let i = 0; i < 7; i++) {
      const h = 4.896 - i * 0.136
      ball(
        g,
        index === 1 ? '#88b54b' : '#286151',
        side * (3.655 + 0.118 * Math.sin(i * 3)),
        h,
        -1.818,
        0.143,
        0.328,
        0.103,
        0,
        0,
        side * 0.85 * Math.cos(i * 3),
      )
    }
  }
  box(g, walnut, 0, 4.969, -2.513, 8.12, 0.24, 0.74)
  box(g, gold, 0, 4.878, -2.133, 8.13, 0.055, 0.047)
  for (const side of sides) box(g, gold, 0, -0.28, side * 2.73, 7.82, 0.033, 0.046)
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

export function facade(scene) {
  const g = group(scene)
  const plum = '#38225b',
    berry = '#734398'
  const rng = random(942)
  const wisps = []
  const lanterns = []
  box(g, umber, 0, 10.925, 0, 16.81, 0.496, 5.87)
  box(g, gold, 0, 10.786, 0, 16.891, 0.097, 5.93)
  for (const s of sides) {
    for (let i = 0; i < 9; i++) {
      const y = 11.22 + i * 0.214
      const z = s * (2.792 - i * 0.32)
      box(g, i % 2 ? '#432861' : '#542e76', 0, y, z, 16.858, 0.259, 0.51)
      if (s === 1)
        for (let j = 0; j < 32; j++)
          box(
            g,
            rng() < 0.5 ? '#653683' : '#482569',
            -8.116 + j * 0.52,
            y + 0.075,
            z + 0.207,
            0.497,
            0.268,
            0.361,
            0.51,
          )
    }
    drum(g, trim, 0, 13, 0, 0.37, 16.98, 0.37, 0, 0, pi / 2)
    for (let j = 0; j < 7; j++) {
      const cloud = glow(g, s * 3.85, 15, -1.51, 1, '#ccc3ff', 0.21)
      wisps.push({ cloud, j, s })
    }
    for (let i = 0; i < 12; i++) {
      const x = s * (1.87 + i * 0.552),
        y = 11.15 - 0.38 * Math.sin(i * 0.28)
      ball(g, '#14534f', x, y, 3.075, 0.756, 0.345, 0.389)
      for (let k = 0; k < 3; k++)
        ball(
          g,
          k === 0 ? '#227b58' : '#399855',
          x + k * 0.15 * s,
          y - 0.12 - 0.19 * Math.sin(i * k),
          3.16,
          0.235,
          0.53,
          0.18,
          0,
          0,
          k - 1,
        )
      if (i % 2 === 0) {
        const yy = y - 0.286
        light(g, cream, x, yy, 3.29, 0.154)
        lanterns.push(glow(g, x, yy, 3.41, 1.13, '#ffae38', 0.74))
      } else ball(g, '#da637d', x, y, 3.3, 0.226)
    }
    // Turrets and little brass finials.
    const x = s * 6.92
    drum(g, oak, x, 12.22, 2.03, 2.36, 2.2, 2.36)
    for (const a of [-0.82, 0, 0.82]) {
      const tower = group(g, x, 11.79, 2.03)
      tower.rotation.y = a
      box(tower, walnut, 0, 0.427, 1.18, 0.644, 1.071, 0.131)
      box(tower, '#ffb544', 0, 0.439, 1.254, 0.469, 0.864, 0.09)
      box(tower, oak, 0, 0.44, 1.308, 0.064, 0.913, 0.043)
      glow(tower, 0, 0.44, 1.384, 1.41, '#ff9d14', 0.69)
    }
    for (let k = 0; k < 4; k++) {
      const d = 3.38 - k * 0.68
      cone(g, k % 2 ? berry : plum, x, 13.85 + k * 0.696, 2.03, d, 2.09, d)
      for (let j = 0; j < 14; j++) {
        const a = (j * pi) / 7
        const r = d * 0.47
        ball(
          g,
          k % 2 ? '#6d3b91' : '#493071',
          x + r * Math.sin(a),
          12.957 + k * 0.696,
          2.03 + r * Math.cos(a),
          d * 0.247,
          0.367,
          0.265,
          -0.44,
          a,
        )
        if (!(j % 2))
          jewel(
            g,
            gold,
            x + (r + 0.134) * Math.sin(a),
            12.959 + k * 0.696,
            2.03 + (r + 0.134) * Math.cos(a),
            0.123,
            0.219,
            0.135,
            0,
            a,
          )
      }
      drum(g, k === 0 ? gold : '#96629e', x, 12.83 + k * 0.696, 2.03, d, 0.088, d)
    }
    ball(g, gold, x, 16.946, 2.03, 0.359)
    jewel(g, cream, x, 17.351, 2.03, 0.295, 0.718, 0.295)
    for (let j = 0; j < 3; j++) {
      box(g, oak, s * (3.15 + j * 0.695), 11.931, 1.98, 0.627, 1.39, 0.636)
      box(g, walnut, s * (3.15 + j * 0.695), 12.473, 2.328, 0.47, 1.063, 0.315)
      box(g, '#ffcc5c', s * (3.15 + j * 0.695), 12.428, 2.501, 0.336, 0.825, 0.045)
      glow(g, s * (3.15 + j * 0.695), 12.428, 2.594, 1.25, '#ffac23', 0.54)
    }
    box(g, walnut, s * 3.85, 13.45, -1.53, 0.944, 2.52, 1.064)
    box(g, oak, s * 3.85, 14.713, -1.53, 1.21, 0.316, 1.32)
    box(g, trim, s * 3.85, 14.879, -1.53, 1.24, 0.112, 1.36)
  }
  const clock = group(g, 0, 12.36, 2.46)
  box(clock, oak, 0, 0.23, 0, 4.26, 3.27, 1.08)
  box(clock, oak, 0, 0.896, 0, 3.072, 3.072, 1.12, 0, 0, pi / 4)
  for (const s of sides) {
    box(clock, plum, 1.29 * s, 1.947, 0, 4.127, 0.434, 1.741, 0, 0, -s * 0.759)
    box(clock, gold, 1.29 * s, 1.927, 0.884, 4.127, 0.11, 0.146, 0, 0, -s * 0.759)
  }
  drum(clock, walnut, 0, 0.28, 0.57, 3.287, 0.391, 3.287, pi / 2)
  drum(clock, '#223359', 0, 0.28, 0.798, 2.951, 0.181, 2.951, pi / 2)
  hoop(clock, gold, 0, 0.28, 0.891, 3.09)
  hoop(clock, '#bf6b39', 0, 0.28, 0.926, 2.77, 2.77, 0.35)
  for (let i = 0; i < 60; i++) {
    const a = (i * pi) / 30
    if (i % 5)
      box(
        clock,
        '#fecc6c',
        Math.sin(a) * 1.166,
        0.28 + Math.cos(a) * 1.166,
        0.92,
        0.033,
        0.091,
        0.036,
        0,
        0,
        -a,
      )
    if (i % 5 === 0)
      jewel(
        clock,
        '#366987',
        Math.sin(a) * 0.63,
        0.28 + Math.cos(a) * 0.63,
        0.904,
        0.191,
        0.87,
        0.028,
        0,
        0,
        -a,
      )
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6
    jewel(
      clock,
      cream,
      1.135 * Math.sin(a),
      0.28 + 1.135 * Math.cos(a),
      0.936,
      0.119,
      0.307,
      0.139,
      0,
      0,
      -a,
    )
  }
  box(clock, gold, -0.32, 0.551, 0.949, 0.855, 0.084, 0.091, 0, 0, -0.67)
  const hand = group(clock, 0, 0.28, 0.987)
  box(hand, cream, 0, 0.533, 0, 0.068, 1.13, 0.057)
  ball(clock, gold, 0, 0.28, 1.007, 0.216)
  jewel(clock, gold, 0, 3.64, 0, 0.41, 1.13, 0.41)
  // A mossy floating island with a miniature stair and trees.
  box(g, walnut, 0, -0.876, 0, 16.45, 0.72, 5.71)
  box(g, '#346158', 0, -1.235, 0.551, 17.25, 0.596, 8.93)
  box(g, '#26344b', 0, -1.807, 0.551, 16.465, 0.56, 8.391)
  for (let i = 0; i < 5; i++)
    box(
      g,
      i % 2 ? '#995555' : '#af7459',
      0,
      -0.6 - i * 0.132,
      2.84 + i * 0.4,
      3.51 + i * 0.226,
      0.161,
      0.46,
    )
  for (const s of sides) {
    lantern(g, s * 2.71, -0.97, 4.26)
    for (let j = 0; j < 20; j++) {
      const x = s * (3.44 + j * 0.268)
      const z = 3.16 + rng() * 1.09
      ball(g, j % 2 ? '#116256' : '#228359', x, -0.913, z, 1.09, 0.54 + rng(), 1.23)
      ball(g, j % 3 ? cream : '#ff7570', x, -0.66 + rng() * 0.2, z + 0.46, 0.16)
    }
    for (let j = 0; j < 4; j++) {
      const x = s * (8.31 + rng() * 0.632),
        z = j * 1.85 - 2.47,
        h = 2.31 + rng() * 2.47
      for (let k = 0; k < 3; k++)
        cone(
          g,
          ['#0c3b42', '#115752', '#207162'][k],
          x,
          h * 0.21 + k * h * 0.26,
          z,
          2.46 - 0.51 * k,
          h * 0.6,
          2.46 - 0.51 * k,
        )
    }
  }
  box(g, gold, 0, -1.535, 0.55, 17.18, 0.095, 8.87)
  for (let i = -10; i <= 10; i++) {
    const x = i * 0.79
    jewel(g, i % 2 ? '#65c6a8' : gold, x, -1.76, 4.76, 0.24, 0.38, 0.16)
  }
  return {
    g,
    tick(t) {
      hand.rotation.z = -t * 0.2
      for (const { cloud, s, j } of wisps) {
        const f = (j / 7 + t * 0.235) % 1
        cloud.position.x = s * 3.85 + f * (1.1 + 0.36 * Math.sin(t * 1.45 - j))
        cloud.position.y = 15.04 + f * 2.86
        cloud.material.opacity = 0.28 * (1 - f)
        cloud.scale.setScalar(0.64 + 1.66 * f)
      }
      lanterns.forEach((m, i) => (m.material.opacity = 0.65 + 0.33 * Math.sin(i * 1.5 + t * 2.77)))
    },
  }
}
