import { circle, poly, haze, gradient, pine, grain } from '../landscape.js'
import { random } from '../rules.js'

const worlds = [
  ['#091e38', '#127476', '#a2ec9e', '#0b3846', '#041f30', '#fff590'],
  ['#151040', '#496bba', '#b7faff', '#48488d', '#141737', '#94fffa'],
  ['#181552', '#4375bb', '#f6bcec', '#334991', '#111436', '#ffda91'],
  ['#381e60', '#bd6493', '#ffe5aa', '#652e6a', '#241838', '#ffe492'],
  ['#0f0926', '#63227a', '#ff9376', '#43135a', '#180d36', '#ffb345'],
  ['#152847', '#3d8895', '#ffdd9b', '#286356', '#092e37', '#ffee96'],
  ['#1c1340', '#75529a', '#ffae88', '#52357b', '#191438', '#ffe6b2'],
  ['#293460', '#ac754e', '#ffe488', '#945442', '#352236', '#ffec89'],
  ['#2f184b', '#c66b82', '#ffd585', '#723b59', '#351732', '#ffcd75'],
  ['#41204e', '#b95487', '#ffcfbd', '#794876', '#351634', '#ffc4dc'],
  ['#381847', '#b96642', '#ffe168', '#814159', '#241834', '#fff096'],
  ['#0b2351', '#0872a0', '#a2ffec', '#1a6488', '#0b213d', '#ffda80'],
  ['#071635', '#435bbc', '#f8a5db', '#253580', '#0e1337', '#fbdfab'],
  ['#321451', '#8644a9', '#ffd3cf', '#513a7d', '#241636', '#ffbbde'],
  ['#182849', '#468aba', '#c8edff', '#465d97', '#141c42', '#a9feff'],
  ['#100934', '#4642c2', '#89ffff', '#482c86', '#150b38', '#74fbfa'],
  ['#260e30', '#992d57', '#ffa552', '#6e2647', '#1d102a', '#ffd27b'],
  ['#281047', '#84417d', '#f9ad68', '#643766', '#250e37', '#ffe398'],
  ['#100931', '#47308f', '#ff9cb3', '#4f2170', '#110c30', '#ffe4a0'],
]
export const atlasColors = [['#120c38', '#584794', '#ffb395', '#473678', '#151038', '#ffe890'], ...worlds]
export function journey(c, w, tower, won) {
  const region = Math.floor(tower / 5) - 1
  const chapter = [0, 1, 2, 3, 4, 0, 3, 0, 3, 0, 0, 2, 2, 0, 1, 1, 4, 3, 4][region]
  const part = tower % 5
  const rng = random(200 + tower)
  const [top, middle, edge, hill, dark, glint] = worlds[region]
  c.fillStyle = gradient(c, 0, 1000, top, middle, won ? '#fff6af' : edge, hill, dark)
  c.fillRect(0, 0, w, 1000)
  const narrow = w < 860
  const x = w * (part % 2 ? 0.81 : 0.19)
  const y = narrow ? 56 + part * 11 : 180 + part * 24
  const r = (narrow ? 32 : 72) + part * 4
  haze(c, x, y, 4 * r, glint + '88')
  for (let i = 0; i < w * 0.52; i++) {
    const a = w * rng(),
      b = 520 * rng(),
      d = 0.4 + 2 * rng() ** 6
    circle(c, a, b, d, '#fff4dfbb')
    if (d > 1.8) poly(c, [a - d * 3, b, a, b - d * 5, a + d * 3, b, a, b + d * 5], glint)
  }
  if (chapter === 1) {
    for (let i = 0; i < w; i += 2) {
      const bottom = 194 + 76 * Math.sin(i * 0.011 + part) + 39 * Math.sin(i * 0.03)
      c.fillStyle = gradient(c, bottom - 280, bottom, '#7bdfff00', '#71f5e344', '#8dfffa00')
      c.fillRect(i, bottom - 280, 2, 280)
    }
  }
  circle(c, x, y, r, glint)
  if (!won) {
    if (chapter === 4) circle(c, x + r * (0.7 - part * 0.17), y - r * 0.04, r * 0.96, top)
    else circle(c, x + r * (0.34 + part * 0.25), y - r * 0.33, r * 0.85, top)
  }
  if (chapter >= 3) {
    c.strokeStyle = glint + '90'
    c.lineWidth = 1.6
    for (const a of [1.31, 1.43]) {
      c.beginPath()
      c.ellipse(x, y, r * a, r * a * (chapter === 3 ? 0.25 : 1), -0.4, 0, Math.PI * 2)
      c.stroke()
    }
  }
  function spire(x, y, h) {
    poly(
      c,
      [x - h * 0.12, y, x - h * 0.09, y - h * 0.69, x + h * 0.09, y - h * 0.69, x + h * 0.12, y],
      dark,
    )
    poly(c, [x - h * 0.15, y - h * 0.68, x, y - h, x + h * 0.15, y - h * 0.68], hill)
    for (let i = 0; i < 3; i++) circle(c, x, y - h * (0.6 - i * 0.15), 0.028 * h, glint)
    circle(c, x, y - h, 0.017 * h, glint)
  }
  for (let k = 0; k < 3; k++) {
    const base = 550 + k * 111
    for (let a = -200; a < w + 200; a += 104) {
      const h = 75 + 210 * rng()
      poly(
        c,
        [a - 204, base, a, base - h, a + 240, base],
        gradient(c, base - h, base, k === 2 ? hill : middle, dark),
      )
      if (chapter === 1)
        poly(
          c,
          [
            a,
            base - h,
            a + 105,
            base - h * 0.56,
            a + 33,
            base - h * 0.73,
            a + 21,
            base - h * 0.65,
            a - 16,
            base - h * 0.83,
            a - 65,
            base - h * 0.68,
          ],
          edge,
        )
      if (k === 1 && rng() > 0.55) spire(a, base - h + 15, h * 0.83)
    }
  }
  if (chapter === 2) {
    c.fillStyle = gradient(c, 584, 1000, edge, middle, dark)
    c.fillRect(0, 584, w, 416)
    for (let i = 0; i < w * 1.4; i++) {
      const b = 586 + rng() * 413,
        a = rng() * w
      c.fillStyle = Math.abs(a - x) < rng() * 70 ? glint + 'bb' : '#9bcbff70'
      c.fillRect(a, b, 3 + rng() * 46, 1 + rng() * 2)
    }
  }
  if (chapter === 3 || chapter === 4) {
    for (let i = 0; i < 8; i++) {
      const a = rng() * w,
        b = i < 2 ? 180 + i * 83 : 345 + rng() * 564,
        d = 32 + rng() * 68
      poly(c, [a - d, b, a - d * 0.4, b + d * 0.57, a + d * 0.2, b + d, a + d, b], dark)
      poly(c, [a - d, b, a, b - d * 0.15, a + d, b, a, b + d * 0.14], hill)
      spire(a, b, d * 1.45)
      if (chapter === 3) poly(c, [a - 9, b, a + 2, b, a, b + 2 * d, a - 5, b + d], edge + 'bb')
    }
  }
  if (chapter === 0 || chapter === 1) {
    for (let i = 0; i < w / 11; i++) {
      const a = rng() * w
      pine(c, a, 1040, (100 + 450 * Math.abs(a / w - 0.5)) * (0.6 + rng()), i < w / 22 ? hill : dark, rng)
    }
  }
  for (const sign of [-1, 1]) {
    c.save()
    if (sign === 1) {
      c.translate(w, 0)
      c.scale(-1, 1)
    }
    if (chapter === 0)
      for (let i = 0; i < 39; i++) {
        const a = rng() * 165
        circle(c, a, rng() * 224 - a * 1.46, 18 + rng() * 41, i < 19 ? hill : dark)
      }
    for (let i = 0; i < 16; i++) {
      const a = rng() * Math.min(w * 0.45, 320)
      const h = (1 - a / w) * (45 + rng() * 202)
      if (chapter === 1 || chapter === 4) {
        poly(
          c,
          [a - 31, 1000, a - 12, 1000 - h * 0.72, a + 12, 1000 - h, a + 35, 1000 - h * 0.8, a + 49, 1000],
          gradient(c, 1000 - h, 1000, chapter === 1 ? edge : middle, hill, dark),
        )
        poly(c, [a - 31, 1000, a + 12, 1000 - h, a + 8, 1000], dark + '92')
      } else circle(c, a, 1025 + rng() * 50, h * 0.54, dark)
    }
    c.restore()
  }
  for (let i = 0; i < w * 0.17; i++) {
    const a = rng() * w,
      b = 760 + rng() * 250
    const size = 1 + rng() ** 3 * 3
    haze(c, a, b, size * 5, glint + '66')
    circle(c, a, b, size, glint)
  }
  grain(c, rng, 8)
}
