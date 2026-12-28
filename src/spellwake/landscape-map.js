import { random } from '../rules.js'
import { gradient, circle, haze, poly, grain } from '../landscape.js'
import { atlasColors } from './journey.js'

const gold = '#ffe5a0'
const night = '#1d1338'
const tau = Math.PI * 2
export function locations(page) {
  const spread = [0, 24, -17, 9, -12][page % 5]
  return [
    [118 + spread, 567],
    [284 - spread, 473],
    [Math.max(105, 113 - spread), 380],
    [255 + spread, 287],
    [154 - spread, 204],
  ]
}
function road(points) {
  const lines = new Path2D()
  lines.moveTo(235, 720)
  let last = [235, 720]
  for (const [k, [x, y]] of [...points, [300, 175]].entries()) {
    const [u, v] = last,
      sign = k % 2 ? 1 : -1
    lines.bezierCurveTo(u, v - (v - y) * 0.62, x + sign * (k === 5 ? 0 : 18), y + (v - y) * 0.56, x, y)
    last = [x, y]
  }
  return lines
}
export function landscape(canvas, page, medals) {
  canvas.width = 960
  canvas.height = 1656
  const c = canvas.getContext('2d')
  c.scale(2.4, 2.4)
  const rng = random(835 + page * 61)
  const [sky, mid, light, rock, deep, glint] = atlasColors[page]
  const points = locations(page)
  const autumn = [8, 9, 11, 17].includes(page)
  const orchard = [1, 6, 8, 9, 10, 11].includes(page)
  const winter = [2, 15, 16].includes(page)
  const sea = [3, 12, 13].includes(page)
  const green = [1, 6, 8, 10, 11, 14].includes(page)
  const turf = winter ? '#a7dff4' : sea ? '#6ad1d1' : green ? '#97cd71' : page === 0 ? '#7b9dc9' : light
  const moss = winter ? '#5792cf' : sea ? '#226a9d' : green ? '#38876a' : page === 0 ? '#3c578b' : rock
  const rim = winter ? '#ebfffe' : green ? '#e1e989' : glint
  const line = (path, color, width) => {
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke(path)
  }
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const oval = (x, y, w, h, color) => {
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, tau)
    c.fillStyle = color
    c.fill()
  }

  const flag = (x, y, s) => {
    rect(x, y - s, s * 0.04, s, gold)
    poly(
      c,
      [
        x,
        y - s,
        x + s * 0.87,
        y - s * 0.82,
        x + s * 0.52,
        y - s * 0.62,
        x + s * 0.73,
        y - s * 0.46,
        x,
        y - s * 0.54,
      ],
      '#ec4863',
    )
    circle(c, x, y - s, s * 0.08, gold)
  }
  const turret = (x, y, w, h) => {
    rect(x - w * 0.48, y - h, w * 0.96, h, gradient(c, y - h, y, '#ffdba0', '#b77791', rock))
    rect(x + 0.04 * w, y - h, w * 0.44, h, '#43255563')
    for (let j = 0; j < 3; j++) {
      rect(x - w * 0.48, y - h + j * h * 0.35, w, 0.95, '#fbc384')
      for (const dx of [-0.27, 0, 0.27]) {
        const a = x + w * dx,
          b = y - h + j * h * 0.35 + 3
        rect(a - 1.35, b, 2.7, h * 0.15, deep)
        rect(a - 0.88, b + 1, 1.76, h * 0.134, rng() > 0.18 ? '#fff3a0' : rock)
      }
    }
    const tip = y - h - w * 1.29
    poly(
      c,
      [
        x - w * 0.75,
        y - h + 2,
        x - w * 0.36,
        y - h - w * 0.3,
        x,
        tip,
        x + w * 0.36,
        y - h - w * 0.3,
        x + w * 0.75,
        y - h + 2,
      ],
      night,
    )
    poly(
      c,
      [x - w * 0.72, y - h + 1, x - w * 0.34, y - h - w * 0.3, x, tip, x + w * 0.16, y - h],
      gradient(c, tip, y - h, '#c263a6', '#6a3f94', '#402c76'),
    )
    line(new Path2D('M' + (x - w * 0.76) + ' ' + (y - h + 2) + 'h' + w * 1.52), gold, 1.45)
    for (let j = 1; j <= 3; j++)
      rect(x - (w * 0.36) / j, y - h - j * w * 0.264, (w * 0.72) / j, 0.74, '#fac67d')
    flag(x, tip, w * 0.6)
  }
  function cottage(x, y, s, red = false) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    oval(0, 0, 22, 5, '#100c3959')
    rect(-13, -15, 26, 15, red ? '#cb554a' : '#eabe93')
    rect(3, -15, 10, 15, '#7e4462')
    poly(c, [-16, -14, -5, -28, 6, -14], red ? '#fb8961' : '#fff2b6')
    poly(c, [-5, -28, 10, -28, 17, -14, 6, -14], red ? '#5f335c' : '#9e335c')
    line(new Path2D('M-16 -14L-5 -28L6 -14H17'), gold, 1.8)
    rect(-9, -10, 7, 10, night)
    circle(c, -5, -16, 2, '#ffec76')
    rect(6, -10, 4, 5, gold)
    haze(c, 8, -7, 10, '#ff9c3690')
    c.restore()
  }
  function fir(x, y, s) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    oval(2, 0, 10, 3, '#0a103d4d')
    rect(-1.5, -11, 3, 12, night)
    if (orchard) {
      const leaf = page === 10 ? '#ffb6d7' : autumn ? '#ffbe4a' : page === 1 ? '#68d58c' : '#aad855'
      rect(-1.5, -24, 3, 22, night)
      for (const [u, v, r] of [
        [-4, -14, 7],
        [4, -13, 7],
        [0, -21, 9],
      ]) {
        circle(c, u, v, r, gradient(c, v - r, v + r, leaf, moss, deep))
        circle(c, u - 3, v - 4, r * 0.28, '#ffefa754')
      }
      for (const [a, b] of [
        [-5, -19],
        [0, -14],
        [6, -12],
        [3, -22],
      ])
        circle(c, a, b, 1.13, page === 1 ? glint : '#ff6e51')
      c.restore()
      return
    }
    for (let i = 0; i < 3; i++) {
      const w = 11 - 2 * i,
        b = -6 - 8 * i
      poly(
        c,
        [-w, b, 0, b - 21, w, b, 4, b - 1, 0, b + 2],
        gradient(c, b - 21, b, winter ? '#baaefa' : moss, i === 2 ? rock : deep),
      )
      poly(c, [-w, b, 0, b - 21, -2, b - 5], winter ? '#e1fdff' : '#e4ffdb33')
      poly(c, [0, b - 21, w, b, 2, b - 3], '#100f323c')
    }
    c.restore()
  }
  rect(0, 0, 400, 690, gradient(c, 0, 270, sky, mid, light, glint))
  const moon = page % 2 ? 82 : 68
  haze(c, moon, 126, 100, glint + '96')
  circle(c, moon, 126, 27, gradient(c, 95, 154, '#ffffdf', glint))
  for (let i = 0; i < 116; i++) {
    const x = rng() * 400,
      y = rng() * 150
    circle(c, x, y, 0.15 + 1.12 * rng() ** 3, '#fff5e0cd')
  }
  for (let k = 0; k < 3; k++) {
    for (let x = -40; x < 535; x += 35 + 35 * rng()) {
      const y = 110 + k * 26 + 63 * rng()
      poly(
        c,
        [x - 95, 241, x, y, x + 85, 241],
        gradient(c, y, 245, k === 0 ? mid : k === 1 ? rock : deep, light),
      )
      poly(c, [x - 65, y + (241 - y) * 0.71, x, y, x - 6, y + 31, x + 7, y + 44], light + '62')
      if (k > 0) for (let i = 0; i < 6; i++) fir(x + i * 4, y + i * 3, 0.18 + rng() * 0.19)
    }
    rect(0, 145 + k * 23, 400, 90, gradient(c, 145 + k * 23, 230 + k * 23, light + '00', light + '88'))
  }
  // A high island carries the landmark at the end of the trail.
  rect(0, 205, 400, 490, gradient(c, 205, 630, light, sea ? '#4a96c4' : mid, rock, deep))
  for (let i = 0; i < 360; i++)
    rect(rng() * 400, 207 + 415 * rng(), 3 + rng() * 23, rng() * 1.8, '#ffe9bd47')
  const path = road(points)
  // Carve the ridge, then layer its shaded rock faces and lit grass.
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.save()
  c.clip(new Path2D('M0 213Q107 157 188 168Q223 175 250 168Q305 157 400 193V690H0Z'))
  for (const [shift, w, color] of [
    [52, 117, deep],
    [34, 129, rock],
    [19, 136, deep],
    [6, 141, moss],
    [0, 139, rim],
    [-2, 136, gradient(c, 160, 615, turf, moss, turf, moss)],
  ]) {
    c.save()
    c.translate(0, shift)
    line(path, color, w)
    c.restore()
  }

  c.restore()
  for (let i = 0; i < 1900; i++) {
    const x = rng() * 400,
      y = 187 + 450 * rng()
    c.lineWidth = 113
    if (!c.isPointInStroke(path, x * 2.4, y * 2.4)) continue
    oval(x, y, 1 + rng() * 3, 0.45 + rng(), rng() > 0.55 ? '#fff6ac4f' : '#17143836')
  }
  if (page === 8 || page === 9) {
    for (const [x, y] of [
      [93, 310],
      [275, 392],
      [104, 480],
    ]) {
      c.save()
      c.translate(x, y)
      c.rotate(0.22)
      for (let i = 0; i < 7; i++) {
        rect(i * 6, -14, 5, 35, i % 2 ? '#d99741' : '#ffdf77')
        for (let j = -12; j < 21; j += 4) rect(i * 6 + 2, j, 2, 3, '#fff3ac')
      }
      c.restore()
    }
  }
  // Tumbling streams and foreground tree clusters.
  for (const [x, y, h] of [
    [348, 228, 119],
    [54, 421, 120],
    [330, 515, 92],
  ]) {
    for (let i = 0; i < 18; i++) {
      const u = x + rng() * 23
      rect(u, y, 1 + rng() * 2, h, gradient(c, y, y + h, '#bdfff8', '#6ac6e3', '#acdeff00'))
      oval(u, y, 4, rng() * 2, '#b7f5ff')
      oval(u + rng() * 12 - 5, y + h, 5 + rng() * 12, 3 + rng() * 3, '#aae9ff65')
    }
  }
  for (const [x, y, h] of [
    [5, 250, 1.24],
    [81, 249, 0.62],
    [354, 230, 0.7],
    [342, 365, 1.21],
    [14, 400, 1.5],
    [48, 415, 1],
    [359, 513, 1.57],
    [47, 565, 1.64],
    [353, 656, 2],
  ]) {
    oval(x, y, 61 * h, 12 * h, deep)
    oval(x, y - 6 * h, 59 * h, 11 * h, moss)
    for (let i = -4; i <= 4; i++) fir(x + 11 * i * h, y + rng() * 6 - 4, (0.7 + rng() * 0.9) * h)
  }
  cottage(83, 301, 0.97)
  cottage(57, 309, 0.78)
  cottage(320, 409, 1.05)
  if (winter || page === 17)
    for (let i = 0; i < 28; i++) {
      const x = i % 2 ? rng() * 70 : 340 + rng() * 60,
        y = 240 + rng() * 385,
        h = 12 + rng() * 26
      poly(
        c,
        [x - 7, y, x - 4, y - h * 0.74, x + 3, y - h, x + 9, y - h * 0.64, x + 6, y],
        gradient(c, y - h, y, light, mid, deep),
      )
      poly(c, [x - 7, y, x + 3, y - h, x, y], glint + '7d')
    }
  for (let i = 0; i < 180; i++) {
    const x = rng() * 400,
      y = 204 + rng() * 424
    c.lineWidth = 126
    if (!c.isPointInStroke(path, x * 2.4, y * 2.4)) continue
    const r = 1 + rng() * 4
    oval(x, y, r * 1.58, r, moss)
    for (let j = 0; j < 4; j++)
      circle(c, x + rng() * 8 - 4, y - rng() * 6, 0.55 + rng(), i % 3 ? glint : '#ffc5db')
  }
  for (const [width, color] of [
    [24, '#27143161'],
    [20, deep],
    [18, '#bc743f'],
    [15, glint],
    [11, '#cf854b'],
    [9, '#ffe0a4'],
  ])
    line(path, color, width)
  c.setLineDash([1, 9])
  line(path, '#99594673', 11)
  c.setLineDash([])
  for (let k = 0; k < 5; k++) {
    if (!medals[page * 5 + k]) continue
    const [u, v] = points[k],
      [x, y] = points[k + 1] ?? [300, 175]
    const lit = new Path2D()
    lit.moveTo(u, v)
    lit.bezierCurveTo(
      u,
      v - (v - y) * 0.62,
      x + (k === 4 ? 0 : k % 2 ? -18 : 18),
      y + (v - y) * 0.56,
      x,
      y,
    )
    line(lit, '#ff7d2261', 26)
    line(lit, '#ffac30', 12)
    line(lit, '#fffbc1', 5)
  }
  const base = 185
  oval(304, base, 83, 11, deep)
  if ([6, 7, 8, 9, 10, 11, 14].includes(page)) {
    cottage(278, 184, 1.58, true)
    cottage(337, 183, 1.19)
    poly(c, [297, 182, 301, 126, 320, 126, 326, 182], '#ffe5b8')
    poly(c, [296, 129, 311, 106, 327, 129], night)
    for (let i = 0; i < 4; i++) rect(307, 135 + i * 13, 5, 7, rock)
  } else if (sea) {
    poly(c, [283, 182, 294, 111, 307, 111, 318, 182], '#fff4cd')
    for (let i = 0; i < 3; i++) rect(292 - i * 3, 120 + i * 22, 17 + 6 * i, 9, '#cd5666')
    rect(289, 95, 23, 17, night)
    rect(293, 97, 15, 12, gold)
    poly(c, [284, 95, 300, 78, 317, 95], night)
    haze(c, 300, 102, 36, '#ffde6288')
    cottage(331, 180, 1.1)
  } else {
    turret(310, 181, 24, 74)
    turret(279, 184, 18, 50)
    turret(338, 185, 19, 39)
    turret(297, 187, 22, 35)
    turret(322, 186, 14, 28)
    rect(297, 161, 25, 25, '#ab6d8c')
    rect(297, 161, 25, 3, gold)
    oval(309, 179, 6, 11, gold)
    rect(303, 179, 12, 7, gold)
    haze(c, 310, 175, 29, '#ffa334b8')
  }

  for (const [k, [x, y]] of points.entries()) {
    oval(x, y + 5, 36, 16, '#18113e62')
    oval(x, y, 34, 14, night)
    oval(x, y - 2, 33, 12, gold)
    oval(x, y - 4, 32, 11, rock)
    if (k % 2 === 1 || k === 0) {
      const dx = k ? 38 : -38
      rect(x + dx - 1, y - 20, 2, 22, night)
      rect(x + dx - 4, y - 25, 8, 10, gold)
      poly(c, [x + dx - 7, y - 25, x + dx, y - 32, x + dx + 7, y - 25], night)
      haze(c, x + dx, y - 20, 17, '#ffb52bcb')
    }
  }
  for (let i = 0; i < 24; i++) {
    const x = i % 2 ? 400 - rng() * 90 : rng() * 70
    fir(x, 654 + rng() * 62, rng() * 2.36 + 1.23)
  }
  rect(0, 0, 400, 106, gradient(c, 0, 106, sky, sky + '00'))
  rect(0, 529, 400, 161, gradient(c, 529, 690, deep + '00', deep))
  grain(c, rng, 12)
}
export function magic(canvas, page, reduce) {
  const rng = random(150 + page)
  const c = canvas.getContext('2d')
  canvas.width = 800
  canvas.height = 1380
  c.scale(2, 2)
  const dots = Array.from({ length: 72 }, () => [rng() * 400, rng() * 690, rng()])
  const mill = [6, 7, 8, 9, 10, 11, 14].includes(page)
  const snow = [2, 15, 16].includes(page)
  const estate = document.getElementById('estate')
  let frame,
    last = -100
  function draw(ms) {
    if (!reduce) frame = requestAnimationFrame(draw)
    if (ms - last < 33 || document.hidden || (!reduce && (estate.open || canvas.inert))) return
    last = ms
    const t = ms / 1000
    c.clearRect(0, 0, 400, 690)
    if ([3, 12, 13].includes(page)) {
      c.save()
      c.translate(300, 102)
      c.rotate(0.09 + 0.29 * Math.sin(t * 0.74))
      const glow = c.createLinearGradient(0, 0, -161, 0)
      glow.addColorStop(0, '#fff4a9bb')
      glow.addColorStop(1, '#ffefaa00')
      poly(c, [0, -4, -165, -32, -165, 32, 0, 4], glow)
      c.restore()
    }
    if ([4, 5, 7, 15, 18, 19].includes(page)) {
      const a = 182 + 26 * Math.sin(t * 0.28),
        b = 109 + 9 * Math.sin(t * 0.77)
      c.save()
      c.translate(a, b)
      c.rotate(Math.sin(t) * 0.054)
      for (const j of [-1, 1]) {
        c.fillStyle = gold
        c.fillRect(j * 4, 8, 1, 14)
      }
      c.fillStyle = night
      c.fillRect(-5, 21, 11, 7)
      circle(c, 0, 0, 14, '#a33a63')
      c.beginPath()
      c.ellipse(0, 0, 8, 14, 0, 0, tau)
      c.fillStyle = gold
      c.fill()
      c.beginPath()
      c.ellipse(0, 0, 4, 14, 0, 0, tau)
      c.fillStyle = '#e97451'
      c.fill()
      circle(c, 0, 20, 2, gold)
      haze(c, 0, 20, 13, '#ffd450c9')
      c.restore()
    }
    for (const [x, y, h] of [
      [348, 228, 119],
      [54, 421, 120],
      [330, 515, 92],
    ]) {
      for (let j = 0; j < 10; j++) {
        const q = (t * 0.7 + j * 0.29) % 1
        c.fillStyle = 'rgba(216,255,255,' + 0.42 * (1 - q) + ')'
        c.fillRect(x + 2 * j, y + q * h, 1.2, 9)
      }
    }
    if (mill) {
      c.save()
      c.translate(311, 133)
      c.rotate(t * 0.43)
      for (let i = 0; i < 4; i++) {
        c.rotate(Math.PI / 2)
        poly(c, [-1, 0, -1, -31, 1, -31, 1, 0], night)
        poly(c, [0, -8, 0, -30, 8, -30, 6, -11], gold)
      }
      circle(c, 0, 0, 4, night)
      circle(c, 0, 0, 2, gold)
      c.restore()
    }
    for (const [x, y, size] of dots) {
      const a = x + Math.sin(t * 0.55 + y) * 13,
        b = (y + ((t * (snow ? 16 : -7) * (1 + size)) % 690) + 690) % 690
      const r = 0.6 + size * 1.39
      c.globalAlpha = 0.56 + 0.43 * Math.sin(t * 2 + size * 84)
      haze(c, a, b, 6 * r, '#ffcb596e')
      circle(c, a, b, r, snow ? 'white' : '#fffac6')
      if (size > 0.83)
        poly(
          c,
          [
            a,
            b - r * 3,
            a + 0.85,
            b - 0.9,
            a + 2.4 * r,
            b,
            a + 0.85,
            b + 0.9,
            a,
            b + r * 3,
            a - 0.85,
            b + 0.9,
            a - 2.4 * r,
            b,
            a - 0.85,
            b - 0.9,
          ],
          gold,
        )
    }
    c.globalAlpha = 1
    for (let i = 0; i < 6; i++) {
      const x = ((i * 6 + t * 9) % 480) - 42,
        y = 122 + (i % 3) * 8 + Math.sin(i + t) * 4
      const flap = Math.sin(t * 4 + i * 3) * 2.6
      poly(c, [x - 5, y - flap, x, y, x + 5, y - flap, x, y + 2], '#301438a9')
    }
  }
  draw(0)
  return () => cancelAnimationFrame(frame)
}
