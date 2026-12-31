import {
  group,
  ball,
  box,
  drum,
  vase,
  cone,
  jewel,
  hoop,
  light,
  shadow,
  glow,
  canopy,
  gold,
  cream,
  oak,
  umber,
  pi,
} from './craft.js'
import { surface } from './surfaces.js'

const sides = [-1, 1],
  ivory = '#f7e0bd',
  copper = '#bf704b',
  pine = '#478774',
  rock = '#50647a'
function motes(p, dance, color, height) {
  const dust = group(p)
  for (let i = 0; i < 26; i++) {
    const r = 1.1 + (i % 7) * 0.36
    light(
      dust,
      color,
      Math.sin(i * 2.4) * r,
      0.55 + ((i % 5) * height) / 4,
      Math.cos(i * 2.4) * r,
      0.035 + 0.019 * (i % 3),
    )
  }
  dance.push((t) => {
    dust.rotation.y = t * 0.18
    dust.position.y = 0.18 * Math.sin(t * 1.8)
  })
}
function stables(p, dance) {
  // A bridle gate with a swinging horseshoe above the entrance.
  const gate = group(p, 0, 0, -0.62)
  shadow(gate, 0, 0.026, 0, 6, 2.7)
  for (const side of sides) {
    const x = side * 1.53
    box(gate, oak, x, 1.26, 0, 0.34, 2.52, 0.38)
    for (const y of [0.24, 2.21]) box(gate, gold, x, y, 0, 0.43, 0.19, 0.45)
    for (const y of [0.48, 1.04]) box(gate, ivory, side * 2.64, y, 0, 2.12, 0.15, 0.15)
    box(gate, oak, side * 3.45, 0.73, 0, 0.28, 1.46, 0.29)
    cone(gate, gold, side * 3.45, 1.62, 0, 0.41, 0.38)
    for (let i = 0; i < 6; i++)
      box(
        gate,
        i % 2 ? '#d85b52' : '#bd5047',
        x * 0.74,
        2.67,
        0.65 - i * 0.26,
        2.44,
        0.18,
        0.28,
        0,
        0,
        -side * 0.29,
      )
    box(gate, gold, x * 0.74, 2.67, 0.84, 2.52, 0.095, 0.1, 0, 0, -side * 0.29)
    light(gate, cream, x, 1.61, 0.28, 0.23, 0.39, 0.23)
    glow(gate, x, 1.6, 0.36, 1.08)
    for (let k = 0; k < 4; k++)
      ball(gate, pine, x + side * (0.42 + k * 0.35), 0.25, 0.33, 0.75, 0.71, 0.73)
  }
  box(gate, umber, 0, 2.31, 0, 4.13, 0.25, 0.38)
  const sign = group(gate, 0, 2.31, 0.41)
  for (let i = 0; i < 15; i++) {
    const a = (i - 7) * 0.321
    ball(sign, gold, 0.49 * Math.sin(a), -0.54 - 0.53 * Math.cos(a), 0, 0.23)
  }
  for (const j of sides) drum(sign, gold, j * 0.38, -0.08, 0, 0.06, 0.22)
  dance.push((t) => (sign.rotation.x = 0.24 * Math.sin(t * 1.7)))
  for (let i = 0; i < 6; i++)
    drum(p, ivory, 0.42 * Math.sin(i * 0.8), 0.038, 3.69 - i * 0.73, 1.07, 0.066, 0.54)
}
function farm(p, dance) {
  for (const sign of sides) {
    const bed = group(p, 1.53 * sign, 0, 0.21)
    bed.rotation.y = -sign * 0.12
    shadow(bed, 0, 0.018, 0, 3.3, 6)
    box(bed, '#703d32', 0, 0.12, 0, 2, 0.25, 4.52)
    for (const j of sides) {
      box(bed, copper, j, 0.18, 0, 0.12, 0.35, 4.84)
      box(bed, copper, 0, 0.18, j * 2.33, 2.14, 0.35, 0.16)
    }
    for (let i = 0; i < 7; i++) {
      const z = i * 0.63 - 1.91
      ball(bed, '#a65932', 0, 0.25, z, 1.9, 0.35, 0.61)
      for (const x of [-0.58, 0, 0.58]) {
        for (const j of sides)
          ball(
            bed,
            j < 0 ? '#9bc16f' : '#569a70',
            x + j * 0.1,
            0.49,
            z,
            0.21,
            0.45,
            0.16,
            0.23,
            0,
            -j * 0.88,
          )
      }
    }
  }
  const tool = group(p, 0.04, 0.02, 1.39)
  tool.rotation.z = -0.21
  box(tool, '#adc7dd', 0, 0.3, 0, 0.55, 0.69, 0.11)
  drum(tool, copper, 0, 1.16, 0, 0.125, 1.39)
  hoop(tool, umber, 0, 1.98, 0, 0.53, 0.47, 1.25)
  const vane = group(p, 0, 0, -2.8)
  drum(vane, oak, 0, 1.23, 0, 0.2, 2.46)
  const wheel = group(vane, 0, 2.24, 0.21)
  for (let i = 0; i < 6; i++) {
    const a = (i * pi) / 3
    box(
      wheel,
      i % 2 ? cream : '#db6049',
      Math.sin(a) * 0.55,
      Math.cos(a) * 0.55,
      0,
      0.33,
      1,
      0.08,
      0,
      0.3,
      -a,
    )
  }
  ball(wheel, gold, 0, 0, 0.1, 0.38)
  dance.push((t) => (wheel.rotation.z = t * 1.17))
}
function orchard(p, dance) {
  for (let i = 0; i < 5; i++) {
    const sapling = group(p, Math.sin(i * 1.31) * 2.46, 0, -Math.cos(i * 1.31) * 2.21)
    const h = 1.32 + 0.62 * Math.cos(i * 1.31)
    shadow(sapling, 0, 0.02, 0, 2.5, 1.9)
    vase(sapling, copper, 0, 0.32, 0, 0.91, 0.66)
    drum(sapling, gold, 0, 0.59, 0, 1, 0.13)
    drum(sapling, umber, 0, 0.65, 0, 0.88, 0.06)
    drum(sapling, oak, 0, 0.59 + h / 2, 0, 0.14, h)
    for (const j of sides) {
      drum(sapling, oak, j * 0.22, h + 0.31, 0, 0.078, 0.77, 0.075, 0, 0, -0.82 * j)
      ball(sapling, pine, j * 0.43, h + 0.51, 0, 0.82, 0.32, 0.42, 0, 0, 0.4 * j)
    }
    canopy(sapling, 0, h + 0.83, 0, 0.86, true)
    ball(sapling, '#ffa5b9', 0, h + 0.87, 0, 1.36, 1.16, 1.26)
  }
  for (let i = 0; i < 28; i++)
    ball(
      p,
      i % 2 ? '#ffbac5' : '#fff0d5',
      2.44 * Math.sin(i * 1.4),
      0.04,
      2.81 * Math.cos(i * 3),
      0.18,
      0.055,
      0.11,
      0,
      i,
    )
  const petals = group(p)
  for (let i = 0; i < 19; i++)
    ball(
      petals,
      '#ffd8e1',
      Math.cos(i * 7) * 2.7,
      1.6 + 1.34 * Math.cos(i * 2),
      Math.sin(i * 5) * 2,
      0.154,
      0.05,
      0.1,
      i * 0.45,
      0,
      i,
    )
  dance.push((t) => {
    petals.rotation.y = -t * 0.38
    petals.position.y = 0.2 * Math.cos(t * 2)
  })
}
function harbor(p, dance) {
  for (let k = 0; k < 9; k++) {
    const x = -3.25 + 0.56 * k,
      z = -1.58 + 0.91 * Math.sin(k * 0.48)
    ball(p, k % 2 ? rock : '#80748a', x, 0.17, z, 0.99, 0.61, 0.81)
  }
  const buoy = group(p, 1.28, 0, 1.18)
  for (let j = 0; j < 4; j++)
    drum(buoy, j % 2 ? ivory : '#de584d', 0, 0.185 + j * 0.27, 0, 1.15 - j * 0.24, 0.28)
  hoop(buoy, gold, 0, 0.19, 0, 1.4, 1.4, 1, pi / 2)
  light(buoy, cream, 0, 1.19, 0, 0.24, 0.32, 0.24)
  glow(buoy, 0, 1.23, 0, 1.23)
  for (let j = 0; j < 2; j++)
    hoop(buoy, '#bbfcff', 0, 0.078, 0, 1.98 + j * 0.63, 1.98 + j * 0.63, 0.32, pi / 2)
  dance.push((t) => {
    buoy.rotation.z = 0.086 * Math.sin(t * 2)
    buoy.position.y = 0.031 * Math.cos(t * 3)
  })
  const anchor = group(p, -1.35, 0.32, -1.7)
  anchor.rotation.z = -0.28
  hoop(anchor, gold, 0, 1.72, 0, 0.69, 0.69, 1.2)
  drum(anchor, rock, 0, 0.89, 0, 0.2, 1.64)
  box(anchor, gold, 0, 1.25, 0, 1.4, 0.14, 0.16)
  for (const j of sides) {
    box(anchor, rock, j * 0.44, 0.37, 0, 1, 0.19, 0.23, 0, 0, 0.48 * j)
    cone(anchor, gold, j * 0.89, 0.75, 0, 0.42, 0.48)
  }
}
function pasture(p, dance) {
  for (let i = -1; i <= 1; i++) {
    const x = 2.16 * i,
      z = 0.3 - 0.38 * i
    drum(p, '#4c997c', x, 0.075, z, 3.36, 0.13, 1.94)
    surface(p, 10, x, 0.15 + 0.004 * i, z, 3.22, 1.74, true)
    for (const j of sides)
      for (let k = 0; k < 4; k++)
        ball(
          p,
          k % 2 ? '#a5a6a3' : '#6c7281',
          x + 0.49 * k - 0.69,
          0.17,
          z + 0.84 * j,
          0.58,
          0.34,
          0.52,
        )
  }
  for (let j = -5; j <= 5; j++)
    box(p, j % 2 ? copper : oak, 0, 0.54 - 0.012 * j * j, j * 0.32 + 0.24, 1.73, 0.18, 0.28)
  for (const j of sides) {
    for (const k of sides) {
      drum(p, oak, j * 0.82, 0.62, 0.23 + k * 1.47, 0.18, 1.25)
      ball(p, gold, j * 0.82, 1.26, 0.23 + k * 1.47, 0.26)
    }
    box(p, ivory, j * 0.82, 1.07, 0.23, 0.11, 0.13, 3.09)
    ball(p, '#74a777', 1.69 * j, 0.16, -2.11, 3.23, 1.21, 2.54)
    for (let i = 0; i < 12; i++)
      ball(
        p,
        i % 3 ? ivory : gold,
        j * (1.69 + 0.98 * Math.sin(i * 1.27)),
        0.67,
        -2.11 + 0.52 * Math.cos(i * 2),
        0.15,
      )
  }
  motes(p, dance, cream, 1.38)
}
function forge(p, dance) {
  for (let i = 0; i < 13; i++) {
    const a = (i - 6) * 0.29,
      h = 1.2 + 0.76 * Math.cos(i * 2)
    const x = 2.94 * Math.sin(a),
      z = -2.78 * Math.cos(a)
    drum(p, rock, x, h / 2, z, 0.93, h)
    drum(p, '#ed7531', x, h + 0.03, z, 0.91, 0.08)
    cone(p, umber, x, h + 0.46, z, 0.9, 0.78)
  }
  for (let i = 0; i < 3; i++)
    drum(p, i === 1 ? gold : rock, 0, 0.17 + i * 0.25, 0.65, 3.6 - 0.6 * i, 0.3)
  vase(p, umber, 0, 1.07, 0.65, 2.26, 0.83)
  drum(p, gold, 0, 1.42, 0.65, 2.34, 0.17)
  const coals = group(p, 0, 1.49, 0.65)
  for (let i = 0; i < 13; i++) {
    const r = 0.82 - i * 0.06
    jewel(
      coals,
      i % 2 ? '#ff743b' : '#ffcb37',
      Math.sin(i * 2.4) * r,
      0.22,
      Math.cos(i * 2.4) * r,
      0.49,
      2.42 - r * 2,
      0.46,
      0,
      0,
      -0.27 * Math.sin(i),
    )
  }
  glow(coals, 0, 0.62, 0.19, 3.5, '#ff5012', 0.92)
  dance.push((t) => (coals.scale.y = 1 + 0.11 * Math.sin(t * 6) + 0.06 * Math.cos(t * 13)))
  motes(p, dance, '#ffb049', 2.77)
}
function court(p, dance) {
  for (const j of sides)
    for (const k of sides) {
      const x = 2.32 * j,
        z = 1.92 * k,
        h = 2.36 - k * 0.87
      drum(p, ivory, x, h / 2, z, 0.66, h)
      for (const y of [0.24, h - 0.25]) drum(p, gold, x, y, z, 0.78, 0.18)
      for (const y of [0.11, h]) box(p, ivory, x, y, z, 0.92, 0.22, 0.92)
      jewel(p, '#927aba', x, h + 0.52, z, 0.51, 0.86)
    }
  for (let j = 0; j < 4; j++)
    drum(p, j % 2 ? gold : ivory, 0, 0.11 + j * 0.2, 0, 3.9 - j * 0.42, 0.21)
  drum(p, '#534c73', 0, 0.85, 0, 2.41, 0.1)
  const crown = group(p, 0, 1.61, 0)
  drum(crown, gold, 0, 0, 0, 1.87, 0.38)
  for (let i = 0; i < 10; i++) {
    const a = (i * pi) / 5,
      x = Math.sin(a) * 0.81,
      z = Math.cos(a) * 0.81
    cone(crown, gold, x, 0.46, z, 0.57, i % 2 ? 0.77 : 1.3)
    ball(crown, i % 2 ? cream : '#ff6266', x * 1.15, 0, z * 1.15, 0.23)
  }
  glow(crown, 0, 0.57, 0, 3.4, '#ffbd66', 0.46)
  dance.push((t) => {
    crown.rotation.y = t * 0.4
    crown.position.y = 1.54 + 0.145 * Math.sin(t * 2)
  })
}
const scenes = [null, stables, farm, orchard, harbor, pasture, forge, court]
export function emptyPlot(p, area, dance) {
  scenes[area](p, dance)
}
