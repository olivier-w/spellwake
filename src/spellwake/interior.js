import { circle, gradient, haze, poly } from '../landscape.js'

import { towerOf } from './manor.js'

const gold = '#ffce70',
  cream = '#fff4c3',
  brass = '#a75a35',
  dark = '#30182e'
export const dyes = [
  ['#ffad71', '#ce3849', '#6d1532'],
  ['#affffc', '#2aaacb', '#204582'],
  ['#d8fa77', '#43ab68', '#135448'],
  ['#c6d6ff', '#7764d5', '#37296b'],
  ['#fff99d', '#ff9f26', '#b33e3f'],
]
function studio(w, h, scale = 2) {
  const canvas = document.createElement('canvas')
  canvas.width = w * scale
  canvas.height = h * scale
  const c = canvas.getContext('2d')
  c.scale(scale, scale)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const dot = (x, y, r, col) => circle(c, x, y, r, col)
  const box = (x, y, w, h, col, r = 0) => {
    c.fillStyle = col
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  const oval = (x, y, rx, ry, col, angle = 0) => {
    c.beginPath()
    c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2)
    c.fillStyle = col
    c.fill()
  }
  const path = (d, col, edge = dark, width = 0) => {
    const p = new Path2D(d)
    if (col) {
      c.fillStyle = col
      c.fill(p)
    }
    if (width) {
      c.strokeStyle = edge
      c.lineWidth = width
      c.stroke(p)
    }
  }
  function stamp(x, y, s, paint, angle = 0) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(s, s)
    paint()
    c.restore()
  }
  function star(x, y, r, col = cream) {
    stamp(x, y, r, () => path('M0 -1Q.1 -.08 .8 0Q.1 .1 0 1Q-.1 .1 -.8 0Q-.1 -.08 0 -1', col))
  }
  const grad = (a, b, ...colors) => gradient(c, a, b, ...colors)
  const glow = (x, y, r, col) => haze(c, x, y, r, col)
  function landscape(t) {
    const [light, base, shade] = dyes[t]
    box(-50, -36, 100, 72, grad(-36, 32, shade, base, light))
    glow(-16, -10, 31, light + 'cc')
    dot(-16, -10, 10, cream)
    if (t === 1) dot(-12, -14, 9, shade)
    for (let i = 0; i < 9; i++) star(((i * 37) % 91) - 45, -28 + ((i * 47) % 22), 1 + (i % 3))
    path('M-50 9L-29 -4 -8 11 14 -15 35 3 50 -5V36H-50Z', shade)
    path('M1 -1L14 -15 25 -4 15 -8 12 -4 8 -6Z', light)
    if (t === 2)
      for (let i = 0; i < 7; i++)
        stamp(-51 + i * 17, 19, 0.7 + (i % 3) * 0.34, () => path('M-13 0L0 -28 13 0', dark))
    if (t === 3) path('M13 -36L-1 -14 9 -16 -6 10 26 -21 16 -18 31 -36Z', cream)
    box(-50, 15, 100, 21, base)
    for (let i = 0; i < 5; i++) box(-23 + (i % 2) * 5, 16 + 3 * i, 15 - i, 1.5, light)
    path('M-50 13Q-27 18 -28 24Q-1 35 50 18V36H-50Z', shade)
  }
  function furnishing(id) {
    const t = towerOf(id)
    const [light, base, shade] = dyes[t]
    const silk = grad(-59, 42, light, base, shade)
    if (id % 4 === 0) {
      for (const x of [-39, 31]) box(x, 30, 9, 30, brass, 4)
      for (const x of [-39, 31]) box(x, 53, 9, 6, gold, 3)
      const back = [
        'M-45 11L-51 -40Q-38 -37 -35 -53Q0 -77 35 -53Q38 -37 51 -40L45 11Z',
        'M-44 18Q-77 -38 -44 -34Q-34 -64 -19 -48Q0 -78 19 -48Q34 -64 44 -34Q77 -38 44 18Z',
        'M-38 17Q-63 -27 0 -67Q63 -27 38 17Z',
        'M-43 15Q-72 -29 -39 -31Q-29 -70 4 -49Q40 -61 40 -24Q72 -19 43 15Z',
        'M-44 18L-52 -54L-23 -38L0 -69L23 -38L52 -54L44 18Z',
      ][t]
      path(back, silk, dark, 8)
      path(back, silk, gold, 4)
      if (t === 1 || t === 2) {
        for (let i = -2; i < 3; i++)
          path('M0 14Q' + i * 16 + ' -18 ' + i * 19 + ' ' + (-49 + Math.abs(i) * 10), null, light, 2)
      } else
        for (let j = 0; j < 3; j++) for (let i = -1; i <= 1; i++) dot(i * 22, -31 + j * 15, 2.8, gold)
      box(-47, 8, 94, 36, dark, 14)
      box(-46, 7, 92, 32, shade, 13)
      box(-41, 8, 82, 16, grad(7, 24, light, base), 9)
      box(-35, 30, 70, 3, gold, 2)
      for (const x of [-48, 48]) {
        box(x - 12, -4, 24, 45, shade, 11)
        box(x - 9, -4, 18, 40, base, 10)
        dot(x, -3, 14, shade)
        dot(x, -4, 12, gold)
        dot(x, -4, 9, base)
        dot(x - 3, -8, 4, light)
      }
      star(0, -13, 12, cream)
    } else if (id % 4 === 1) {
      box(-60, -46, 120, 95, dark, 7)
      box(-59, -46, 118, 90, grad(-46, 44, cream, gold, brass, gold), 5)
      box(-53, -40, 106, 80, brass, 3)
      landscape(t)
      for (const x of [-54, 54]) for (const y of [-40, 40]) star(x, y, 7)
    } else if (id % 4 === 2) {
      glow(0, -4, 72, light + 'a0')
      oval(0, 46, 33, 6, dark)
      box(-29, 36, 58, 10, brass, 5)
      box(-28, 35, 56, 5, gold, 2)
      if (t === 0) {
        path('M-13 26Q-50 1 -17 -24Q-20 -3 -11 -13Q4 -26 -4 -52Q50 -6 16 26Z', silk, gold, 3)
        path('M-10 22Q-17 10 5 -18Q19 6 11 22Z', cream)
        path('M-32 11Q0 25 32 11L13 36H-13Z', gold, brass, 3)
      } else if (t === 1) {
        dot(0, -6, 35, gold)
        dot(0, -6, 32, silk)
        dot(-11, -19, 8, cream)
        path('M-34 7Q0 42 34 7L18 36H-18Z', gold, brass, 3)
      } else if (t === 2) {
        for (let i = -2; i <= 2; i++)
          stamp(0, -4, 1, () => oval(0, -22, 10, 23, grad(-48, -8, light, base, shade)), i * 0.64)
        path('M-22 0Q0 -17 22 0L17 36H-18Z', gold, brass, 4)
        dot(-9, 10, 3, dark)
        dot(9, 10, 3, dark)
        oval(0, 18, 4, 5, dark)
      } else if (t === 3) {
        path('M0 -53L30 -19 16 25 0 38 -25 16 -30 -12Z', silk, light, 3)
        path('M0 -53L7 -10 0 38 -12 -16Z', light)
        path('M-31 -12L-12 -16 6 -10 30 -19 16 25 0 38Z', shade + '99')
      } else {
        box(-5, -8, 10, 45, brass)
        for (let i = 0; i < 12; i++)
          stamp(0, -10, 1, () => path('M-7 -23L0 -43 7 -23Z', gold), (i * Math.PI) / 6)
        dot(0, -10, 26, brass)
        dot(0, -10, 23, silk)
        star(0, -10, 23)
      }
      star(25, -35, 9)
      star(-31, -22, 5)
    } else {
      oval(0, 3, 110, 51, shade)
      for (let i = 0; i < 32; i++) {
        const a = (i * Math.PI) / 16
        oval(Math.cos(a) * 112, Math.sin(a) * 51, 6, 3, gold, a)
      }
      oval(0, 0, 111, 51, base)
      oval(0, 0, 103, 46, gold)
      oval(0, 0, 99, 43, shade)
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8
        oval(Math.cos(a) * 85, Math.sin(a) * 35, 5, 3, light)
      }
      oval(0, 0, 72, 30, base)
      for (let i = 0; i < 6 + t; i++) {
        const a = (i * 2 * Math.PI) / (6 + t)
        oval(
          Math.cos(a) * 33,
          Math.sin(a) * 14,
          22,
          6,
          light,
          Math.sin(a) * 0.61 * Math.sign(Math.cos(a)),
        )
      }
      oval(0, 0, 24, 12, shade)
      star(0, 0, 15)
    }
  }
  function cat(t) {
    const fur = ['#39234d', '#ffdb9a', '#c1dafa', '#f28640'][t]
    path('M21 22 Q56 27 49 -3', null, dark, 16)
    path('M21 22 Q56 27 49 -3', null, fur, 11)
    oval(0, 17, 25, 20, dark)
    oval(0, 17, 22, 18, fur)
    const head = 'M-29 -10L-30 -42 -10 -29Q0 -32 10 -29L30 -42 29 -10Q36 15 0 16Q-36 15 -29 -10Z'
    path(head, fur, dark, 4)
    for (const side of [-1, 1]) {
      const x = side * 13
      dot(x, -8, 7, dark)
      dot(x - 2, -10, 2, cream)
      oval(x, 31, 8, 5, cream)
      oval(side * 21, 1, 5, 2, '#fa8786')
    }
    path('M-5 -3H5L0 2Z', '#fa9584')
    star(0, -22, 7, gold)
    dot(0, 19, 5, gold)
  }
  return { canvas, c, box, path, star, grad, glow, oval, dot, stamp, furnishing, cat }
}
const icons = new Map()
export function icon(id) {
  if (!icons.has(id)) {
    const { canvas, stamp, furnishing, cat } = studio(132, 132)
    if (id < 0) stamp(54, 72, 1.18, () => cat(-id - 1))
    else stamp(66, 68, [0.93, 1, 1.15, 0.54][id % 4], () => furnishing(id))
    icons.set(id, canvas.toDataURL())
  }
  return icons.get(id)
}

export function textile(id) {
  const rug = id % 4 === 3
  const { canvas, stamp, furnishing } = studio(rug ? 240 : 120, rug ? 116 : 94, 4)
  stamp(rug ? 120 : 60, rug ? 58 : 46, 1, () => furnishing(id))
  return canvas
}
