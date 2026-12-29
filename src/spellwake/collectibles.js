import {
  cushion,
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
  gold,
  cream,
  oak,
  umber,
  walnut,
} from './craft.js'
import { textile, dyes } from './interior.js'
import { towerOf } from './manor.js'

export const anchors = [
  [-2.14, 0.035, 0.64],
  [0, 3.05, -2.18],
  [2.46, 1.38, -0.52],
  [0, 0.029, 1.04],
]

export function furniture(parent, id) {
  const slot = id % 4,
    t = towerOf(id)
  const [hi, mid, lo] = dyes[t]
  const g = group(parent, ...anchors[slot])
  g.userData.slot = slot
  if (slot === 0) {
    g.rotation.y = 0.33
    shadow(g, 0, 0.01, 0, 3, 2.25)
    for (const x of [-0.68, 0.68])
      for (const z of [-0.56, 0.56]) {
        vase(g, walnut, x, 0.24, z, 0.19, 0.44, 0.19)
        ball(g, gold, x, 0.11, z, 0.18)
      }
    box(g, lo, 0, 0.47, 0, 1.82, 0.24, 1.56)
    box(g, gold, 0, 0.4, 0, 1.86, 0.055, 1.58)
    cushion(g, mid, 0, 0.718, 0, 1.84, 0.52, 1.66)
    cushion(g, gold, 0, 0.639, 0.004, 1.85, 0.046, 1.675)
    ball(g, lo, 0, 1.39, -0.62, 1.98, 2.06, 0.54)
    for (let i = -2; i <= 2; i++) {
      const x = i * 0.35
      const h = [
        1.91 - i * i * 0.06,
        2.03 - i * i * 0.12,
        2.17 - i * i * 0.19,
        1.8 - Math.abs(i) * 0.06,
        2.2 - Math.abs(i) * 0.18,
      ][t]
      if (t === 3) ball(g, hi, x, h, -0.54, 0.74, 0.92, 0.52)
      else {
        ball(g, mid, x, 1.45, -0.48, t === 2 ? 0.62 : 0.54, h * 1.04, 0.56, 0, 0, -i * 0.073)
        if (t === 4 || t === 0) jewel(g, gold, x, h + 0.43, -0.49, 0.16, t === 4 ? 0.61 : 0.24, 0.17)
      }
      if (t !== 1) ball(g, hi, x, 1.44 + (i % 2) * 0.15, -0.19, 0.087)
    }
    for (const side of [-1, 1]) {
      const x = 0.84 * side
      box(g, lo, x, 0.79, 0.02, 0.33, 0.64, 1.45)
      drum(g, mid, x, 1.09, 0.06, 0.46, 1.49, 0.46, pi / 2)
      ball(g, gold, x, 1.09, 0.8, 0.46, 0.46, 0.15)
      ball(g, mid, x, 1.09, 0.87, 0.35, 0.35, 0.1)
      ball(g, hi, x, 1.09, 0.935, 0.1)
    }
    cushion(g, '#ffefc7', -0.17, 1.29, -0.012, 0.81, 0.75, 0.38, -0.17, 0.19, 0.25)
    jewel(g, gold, -0.16, 1.3, 0.21, 0.22, 0.3, 0.075)
    for (const side of [-1, 1]) {
      for (let i = 0; i < 8; i++)
        ball(
          g,
          gold,
          side * 0.84 + 0.187 * Math.cos((i * pi) / 4),
          1.09 + 0.187 * Math.sin((i * pi) / 4),
          0.881,
          0.046,
        )
      for (let j = 0; j < 4; j++) ball(g, gold, side * (0.11 + j * 0.18), 0.476, 0.789, 0.049)
    }
    if (t === 1 || t === 2) {
      for (let j = -3; j <= 3; j++) {
        const a = j * 0.32
        const x = Math.sin(a) * 0.91
        ball(
          g,
          t === 1 ? '#50d9e0' : '#66b831',
          x,
          1.98 + 0.235 * Math.cos(a * 2),
          -0.422,
          0.48,
          0.88,
          0.275,
          0,
          0,
          -a,
        )
        ball(g, t === 1 ? cream : gold, x, 2.31 + 0.235 * Math.cos(a * 2), -0.344, 0.086)
      }
    }
    if (t === 0 || t === 4) {
      for (let j = -4; j <= 4; j++) {
        const a = j * 0.29
        const x = Math.sin(a) * 0.93,
          y = 1.72 + Math.cos(a) * 0.76
        ball(g, gold, x, y, -0.54, 0.34, 0.16, 0.22, 0, 0, -a)
        if (t === 4 || !(j % 2))
          jewel(
            g,
            t === 0 ? gold : hi,
            x * 1.1,
            y + 0.2,
            -0.55,
            0.19,
            t === 4 ? 0.64 : 0.35,
            0.19,
            0,
            0,
            -a,
          )
      }
      jewel(g, lo, 0, 2.58, -0.395, 0.18, 0.27, 0.12)
    }
  }
  if (slot === 1) {
    box(g, umber, 0, 0, 0, 2.1, 1.65, 0.16)
    box(g, gold, 0, 0, 0.09, 2.04, 1.59, 0.1)
    decal(g, 'art' + id, () => textile(id), 0, 0, 0.146, 2.04, 1.59)
    for (const s of [-1, 1]) {
      box(g, oak, 0, s * 0.789, 0.167, 2.16, 0.14, 0.14)
      box(g, gold, 0, s * 0.74, 0.24, 2.06, 0.041, 0.04)
      box(g, gold, s * 1.02, 0, 0.17, 0.112, 1.69, 0.136)
      box(g, umber, s * 0.957, 0, 0.201, 0.025, 1.45, 0.049)
      box(g, gold, s * 0.296, 1.054, 0.036, 0.032, 0.779, 0.028, 0, 0, s * 0.881)
    }
    for (const x of [-0.98, 0.98]) for (const y of [-0.76, 0.76]) jewel(g, cream, x, y, 0.19, 0.14)
    jewel(g, gold, 0, 0.89, 0.07, 0.36, 0.36, 0.22)
  }
  if (slot === 2) {
    drum(g, walnut, 0, 0.065, 0, 0.88, 0.13, 0.88)
    drum(g, gold, 0, 0.15, 0, 0.82, 0.08, 0.82)
    const orbit = group(g, 0, 0.81, 0)
    for (let k = 0; k < 7; k++) {
      const a = (k * pi * 2) / 7
      light(orbit, cream, 0.69 * Math.sin(a), 0.43 * Math.sin(a * 3), 0.69 * Math.cos(a), 0.051)
      jewel(g, gold, 0.41 * Math.sin(a), 0.186, 0.41 * Math.cos(a), 0.098, 0.172, 0.089)
    }
    g.userData.tick = (clock, pulse) => {
      orbit.rotation.y = clock * 0.67 + pulse * 2.8
      orbit.position.y = 0.89 + 0.12 * Math.sin(2 * clock) + pulse * 0.37
    }
    if (t === 0) {
      hoop(g, gold, 0.462, 0.518, 0, 0.44, 0.525, 0.61)
      ball(g, gold, -0.471, 0.618, 0, 0.184, 0.638, 0.173, 0, 0, 0.448)
      ball(g, gold, -0.611, 0.887, 0, 0.27, 0.19, 0.196)
      cone(g, cream, -0.775, 0.88, 0, 0.124, 0.206, 0.12, 0, 0, pi / 2)
      ball(g, umber, -0.628, 0.91, 0.093, 0.066)
      for (let j = 0; j < 3; j++)
        ball(g, '#c23c22', -0.453 + j * 0.111, 0.392, 0.219, 0.146, 0.42, 0.153, 0, 0, 0.55)
      vase(g, gold, 0, 0.32, 0, 0.97, 0.3, 0.97)
      for (let i = -1; i <= 1; i++)
        ball(g, i ? '#ff7825' : cream, i * 0.19, 0.76, 0, 0.3, i ? 0.71 : 1.13, 0.33, 0, 0, -i * 0.24)
    } else if (t === 1) {
      ball(g, mid, 0, 0.73, 0, 1.09)
      hoop(g, gold, 0, 0.73, 0, 1.31, 1.31, 1.31, 1.25, 0, 0.27)
      light(g, cream, -0.23, 1.02, 0.39, 0.19)
      jewel(g, gold, 0.561, 0.823, 0.216, 0.19, 0.331, 0.125)
      ball(g, hi, 0.18, 0.55, 0.48, 0.16)
    } else if (t === 2) {
      vase(g, '#ffb853', 0, 0.54, 0, 0.84, 0.76, 0.81)
      for (let i = -2; i <= 2; i++)
        ball(g, i % 2 ? hi : mid, i * 0.16, 1.12, 0, 0.26, 0.78, 0.28, 0.18 * i, 0, -i * 0.59)
      for (const x of [-0.15, 0.15]) ball(g, umber, x, 0.59, 0.355, 0.115)
      ball(g, umber, 0, 0.42, 0.36, 0.066, 0.13, 0.05)
    } else if (t === 3) {
      for (const x of [-1, 0, 1])
        jewel(g, x ? mid : hi, 0.24 * x, 0.71, 0, 0.45, x ? 0.94 : 1.47, 0.48, 0, 0.3, -x * 0.29)
    } else {
      drum(g, gold, 0, 0.48, 0, 0.13, 0.66, 0.13)
      hoop(g, gold, 0, 0.91, 0, 1.1)
      light(g, '#ffb52c', 0, 0.91, 0, 0.72)
      for (let i = 0; i < 12; i++)
        jewel(
          g,
          cream,
          0.57 * Math.sin((i * pi) / 6),
          0.91 + 0.57 * Math.cos((i * pi) / 6),
          0,
          0.14,
          0.38,
          0.14,
          0,
          0,
          (-i * pi) / 6,
        )
    }
    glow(g, 0, 0.9, 0.11, 2.6, hi, 0.48)
  }
  if (slot === 3) {
    shadow(g, 0, -0.006, 0, 6.6, 3.45)
    box(g, lo, 0, 0, 0, 5.94, 0.04, 2.82)
    for (const side of [-1, 1]) {
      for (let i = 0; i < 27; i++)
        box(g, cream, side * 3.026, 0, i * 0.1 - 1.3, 0.24, 0.018, 0.043, 0, 0.09 * Math.cos(i))
      box(g, gold, 0, 0.024, side * 1.414, 6, 0.01, 0.043)
    }
    decal(g, 'rug' + id, () => textile(id), 0, 0.025, 0, 6.03, 2.85, true)
  }
  return g
}

export function kitten(parent, i, x, y, z) {
  const g = group(parent, x, y, z)
  g.userData.cat = i
  const fur = ['#503160', '#f7be70', '#afbfff', '#ef7632'][i]
  const stripe = ['#301946', '#954733', '#6956ad', '#a73025'][i]
  const milk = i === 0 ? '#ead5ff' : '#fff1cc',
    ink = '#190e25'
  const body = group(g)
  const head = group(body, 0, 0.85, 0.07)
  const eyes = group(head, 0, -0.014, 0)
  const tail = []
  const shade = shadow(g, 0, 0.015, 0, 1.65, 1.03)
  ball(body, fur, 0, 0.43, 0, 0.88, 0.86, 0.77)
  ball(body, milk, 0, 0.36, 0.251, 0.61, 0.65, 0.32)
  for (const side of [-1, 1]) {
    ball(body, fur, side * 0.29, 0.24, 0.06, 0.36, 0.42, 0.48)
    ball(body, milk, side * 0.19, 0.12, 0.32, 0.29, 0.22, 0.32)
    cone(head, fur, side * 0.39, 0.38, 0.018, 0.52, 0.66, 0.44, 0, 0, -side * 0.31)
    cone(head, '#f6818b', side * 0.41, 0.39, 0.11, 0.31, 0.44, 0.31, 0, 0, -side * 0.31)
    ball(
      eyes,
      ['#ad62f8', '#94c826', '#238ce7', '#88cb45'][i],
      side * 0.226,
      0,
      0.419,
      0.224,
      0.26,
      0.123,
    )
    ball(eyes, ink, side * 0.226, 0.016, 0.447, 0.17, 0.214, 0.095)
    light(eyes, '#fffbea', side * 0.226 - 0.029, 0.053, 0.492, 0.068)
    light(eyes, cream, side * 0.226 + 0.046, -0.024, 0.49, 0.031)
    ball(head, '#ff9281', side * 0.34, -0.124, 0.357, 0.135, 0.064, 0.056)
    ball(head, milk, side * 0.071, -0.119, 0.44, 0.189, 0.145, 0.072)
    for (let j = 0; j < 2; j++)
      box(
        head,
        milk,
        side * 0.48,
        -0.135 - j * 0.089,
        0.306,
        0.29,
        0.018,
        0.02,
        0,
        0,
        -side * (j - 0.3) * 0.28,
      )
  }
  ball(head, fur, 0, 0, 0, 1.21, 0.984, 0.956)
  for (const k of [-1, 0, 1]) ball(head, stripe, 0.118 * k, 0.36, 0.299, 0.074, 0.22, 0.078, 0.81, 0, 0)
  ball(head, '#ff8391', 0, -0.077, 0.487, 0.116, 0.074, 0.058)
  drum(body, '#c44153', 0, 0.573, 0, 0.84, 0.148, 0.793)
  ball(body, gold, 0, 0.48, 0.411, 0.195)
  light(body, cream, -0.03, 0.51, 0.488, 0.052)
  for (let j = 0; j < 10; j++) {
    const part = group(body)
    ball(part, j > 7 ? milk : j % 4 === 2 ? stripe : fur, 0, 0, 0, 0.19)
    tail.push(part)
  }
  let petStart = -10
  let path = null
  const origin = { x, z }
  function walk(time, target) {
    path = { from: g.position.clone(), to: target, start: time }
  }
  function update(time, idle) {
    let bound = 0
    if (path) {
      const k = idle ? Math.max(0, Math.min(1, (time - path.start) / 0.81)) : 1
      const s = k * k * (3 - 2 * k)
      bound = Math.abs(Math.sin(k * 2 * pi))
      g.position.x = path.from.x + (path.to.x - path.from.x) * s
      g.position.z = path.from.z + (path.to.z - path.from.z) * s
      g.rotation.y = Math.sign(path.to.x - path.from.x) * Math.sin(k * pi) * 1.14
      if (k === 1) path = null
    }
    const t = idle ? time + i * 1.57 : 0
    const u = idle ? Math.min(1, Math.max(0, (time - petStart) / 0.7)) : 1
    const jump = u < 0.72 ? Math.sin((u * pi) / 0.72) : 0
    body.position.y = jump * 0.53 + bound * 0.191
    body.scale.y =
      1 +
      0.025 * Math.sin(t * 3) -
      0.14 * Math.max(0, Math.sin(((u - 0.72) * pi) / 0.28)) * (u > 0.72 ? 1 : 0)
    head.rotation.z = 0.065 * Math.sin(t * 1.77) + jump * 0.29
    head.rotation.y = 0.34 * Math.sin(t * 0.87)
    head.position.y = 0.97 + 0.037 * Math.sin(t * 2.41)
    const blink = Math.max(0, 1 - Math.abs((t % 3.74) - 2.4) / 0.111)
    eyes.scale.y = 1 - 0.94 * Math.max(blink, jump)
    let x = 0.265,
      y = 0.24
    tail.forEach((part, k) => {
      const a = -0.42 + k * 0.235 + 0.47 * Math.sin(t * 2.1 + k * 0.26) + jump * 0.47
      x += 0.121 * Math.cos(a)
      y += 0.121 * Math.sin(a)
      part.position.set(x, y, -0.135 + 0.09 * Math.sin(t + k * 0.4))
    })
    shade.material.opacity = 0.82 - 0.4 * jump
  }
  return {
    g,
    head,
    update,
    walk,
    reset() {
      path = null
      g.position.set(origin.x, y, origin.z)
      g.rotation.y = 0
    },
    pet(time) {
      petStart = time
    },
  }
}
