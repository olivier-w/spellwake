import { circle, gradient, haze, poly, grain } from '../landscape.js'
import { random } from '../rules.js'
import { towerOf } from './manor.js'

const gold = '#ffce70',
  cream = '#fff4c3',
  brass = '#a75a35',
  dark = '#30182e'
const dyes = [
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
export function interior(canvas, index, items, pet = false) {
  const {
    canvas: layer,
    c,
    box,
    path,
    star,
    grad,
    glow,
    oval,
    dot,
    stamp,
    furnishing,
    cat,
  } = studio(480, 310, canvas.width / 480)
  const rng = random(index + 163)
  const [light, base, shade] = [dyes[0], dyes[2], dyes[3], dyes[4]][index]
  const wood = grad(15, 255, '#602e3d', '#964335', '#3a1b32')
  box(0, 0, 480, 310, grad(0, 309, shade, base, '#4c2036'))
  for (let i = 0; i <= 480; i += 21) box(i, 0, 4, 195, '#170f3922')
  for (let i = 0; i < 21; i++) star(18 + i * 22, 36 + (i % 2) * 15, 4, light + '67')
  function windowAt(x, y, w, h) {
    c.save()
    c.beginPath()
    c.roundRect(x, y, w, h, [w / 2, w / 2, 2, 2])
    c.lineWidth = 14
    c.strokeStyle = dark
    c.stroke()
    c.lineWidth = 7
    c.strokeStyle = gold
    c.stroke()
    c.clip()
    box(x, y, w, h, grad(y, y + h, '#221749', '#6054b7', '#ffc585'))
    dot(x + w * 0.35, y + 43, 18, cream)
    glow(x + w * 0.35, y + 43, 51, '#fff7c366')
    for (let i = 0; i < 27; i++) star(x + rng() * w, y + rng() * h, 1 + rng() * 4)
    for (let i = 0; i < 8; i++) {
      const z = x + (i * w) / 7
      poly(c, [z - 50, y + h, z, y + h - 25 - rng() * 36, z + 39, y + h], shade)
    }
    box(x + w / 2 - 3, y, 6, h, dark)
    box(x, y + h * 0.51, w, 5, dark)
    c.restore()
  }
  function books(x) {
    box(x - 6, 8, 143, 215, dark)
    for (let j = 0; j < 4; j++) {
      let a = 1
      const y = 63 + j * 46
      while (a < 117) {
        const h = 21 + rng() * 19,
          w = 7 + rng() * 9
        box(x + a, y - h, w, h, dyes[Math.floor(rng() * 5)][1], 2)
        box(x + a + 2, y - h + 4, w - 4, 2, gold)
        box(x + a + 1, y - 7, w - 2, 1, gold)
        box(x + a, y - h, 2, h, '#fff1ae44')
        a += w + 1
      }
      box(x - 4, y, 139, 6, brass)
      box(x - 4, y, 139, 2, gold)
    }
  }
  function plant(x, y, s) {
    stamp(x, y, s, () => {
      for (let i = 0; i < 11; i++) {
        const a = -1.24 + i * 0.248
        stamp(
          0,
          0,
          0.62 + rng() * 0.56,
          () => {
            oval(0, -44, 13, 47, grad(-92, 0, i % 2 ? '#b1ed72' : '#47c997', '#126352'))
            box(-1, -79, 2, 80, '#1b6655')
          },
          a,
        )
      }
      path('M-31 -4H31L22 39H-22Z', grad(-4, 39, '#ffc371', brass, dark), dark, 3)
      box(-35, -5, 70, 9, gold, 4)
      star(0, 16, 10)
    })
  }
  if (index === 0) {
    books(18)
    books(333)
  }
  if (index === 1) {
    for (const x of [23, 321]) windowAt(x, 17, 136, 182)
    for (const x of [111, 364]) plant(x, 163, 1.07)
    for (let i = 0; i < 48; i++) {
      const x = rng() * 480
      oval(x, rng() * 34, 6, 21, i % 2 ? '#245f4c' : '#5d983d', rng() * 2 - 1)
    }
  }
  if (index === 2) {
    windowAt(22, 11, 148, 184)
    windowAt(312, 11, 148, 184)
    for (const x of [40, 150, 312, 449]) {
      const y = 30 + rng() * 61
      box(x, 0, 1, y, gold)
      star(x, y, 12, gold)
    }
  }
  if (index === 3) {
    windowAt(27, 32, 118, 159)
    books(333)
  }
  box(0, 191, 480, 45, wood)
  for (let i = 0; i <= 480; i += 35) box(i, 196, 3, 42, '#ffcb6633')
  box(0, 190, 480, 5, brass)
  box(0, 190, 480, 2, gold)
  for (const x of [0, 156, 309, 464]) {
    box(x, 0, 16, 236, wood)
    box(x + 3, 0, 3, 228, '#ffbf674d')
    for (const y of [14, 183, 224]) box(x - 3, y, 22, 7, brass, 2)
  }
  box(0, 0, 480, 12, wood)
  box(0, 12, 480, 2, gold)
  box(0, 232, 480, 78, grad(232, 310, '#5e2f34', '#ad5942', '#612638'))
  for (let j = 0; j < 4; j++) {
    box(0, 233 + j * 21, 480, 2, '#38122999')
    for (let i = 0; i < 6; i++) box(i * 106 - (j % 2) * 45, 233 + j * 21, 3, 21, '#38122988')
  }
  glow(243, 151, 199, light + '73')
  if (index === 3) {
    box(168, 137, 146, 97, brass, 8)
    box(181, 145, 120, 89, dark, [39, 39, 0, 0])
    box(154, 132, 172, 14, '#e48f54', 4)
    box(151, 131, 178, 5, gold, 2)
    for (let i = 0; i < 7; i++)
      oval(201 + i * 13, 211, 12, 17 + rng() * 26, i % 2 ? '#ffad26' : '#ff532d', rng() * 0.6 - 0.3)
    glow(237, 207, 94, '#ffad26ee')
    oval(239, 219, 29, 11, cream)
  } else if (index === 2) {
    for (const x of [0, 1]) path('M88 108L' + (x ? 37 : 129) + ' 225', null, brass, 9)
    stamp(
      84,
      104,
      1,
      () => {
        box(-46, -9, 92, 18, brass)
        box(-10, -15, 79, 30, gold)
        box(60, -21, 10, 42, brass)
        oval(71, 0, 5, 20, '#8addff')
      },
      -0.57,
    )
  } else if (index === 1) plant(42, 211, 0.82)
  for (const x of [182, 299]) {
    box(x - 2, 0, 4, 38, brass)
    box(x - 5, 31, 10, 15, gold, 3)
    glow(x, 46, 44, '#ffe474a6')
    dot(x, 47, 8, cream)
  }
  oval(385, 237, 73, 11, '#24112788')
  for (const x of [346, 416]) box(x, 194, 9, 44, brass, 3)
  box(334, 187, 104, 40, wood, 7)
  box(341, 198, 90, 22, brass, 3)
  dot(386, 209, 5, gold)
  box(324, 181, 124, 14, brass, 5)
  box(323, 180, 126, 6, gold, 3)
  if (items?.[3] != null)
    stamp(239, 272, 1, () => {
      c.scale(1.31, 0.66)
      furnishing(items[3])
    })
  if (items?.[1] != null) stamp(240, 81, 0.94, () => furnishing(items[1]))
  if (items?.[2] != null) stamp(386, 141, 0.88, () => furnishing(items[2]))
  if (items?.[0] != null) {
    oval(112, 262, 70, 13, '#270d2588')
    stamp(112, 198, 1.1, () => furnishing(items[0]))
  }
  if (pet) {
    oval(269, 258, 42, 8, '#270d2588')
    glow(269, 226, 68, '#ffdf8855')
    stamp(264, 226, 0.92, () => cat(index))
  }
  for (let i = 0; i < 24; i++) star(rng() * 480, rng() * 306, rng() * 4, cream + 'bb')
  grain(c, rng, 7)
  canvas.height = layer.height
  canvas.getContext('2d').drawImage(layer, 0, 0)
}
export function rooftop(el) {
  const { canvas, c, box, path, star, grad, glow, dot } = studio(640, 151)
  const rng = random(22)
  for (let i = 0; i < 80; i++) star(rng() * 639, rng() * 140, 1 + rng() * 4)
  dot(488, 56, 37, cream)
  glow(486, 56, 86, '#ffe28966')
  const tiles = grad(30, 141, '#bd77b4', '#563779', '#261d4d')
  const stone = grad(56, 158, '#f0a362', '#99453d', '#642838')
  box(94, 57, 459, 89, stone)
  path('M43 145L113 51H524L597 145Z', tiles, dark, 6)
  for (let i = 1; i < 6; i++) box(111 - i * 10, 50 + i * 14, 413 + i * 20, 3, '#b17bb980')
  for (const x of [66, 574]) {
    box(x - 39, 95, 78, 52, stone)
    path('M' + (x - 58) + ' 101q45 -35 58 -91q12 56 58 91Z', tiles, dark, 5)
    box(x - 58, 99, 116, 5, gold, 3)
    star(x, 12, 13, gold)
    glow(x, 12, 29, '#ffdfa877')
  }
  for (const x of [65, 167, 225, 415, 473, 575]) {
    box(x - 13, 109, 26, 36, dark, 12)
    box(x - 9, 113, 18, 30, grad(113, 142, cream, '#ffa532'), 9)
    box(x - 1, 113, 3, 30, brass)
    box(x - 10, 124, 20, 3, brass)
    glow(x, 123, 33, '#ffaf4280')
  }
  path('M238 146V87L320 20 402 87V146Z', stone, dark, 4)
  path('M211 98L320 5 429 98 399 98 320 36 238 98Z', tiles, gold, 5)
  dot(320, 98, 43, dark)
  dot(320, 98, 38, gold)
  dot(320, 98, 34, '#482452')
  for (let i = 0; i < 12; i++)
    dot(320 + Math.cos((i * Math.PI) / 6) * 28, 98 + Math.sin((i * Math.PI) / 6) * 28, 2, cream)
  path('M319 78V98L335 90', null, gold, 5)
  star(320, 98, 8)
  glow(320, 98, 53, '#ffbc6655')
  box(2, 142, 636, 9, brass, 4)
  box(3, 142, 634, 3, gold)
  el.width = canvas.width
  el.height = canvas.height
  el.getContext('2d').drawImage(canvas, 0, 0)
}
