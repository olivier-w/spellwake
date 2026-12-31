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

const stone = '#f5e3bd',
  shade = '#b78b72',
  jade = '#3c826d'
export function grounds(scene, n, style, miniature = false) {
  const leaf = ['#6eaa76', '#a38dc6', '#db874a'][style]
  const water = ['#58a9c3', '#8e80bd', '#e99a69'][style]
  const gleam = ['#c8f1e8', '#eedffa', '#ffdf9d'][style]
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
    shadow(p, x, 0.027, z, 0.97, 0.89, 0.46)
    drum(p, umber, x, h / 2, z, 0.101, h)
    drum(p, gold, x, 0.09, z, 0.25, 0.18)
    drum(p, gold, x, h, z, 0.36, 0.09)
    light(p, cream, x, h + 0.19, z, 0.3, 0.39, 0.3)
    cone(p, umber, x, h + 0.49, z, 0.56, 0.3)
    for (const side of [-1, 1]) box(p, umber, x + side * 0.15, h + 0.2, z, 0.033, 0.46, 0.033)
    ball(p, gold, x, h + 0.66, z, 0.14)
    glow(p, x, h + 0.2, z, 1.15, '#ffc552', 0.53)
  }
  function tree(p, x, z, pink = false) {
    shadow(p, x, 0.033, z, 3.21, 2.45)
    canopy(p, x, 2.58, z, 1.5, pink)
    drum(p, oak, x, 1, z, 0.36, 2)
    for (const j of [-1, 1]) drum(p, oak, x + j * 0.33, 1.53, z, 0.19, 1.2, 0.19, 0, 0, -j * 0.74)
    for (let j = 0; j < 4; j++)
      ball(
        p,
        jade,
        x + 0.29 * Math.sin(j * 2.4),
        0.13,
        z + 0.29 * Math.cos(j * 2.4),
        0.18,
        0.53,
        0.15,
        0.84,
        j * 2.4,
      )
  }
  function flower(p, x, y, z, color) {
    around(5, 0.108, (u, v) => ball(p, color, x + u, y, z + v, 0.17, 0.12, 0.17))
    ball(p, cream, x, y + 0.06, z, 0.13)
  }
  landscapeBase(g, 0, style, dance)
  // Mark the future pool site with a moon dial.
  if (n && n < 4) {
    const p = part(1)
    const x = 1.28,
      z = 0.64
    hoop(p, gleam, x, 0.062, z, 3.4, 3.4, 0.32, pi / 2)
    hoop(p, gleam, x, 0.062, z, 3, 3, 0.16, pi / 2)
    around(12, 1.85, (u, v, a) => jewel(p, gleam, x + u, 0.09, z + v, 0.19, 0.13, 0.33, 0, a))
    around(16, 0.57, (u, v, a) => drum(p, cream, x + u, 0.093, z + v, 0.18, 0.07, 0.95, 0, a))
  }
  if (!n) {
    around(21, 4.04, (x, z, a, k) => {
      if (k % 4 === 0 || z > 2.94) return
      const h = 0.51 + 0.33 * Math.sin(a * 3) ** 2
      ball(g, k % 3 ? jade : leaf, x, h * 0.29, z, 1.24, h, 0.98)
      if (!(k % 2)) flower(g, x, h * 0.79, z, cream)
    })
    for (const x of [-2.42, 2.42]) lamp(g, x, -1.47, 1.89)
    // A painted plant marker and a butterfly mark the first garden bed.
    const post = group(g, -0.16, 0, -0.85)
    post.rotation.y = -0.26
    shadow(post, 0, 0.033, 0, 3.42, 1.28)
    box(post, oak, 0, 1.12, 0, 0.28, 2.24, 0.27)
    box(post, '#c68c60', 0, 1.87, 0.14, 2.21, 1.52, 0.28)
    box(post, cream, 0, 1.87, 0.249, 2.093, 1.41, 0.161)
    for (const side of [-1, 1]) {
      ball(post, oak, side * 0.83, 1.87, 0.342, 0.091)
      ball(
        post,
        side < 0 ? leaf : jade,
        side * 0.26,
        1.95 + side * 0.071,
        0.346,
        0.717,
        0.348,
        0.053,
        0,
        0,
        side * 0.554,
      )
    }
    box(post, jade, 0, 1.656, 0.344, 0.087, 0.47, 0.043)
    ball(post, jade, 0, 1.414, 0.35, 0.66, 0.142, 0.052)
    for (let j = -2; j <= 2; j++) {
      const h = j % 2 ? 0.62 : 0.417
      ball(post, j % 2 ? jade : leaf, j * 0.58, 0.11, 0.09, 0.864, h, 0.87)
      if (j) flower(post, j * 0.58, 0.12 + h * 0.5, 0.09, j % 2 ? '#e8695c' : cream)
    }
    for (let j = 0; j < 5; j++)
      drum(
        g,
        stone,
        Math.sin(j * 1.1) * 0.35,
        0.047,
        0.43 + j * 0.795,
        1.11,
        0.074,
        0.611,
        0,
        0.17 * Math.cos(j * 1.3),
      )
    const butterfly = group(g)
    ball(butterfly, umber, 0, 0, 0, 0.118, 0.471, 0.117)
    const wings = [-1, 1].map((side) => {
      const wing = group(butterfly)
      ball(wing, '#e7824f', side * 0.181, 0.124, 0, 0.312, 0.438, 0.074, 0, 0, -side * 0.69)
      ball(wing, gold, side * 0.155, -0.134, 0, 0.273, 0.277, 0.074)
      return wing
    })
    dance.push((t) => {
      butterfly.position.set(
        1.23 + 0.36 * Math.cos(t * 1.35),
        3.23 + 0.166 * Math.sin(t * 2),
        -0.76,
      )
      butterfly.rotation.set(-0.47, -0.58, 0.439 * Math.cos(t))
      wings[0].rotation.y = 0.39 + 0.64 * Math.sin(t * 9)
      wings[1].rotation.y = -wings[0].rotation.y
    })
  }
  if (n >= 1) {
    around(24, 4.03, (x, z, a, i) => {
      if (i % 5 === 1 || z > 3.35) return
      const p = part(1),
        h = 0.48 + 0.36 * rng()
      ball(p, i % 2 ? leaf : jade, x, h * 0.21, z, 1.27, h, 1.04, 0, a)
      if (i % 2) flower(p, x, h * 0.72, z, i % 3 ? '#fff1cf' : '#ed7878')
      if (i % 3) {
        for (const k of [-1, 1]) {
          const angle = a - 0.151 + k * 0.088
          ball(
            p,
            i % 2 ? jade : leaf,
            4.14 * Math.sin(angle),
            h * 0.48,
            4.14 * Math.cos(angle),
            0.205,
            0.71,
            0.16,
            0.18,
            a,
            -k * 0.49,
          )
        }
      }
    })
    for (const [x, z, a] of [
      [-1.9, -2.45, -0.2],
      [-1.05, -2.97, 0.12],
      [0.08, -3.03, 0.07],
      [1.11, -2.91, 0.36],
      [1.94, -2.29, 0.84],
    ]) {
      drum(part(1), stone, x, 0.035, z, 0.78, 0.081, 0.53, 0, a)
    }
  }
  // Group scattered decorations for the small prize illustrations.
  if (miniature && n === 2) {
    lamp(latest, -0.36, 0.15, 0.89)
    lamp(latest, 0.36, -0.15, 1.54)
  } else if (n >= 2)
    for (const j of [-1, 1]) {
      lamp(part(2), j * 1.77, 3.55, 1.06)
      lamp(part(2), j * 3.81, -0.2, 1.59)
    }
  if (n >= 3) tree(part(3), -2.67, -1.51)
  if (n >= 4) {
    const p = part(4)
    shadow(p, 1.28, 0.029, 0.64, 5.78, 5.78, 0.92)
    for (const [col, r, y] of [
      [shade, 4.29, 0.15],
      [stone, 4.27, 0.29],
      ['#477985', 3.85, 0.31],
      [water, 3.65, 0.32],
    ]) {
      drum(p, col, 1.28, y, 0.64, r, y === 0.15 ? 0.3 : 0.093, r)
    }
    const pool = surface(p, 10, 1.28, 0.37, 0.64, 3.61, 3.61, true)
    pool.material.transparent = true
    pool.material.opacity = style ? 0.28 : 0.72
    pool.material.depthWrite = false
    around(16, 2, (x, z, a, i) =>
      box(p, i % 3 ? stone : cream, 1.28 + x, 0.345, 0.64 + z, 0.74, 0.11, 0.31, 0, a),
    )
    // Slender ripples leave the water and the koi visible between casts.
    for (let i = 0; i < 2; i++) {
      const ripple = group(p, 1.31, 0.378, 0.61)
      hoop(ripple, gleam, 0, 0, 0, 3.48, 3.48, 0.13, pi / 2)
      dance.push((t, f) => {
        const q = (t * 0.25 + i / 2) % 1
        ripple.scale.setScalar(0.04 + q * 0.86)
        ripple.position.y = 0.352 + 0.047 * Math.sin(q * pi) + f * 0.04
      })
    }
  }
  if (n >= 5)
    for (const [x, z] of [
      [0.15, 1.26],
      [0.58, 1.77],
      ...(miniature && n === 5
        ? []
        : [
            [2.37, -0.2],
            [2.7, 0.34],
          ]),
    ]) {
      drum(part(5), jade, x, 0.428, z, 0.56, 0.045, 0.5)
      flower(part(5), x, 0.52, z, '#f08e9c')
    }
  if (n >= 6)
    for (let i = 0; i < 9; i++) {
      const x = -3.64 + 0.3 * i,
        z = 0.55 + 0.26 * i
      ball(part(6), jade, x, 0.36, z, 0.81, 0.75, 0.83)
      flower(part(6), x, 0.75, z, '#e85e68')
    }
  if (n >= 7)
    for (let j = 0; j < 3; j++)
      box(part(7), stone, 1.22, 0.245 - j * 0.075, 2.86 + j * 0.31, 1.45, 0.18, 0.38)
  if (n >= 8) {
    const shoal = group(part(8), 1.28, 0.46, 0.64)
    around(3, miniature && n === 8 ? 0.56 : 1.01, (x, z, a, i) => {
      ball(shoal, i ? '#ff7236' : cream, x, 0, z, 0.62, 0.16, 0.23, 0, a)
      ball(shoal, i ? cream : '#e86933', x, 0, z, 0.21, 0.18, 0.24, 0, a)
      jewel(
        shoal,
        '#ff9966',
        x - 0.37 * Math.cos(a),
        0,
        z + 0.37 * Math.sin(a),
        0.22,
        0.1,
        0.31,
        0,
        a,
      )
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
    cone(p, '#d8544b', -2.72, 2.36, 0.32, 2.48, 0.86)
    around(10, 1.02, (x, z, a, i) =>
      ball(p, i % 2 ? cream : '#d8544b', x - 2.72, 1.97, z + 0.32, 0.75, 0.35, 0.54, 0, a),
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
    for (const j of miniature && n === 12 ? [1] : [-1, 1])
      for (let i = 0; i < 4; i++) {
        jewel(
          part(12),
          i % 2 ? '#7ac1c5' : '#897eb1',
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
    for (let i = 0; i < (miniature && n === 14 ? 4 : 11); i++)
      drum(
        part(14),
        stone,
        -0.68 + 0.24 * Math.cos(i * 0.64),
        0.089,
        3.86 - i * 0.72,
        0.72,
        0.119,
        0.55,
      )
  if (n >= 15) {
    const p = part(15)
    for (const x of [-1, 1]) {
      drum(p, stone, x, 1.11, -2.87, 0.32, 2.22)
      for (const y of [0.21, 2.15]) drum(p, gold, x, y, -2.87, 0.53, 0.27)
    }
    for (let i = 0; i <= 12; i++) {
      const a = ((i - 6) * pi) / 12
      box(
        p,
        i === 6 ? gold : stone,
        Math.sin(a),
        2.29 + Math.cos(a),
        -2.87,
        0.28,
        0.44,
        0.43,
        0,
        0,
        -a,
      )
    }
  }
  if (n >= 16)
    for (let i = 0; i < 45; i++) {
      const x = -1 - rng() * 1.8,
        z = 2.47 + rng() * 0.59
      cone(part(16), i % 3 ? '#a08ac3' : '#8672a8', x, 0.42, z, 0.16, 0.6 + rng() * 0.69)
    }
  if (n >= 17) {
    const p = part(17)
    for (const x of [-1, 1]) box(p, umber, x * 0.59, 0.25, 3.61, 0.14, 0.5, 0.48)
    for (let i = 0; i < 3; i++) box(p, oak, 0, 0.56, 3.36 + i * 0.22, 1.68, 0.13, 0.19)
    for (let i = 0; i < 2; i++) box(p, gold, 0, 0.8 + i * 0.25, 3.29, 1.68, 0.21, 0.12)
  }
  if (n >= 18)
    for (let i = 0; i < 19; i++) {
      const a = (pi * i) / 18
      ball(
        part(18),
        i % 3 ? leaf : jade,
        (1.03 + (i % 2) * 0.098) * Math.cos(a),
        2.25 + 1.09 * Math.sin(a),
        -2.61,
        0.16,
        0.378,
        0.12,
        0,
        0,
        a + (i % 2 ? 0.94 : -0.94),
      )
    }
  if (n >= 19) {
    const candles = group(part(19))
    const small = miniature && n === 19
    around(small ? 3 : 10, small ? 0.28 : 3.92, (x, z, a, i) => {
      if (z > 2) return
      drum(candles, '#ffdfa2', x, 1.94 + 0.47 * (i % 2), z, 0.15, 0.31)
      light(candles, '#f99233', x, 2.21 + 0.47 * (i % 2), z, 0.09, 0.22, 0.09)
      glow(candles, x, 2.21 + 0.47 * (i % 2), z, 0.72, '#ffb034', 0.58)
    })
    dance.push((t) => (candles.position.y = 0.27 * Math.sin(1.7 * t)))
  }
  if (n >= 20) {
    const p = part(20)
    drum(p, stone, 3, 0.48, -1.41, 1.32, 0.91)
    drum(p, water, 3, 0.96, -1.41, 1.05, 0.052)
    for (const x of [2.41, 3.59]) box(p, oak, x, 1.48, -1.41, 0.12, 1.21, 0.13)
    cone(p, '#617399', 3, 2.39, -1.41, 1.97, 1)
    ball(p, gold, 3, 2.91, -1.41, 0.25)
  }
  if (n >= 21) {
    vase(part(21), stone, 3.86, 0.61, 0.93, 0.44, 1.18)
    jewel(part(21), gold, 3.86, 1.63, 0.93, 0.72, 1.19, 0.72)
    glow(part(21), 3.86, 1.76, 1, 1.5, '#ffbd4f', 0.62)
  }
  if (n >= 22) {
    const flies = group(part(22))
    if (miniature && n === 22) {
      for (const [x, y, scale] of [
        [0, 1, 1],
        [-0.45, 1.37, 0.53],
        [0.38, 0.57, 0.69],
      ]) {
        for (const angle of [0, pi / 2])
          jewel(flies, gold, x, y, 0, 0.24 * scale, 0.94 * scale, 0.18, 0, 0, angle)
        light(flies, cream, x, y, 0.09, 0.14 * scale)
      }
    } else {
      around(35, 3.28, (x, z, a, i) =>
        light(flies, cream, x, 1 + 0.64 * Math.sin(3 * a) + (i % 3) * 0.34, z, 0.086),
      )
    }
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
        gold,
        -0.66 * Math.cos(a),
        2.21 + 0.66 * Math.sin(a),
        -2.32,
        0.29 * (1 - Math.abs(i - 11) / 12),
      )
    }
    glow(part(24), 0, 2.22, -2.32, 1.97, '#ffe868', 0.45)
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
