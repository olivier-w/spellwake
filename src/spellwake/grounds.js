import { landscapeBase, surface } from './surfaces.js'
import {
  canopy,
  shadow,
  group,
  box,
  ball,
  cone,
  drum,
  vase,
  hoop,
  jewel,
  light,
  glow,
  pi,
  gold,
  cream,
  oak,
  umber,
} from './craft.js'
import { random } from '../rules.js'

const stone = '#ffe2b6',
  shade = '#aa7592',
  jade = '#27876a'
export function grounds(scene, n, style) {
  const leaf = ['#75be61', '#b878d7', '#f69640'][style]
  const water = ['#27bfe0', '#986cf8', '#ff9870'][style]
  const gleam = ['#9bfeff', '#ffd7ff', '#fff29b'][style]
  const g = group(scene),
    latest = group(g)
  // All pieces of the newest reward drop in together.
  const part = (i) => (n === i ? latest : g)
  const rng = random(193)
  const dance = []
  const around = (count, r, fn) => {
    for (let k = 0; k < count; k++) {
      const a = (k * pi * 2) / count
      fn(r * Math.sin(a), r * Math.cos(a), a, k)
    }
  }
  function lamp(p, x, z, h) {
    drum(p, umber, x, h / 2, z, 0.085, h)
    drum(p, gold, x, 0.09, z, 0.25, 0.18)
    drum(p, gold, x, h, z, 0.36, 0.09)
    light(p, cream, x, h + 0.19, z, 0.3, 0.39, 0.3)
    cone(p, oak, x, h + 0.49, z, 0.48, 0.3)
    for (const side of [-1, 1]) box(p, gold, x + side * 0.15, h + 0.2, z, 0.033, 0.46, 0.033)
    jewel(p, gold, x, h + 0.66, z, 0.14, 0.25)
    glow(p, x, h + 0.2, z, 1.15, '#ffc552', 0.53)
  }
  function tree(p, x, z, pink = false) {
    shadow(p, x, 0.033, z, 3.21, 2.45)
    canopy(p, x, 2.58, z, 1.5, pink)
    drum(p, oak, x, 1, z, 0.36, 2)
    for (const j of [-1, 1]) drum(p, oak, x + j * 0.33, 1.53, z, 0.19, 1.2, 0.19, 0, 0, -j * 0.74)
    around(8, 1, (u, v, a, i) => {
      const y = 2.2 + 0.25 * Math.sin(a * 3)
      ball(
        p,
        pink ? (i % 2 ? '#ffbed4' : '#f484a8') : i % 2 ? leaf : jade,
        x + u * 0.81,
        y,
        z + v * 0.74,
        1.44,
        1.24,
        1.23,
      )
      for (let j = 0; j < 3; j++)
        ball(p, pink ? '#ffe2ee' : '#f83d42', x + 1.4 * u, y - 0.3 + j * 0.19, z + 1.32 * v, 0.19)
    })
    ball(p, pink ? '#ffbaca' : leaf, x, 2.82, z, 2.01, 1.42, 1.81)
  }
  function flower(p, x, y, z, color) {
    around(5, 0.108, (u, v) => ball(p, color, x + u, y, z + v, 0.17, 0.12, 0.17))
    ball(p, cream, x, y + 0.06, z, 0.13)
  }
  vase(g, '#422655', 0, -0.76, 0, 9.32, 1.17, 9.32)
  drum(g, gold, 0, -0.4, 0, 9.38, 0.11)
  drum(g, oak, 0, -0.23, 0, 9.55, 0.29)
  drum(g, gold, 0, -0.08, 0, 9.65, 0.08)
  drum(g, n ? '#338363' : '#564468', 0, -0.02, 0, 9.54, 0.08)
  landscapeBase(g, 0, style, dance)
  around(32, 4.44, (x, z, a, i) => {
    box(g, i % 2 ? shade : stone, x, 0.04, z, 0.82, 0.16, 0.43, 0, a)
    if (i % 2) jewel(g, gold, x, -0.78, z, 0.29, 0.62, 0.29)
  })
  // Mark the future pool site with a moon dial.
  if (n < 4) {
    const p = n ? part(1) : g
    const x = n ? 1.28 : 0,
      z = n ? 0.64 : 0
    const rim = n ? gleam : gold
    hoop(p, rim, x, 0.062, z, 3.4, 3.4, 0.32, pi / 2)
    hoop(p, rim, x, 0.062, z, 3, 3, 0.16, pi / 2)
    around(12, 1.85, (u, v, a) => jewel(p, rim, x + u, 0.09, z + v, 0.19, 0.13, 0.33, 0, a))
    if (n) around(16, 0.57, (u, v, a) => drum(p, cream, x + u, 0.093, z + v, 0.18, 0.07, 0.95, 0, a))
  }
  if (!n) {
    around(30, 3.94, (x, z, a, k) => {
      const h = 0.48 + 0.45 * Math.sin(a * 3) ** 2
      ball(g, '#443764', x, h * 0.4, z, 1.03, h, 0.88)
      if (k % 2 === 0) jewel(g, '#b38bdc', x, h, z, 0.22, 0.58, 0.22)
    })
    for (const x of [-2.42, 2.42]) lamp(g, x, -1.47, 1.89)
    hoop(g, gold, 0, 1.93, 0, 2.15, 2.54, 0.92)
    box(g, umber, 0, 1, 0, 3, 1.95, 1.1)
    box(g, gold, 0, 1, 0.57, 2.74, 1.72, 0.08)
    drum(g, umber, 0, 1.21, 0.66, 0.62, 0.1, 0.62, pi / 2)
    box(g, umber, 0, 0.87, 0.66, 0.29, 0.63, 0.1)
    const orbit = group(g, 0, 1.64, 0)
    around(14, 2.21, (x, z, a, i) => {
      jewel(orbit, i % 2 ? gold : '#ab83ff', x, 0, z, 0.16, 0.37)
      light(orbit, cream, x, 0.24, z, 0.09)
    })
    dance.push((t) => {
      orbit.rotation.y = t * 0.36
      orbit.rotation.z = 0.34 * Math.cos(t * 0.98)
    })
  }
  if (n >= 1) {
    around(42, 3.98, (x, z, a, i) => {
      if (z > 3.48) return
      const p = part(1),
        h = 0.25 + 0.43 * rng()
      ball(p, i % 2 ? leaf : '#2d9d66', x, h * 0.45, z, 0.96, h, 0.93)
      flower(p, x, h, z, i % 3 ? '#fff1ad' : '#f97199')
    })
    around(12, 2.95, (x, z, a, k) => {
      if (z < 1.8 || x < 0) drum(part(1), '#abd276', x, 0.03, z, 0.73, 0.05, 0.67)
    })
  }
  if (n >= 2)
    for (const j of [-1, 1]) {
      lamp(part(2), j * 1.77, 3.55, 1.06)
      lamp(part(2), j * 3.81, -0.2, 1.59)
    }
  if (n >= 3) tree(part(3), -2.67, -1.51)
  if (n >= 4) {
    const p = part(4)
    shadow(p, 1.28, 0.029, 0.64, 5.28, 5.17)
    for (const [col, r, y] of [
      [shade, 4.29, 0.15],
      [gold, 4.31, 0.22],
      [stone, 4.27, 0.29],
      ['#156599', 3.85, 0.31],
      [water, 3.65, 0.32],
    ]) {
      drum(p, col, 1.28, y, 0.64, r, y === 0.15 ? 0.3 : 0.093, r)
    }
    const pool = surface(p, 10, 1.28, 0.37, 0.64, 3.61, 3.61, true)
    pool.material.transparent = true
    pool.material.opacity = style ? 0.41 : 0.89
    pool.material.depthWrite = false
    around(24, 2, (x, z, a, i) =>
      box(p, i % 3 ? stone : cream, 1.28 + x, 0.345, 0.64 + z, 0.5, 0.11, 0.29, 0, a),
    )
    for (let i = 0; i < 3; i++) {
      const ripple = group(p, 1.31, 0.378, 0.61)
      hoop(ripple, gleam, 0, 0, 0, 3.48, 3.48, 0.13, pi / 2)
      dance.push((t, f) => {
        const q = (t * 0.34 + i / 3) % 1
        ripple.scale.setScalar(q)
        ripple.position.y = 0.378 + 0.027 * Math.sin(q * pi) + f * 0.04
      })
    }
  }
  if (n >= 5)
    for (const [x, z] of [
      [0.15, 1.26],
      [0.58, 1.77],
      [2.37, -0.2],
      [2.7, 0.34],
    ]) {
      drum(part(5), jade, x, 0.428, z, 0.56, 0.045, 0.5)
      flower(part(5), x, 0.52, z, '#ff94ce')
    }
  if (n >= 6)
    for (let i = 0; i < 9; i++) {
      const x = -3.64 + 0.3 * i,
        z = 0.55 + 0.26 * i
      ball(part(6), jade, x, 0.36, z, 0.81, 0.75, 0.83)
      flower(part(6), x, 0.75, z, '#ff456f')
    }
  if (n >= 7)
    for (let j = 0; j < 3; j++)
      box(part(7), stone, 1.22, 0.245 - j * 0.075, 2.86 + j * 0.31, 1.45, 0.18, 0.38)
  if (n >= 8) {
    const shoal = group(part(8), 1.28, 0.46, 0.64)
    around(3, 1.01, (x, z, a, i) => {
      ball(shoal, i ? '#ff7236' : cream, x, 0, z, 0.62, 0.16, 0.23, 0, a)
      ball(shoal, i ? cream : '#e86933', x, 0, z, 0.21, 0.18, 0.24, 0, a)
      jewel(shoal, '#ff9966', x - 0.37 * Math.cos(a), 0, z + 0.37 * Math.sin(a), 0.22, 0.1, 0.31, 0, a)
    })
    dance.push((t, f) => {
      shoal.rotation.y = t * 0.59 + f * 0.5
      shoal.position.y = 0.46 + 0.05 * Math.sin(t * 3) + f * 0.43
    })
  }
  if (n >= 9) {
    const p = part(9)
    box(p, oak, -1.64, 0.28, 0.49, 1.11, 0.23, 2.2)
    box(p, cream, -1.64, 0.44, 0.68, 1, 0.16, 1.69)
    box(p, '#fa886b', -1.64, 0.77, -0.28, 1, 0.81, 0.25, -0.34)
    for (const i of [-1, 0, 1]) box(p, '#ef716a', -1.64 + 0.32 * i, 0.53, 0.68, 0.14, 0.035, 1.68)
  }
  if (n >= 10) {
    const p = part(10)
    drum(p, gold, -2.72, 1.14, 0.32, 0.09, 2.3)
    cone(p, '#ff5d61', -2.72, 2.36, 0.32, 2.48, 0.86)
    around(10, 1.02, (x, z, a, i) =>
      ball(p, i % 2 ? cream : '#ff655b', x - 2.72, 1.97, z + 0.32, 0.75, 0.35, 0.54, 0, a),
    )
    jewel(p, gold, -2.72, 2.79, 0.32, 0.29, 0.61)
  }
  if (n >= 11)
    for (const x of [-1.48, 1.48, 2.21]) {
      const h = x === 2.21 ? 2.4 : 3.16
      drum(part(11), oak, x, 0.48, -3, 0.19, 0.96)
      cone(part(11), jade, x, h / 2 + 0.39, -3, 1.22, h)
      cone(part(11), leaf, x, h / 2 + 1, -3, 0.93, h * 0.78)
    }
  if (n >= 12)
    for (const j of [-1, 1])
      for (let i = 0; i < 4; i++) {
        jewel(
          part(12),
          i % 2 ? '#6ce7f4' : '#7277ed',
          j * (3.45 - i * 0.18),
          0.57,
          1.55 + 0.27 * i,
          0.49,
          0.94 + 0.67 * rng(),
          0.43,
          0,
          0,
          j * (i - 2) * 0.23,
        )
      }
  if (n >= 13) {
    const p = part(13)
    vase(p, stone, 1.28, 0.85, 0.64, 0.66, 0.92)
    vase(p, gold, 1.28, 1.36, 0.64, 1.22, 0.24)
    ball(p, water, 1.28, 1.5, 0.64, 1, 0.13, 1)
    const jet = group(p, 1.28, 1.52, 0.64)
    around(6, 1, (x, z, a) => {
      for (let j = 1; j < 12; j++) {
        const q = j / 12
        light(jet, gleam, x * 0.64 * q, 0.75 * Math.sin(q * pi), z * 0.64 * q, 0.083, 0.185, 0.083)
      }
    })
    dance.push((t, f) => {
      jet.scale.y = 1 + 0.16 * Math.sin(t * 3) + f
      jet.rotation.y = t * 0.58
    })
  }

  if (n >= 14)
    for (let i = 0; i < 11; i++)
      drum(part(14), stone, -0.68 + 0.24 * Math.cos(i * 0.64), 0.089, 3.86 - i * 0.72, 0.72, 0.119, 0.55)
  if (n >= 15) {
    const p = part(15)
    for (const x of [-1, 1]) {
      drum(p, stone, x, 1.11, -2.87, 0.32, 2.22)
      for (const y of [0.21, 2.15]) drum(p, gold, x, y, -2.87, 0.53, 0.27)
    }
    for (let i = 0; i <= 12; i++) {
      const a = ((i - 6) * pi) / 12
      box(p, i === 6 ? gold : stone, Math.sin(a), 2.29 + Math.cos(a), -2.87, 0.28, 0.44, 0.43, 0, 0, -a)
    }
    hoop(p, gold, 0, 2.32, -2.87, 1.94, 1.94, 0.53)
  }
  if (n >= 16)
    for (let i = 0; i < 45; i++) {
      const x = -1 - rng() * 1.8,
        z = 2.47 + rng() * 0.59
      cone(part(16), i % 3 ? '#bd92ff' : '#9539b8', x, 0.42, z, 0.16, 0.6 + rng() * 0.69)
    }
  if (n >= 17) {
    const p = part(17)
    for (const x of [-1, 1]) box(p, umber, x * 0.59, 0.25, 3.61, 0.14, 0.5, 0.48)
    for (let i = 0; i < 3; i++) box(p, oak, 0, 0.56, 3.36 + i * 0.22, 1.68, 0.13, 0.19)
    for (let i = 0; i < 2; i++) box(p, gold, 0, 0.8 + i * 0.25, 3.29, 1.68, 0.21, 0.12)
  }
  if (n >= 18)
    for (let i = 0; i < 40; i++) {
      const a = (pi * i) / 39
      ball(
        part(18),
        i % 3 ? leaf : jade,
        1.19 * Math.cos(a),
        2.25 + 1.09 * Math.sin(a),
        -2.61,
        0.23,
        0.35,
        0.23,
        0,
        0,
        a,
      )
    }
  if (n >= 19) {
    const candles = group(part(19))
    around(10, 3.92, (x, z, a, i) => {
      if (z > 2) return
      drum(candles, cream, x, 1.94 + 0.47 * (i % 2), z, 0.15, 0.31)
      light(candles, '#ffe480', x, 2.21 + 0.47 * (i % 2), z, 0.09, 0.22, 0.09)
      glow(candles, x, 2.21 + 0.47 * (i % 2), z, 0.72, '#ffb034', 0.58)
    })
    dance.push((t) => (candles.position.y = 0.27 * Math.sin(1.7 * t)))
  }
  if (n >= 20) {
    const p = part(20)
    drum(p, stone, 3, 0.48, -1.41, 1.32, 0.91)
    drum(p, water, 3, 0.96, -1.41, 1.05, 0.052)
    for (const x of [2.41, 3.59]) box(p, oak, x, 1.48, -1.41, 0.12, 1.21, 0.13)
    cone(p, '#95549b', 3, 2.39, -1.41, 1.97, 1)
    ball(p, gold, 3, 2.91, -1.41, 0.25)
  }
  if (n >= 21) {
    vase(part(21), stone, 3.86, 0.61, 0.93, 0.44, 1.18)
    jewel(part(21), gold, 3.86, 1.63, 0.93, 0.72, 1.19, 0.72)
    glow(part(21), 3.86, 1.76, 1, 1.5, '#ffbd4f', 0.62)
  }
  if (n >= 22) {
    const flies = group(part(22))
    around(35, 3.28, (x, z, a, i) =>
      light(flies, cream, x, 1 + 0.64 * Math.sin(3 * a) + (i % 3) * 0.34, z, 0.086),
    )
    dance.push((t) => {
      flies.rotation.y = t * 0.29
      flies.position.y = 0.23 * Math.cos(t * 2)
    })
  }
  if (n >= 23) tree(part(23), 2.64, -2.53, true)
  if (n >= 24) {
    for (let i = 0; i < 23; i++) {
      const a = (i - 11) * 0.208
      light(
        part(24),
        cream,
        -0.66 * Math.cos(a),
        2.21 + 0.66 * Math.sin(a),
        -2.32,
        0.29 * (1 - Math.abs(i - 11) / 12),
      )
    }
    glow(part(24), 0, 2.22, -2.32, 2.84, '#ffe868', 0.45)
  }
  if (n >= 25) {
    const crown = group(part(25), 0, 4.4, -2.85)
    hoop(crown, gold, 0, 0, 0, 1.92, 1.92, 0.76, pi / 2)
    around(7, 0.9, (x, z) => {
      jewel(crown, gold, x, 0.18, z, 0.39, 0.61)
      light(crown, cream, x, 0.54, z, 0.12)
    })
    dance.push((t) => {
      crown.rotation.y = t * 0.63
      crown.position.y = 4.25 + 0.125 * Math.sin(2 * t)
    })
  }
  return {
    g,
    latest,
    n,
    style,
    update(t, f, arrival) {
      latest.position.y = arrival * 2.3
      for (const move of dance) move(t, f)
    },
  }
}
