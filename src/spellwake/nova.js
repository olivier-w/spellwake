import { haze } from '../landscape.js'

const tau = Math.PI * 2
const clamp = (x) => Math.max(0, Math.min(1, x))
export const knot = (i) => [100 + (i % 5) * 200, 94 + Math.floor(i / 5) * 200]
export function star(c, x, y, r, angle, color) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(r, r)
  c.fillStyle = color
  c.beginPath()
  c.moveTo(0, -1.3)
  for (let i = 1; i <= 8; i++) {
    const a = (i * tau) / 8
    const d = i % 2 ? 0.21 : 1
    c.lineTo(Math.sin(a) * d, -Math.cos(a) * d * 1.3)
  }
  c.fill()
  c.restore()
}
function stroke(c, path, color, width) {
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke(path)
}
function energy(c, path, hue, width) {
  stroke(c, path, hue + '42', width * 2.1)
  stroke(c, path, hue, width)
  stroke(c, path, '#fffce9', width * 0.35)
}
// Project a spinning double pyramid. Change the visible faces and their highlights with yaw.
function crystal(c, x, y, r, yaw, roll, hue) {
  c.save()
  c.translate(x, y)
  c.rotate(roll)
  c.scale(r, r)
  for (let j = 0; j < 4; j++) {
    const a = yaw + (j * tau) / 4
    const l = Math.sin(a),
      right = Math.cos(a)
    if (right <= l) continue
    const y0 = Math.cos(a) * 0.36,
      y1 = -l * 0.36
    for (const top of [true, false]) {
      c.beginPath()
      c.moveTo(l, y0)
      c.lineTo(right, y1)
      c.lineTo(0, top ? -1.66 : 1.66)
      c.fillStyle = top ? (l + right < 0.26 ? '#fffbd7' : hue) : l + right < 0 ? hue : '#7e497f'
      c.fill()
    }
  }
  c.restore()
}

function seal(c, x, y, r, angle, hue, count) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(r, r)
  const mark = new Path2D()
  for (const radius of [1, 0.89]) {
    mark.moveTo(radius, 0)
    mark.arc(0, 0, radius, 0, tau)
  }
  for (let i = 0; i < count; i++) {
    const a = (i * tau) / count
    mark.moveTo(0.89 * Math.cos(a), 0.89 * Math.sin(a))
    mark.lineTo(0.6 * Math.cos(a + Math.PI / count), 0.6 * Math.sin(a + Math.PI / count))
    mark.lineTo(0.89 * Math.cos(a + tau / count), 0.89 * Math.sin(a + tau / count))
    star(c, Math.cos(a), Math.sin(a), i % 2 ? 0.065 : 0.115, a, '#fff6b1')
  }
  energy(c, mark, hue, 0.026)
  c.restore()
}
function bolt(c, from, to, t, hue) {
  const [x, y] = from,
    dx = to[0] - x,
    dy = to[1] - y
  const length = Math.hypot(dx, dy)
  const path = new Path2D()
  path.moveTo(x, y)
  for (let i = 1; i <= 10; i++) {
    const f = i / 10
    const jitter =
      Math.sin(i * 12.93 + Math.floor(t * 12) * 2) * Math.sin(f * Math.PI) * Math.min(0.19, 62 / length)
    path.lineTo(x + f * dx + jitter * dy, y + f * dy - jitter * dx)
  }
  energy(c, path, hue, 13)
  star(c, ...to, 40 * (1 - t), t * 4, 'white')
}

function unleash(c, hit, points, center, hue, t) {
  const power = hit.count >= 7 || hit.charged
  const [x, y] = center
  const reach = 1 - (1 - t) ** 4
  c.globalAlpha = (1 - t) ** 1.6
  haze(c, x, y, (power ? 292 : 193) * (0.5 + reach), '#fff4bdeb')
  if (power) {
    seal(c, x, y, 56 + reach * (hit.count >= 10 ? 319 : 247), 0.47 * reach, hue, 12)
    if (!hit.shape) seal(c, x, y, 46 + reach * 161, -0.8 * reach, '#ffbc44', 6)
  }
  c.globalAlpha = 1 - clamp((t - 0.1) * 1.85)
  if (hit.shape === 'line') {
    const [a, b] = points[0]
    const [endX, endY] = points.at(-1)
    const path = new Path2D()
    c.save()
    c.translate(x, y)
    c.rotate(Math.atan2(endY - b, endX - a))
    const width = Math.hypot(x - a, y - b) + 350 * reach
    // Keep the beam inside the frame, with a soft flare at each end.
    path.moveTo(-width, 0)
    path.lineTo(width, 0)
    energy(c, path, hue, 44 * (1 - t))
    for (const side of [-1, 1]) {
      star(c, side * width, 0, 65 * (1 - t), t, '#fffdd9')
      c.translate(0, side * reach * 68)
      stroke(c, path, '#fffcd6', 5 * (1 - t))
      c.translate(0, -side * reach * 68)
    }
    c.restore()
  } else if (hit.shape === 'bend') {
    const wave = new Path2D()
    const r = reach * 321
    wave.roundRect(x - r, y - r, r * 2, r * 2, r * 0.47)
    energy(c, wave, hue, 19 * (1 - t))
    seal(c, x, y, r * 0.8, t, hue, 8)
  } else if (hit.shape === 'bolt') {
    if (t < 0.64) for (const i of hit.targets) bolt(c, center, knot(i), t, hue)
  } else if (hit.shape === 'loop') {
    const ring = new Path2D()
    for (const point of points) ring.lineTo(...point)
    ring.closePath()
    c.fillStyle = hue + '62'
    c.fill(ring)
    energy(c, ring, hue, 34 * (1 - t))
    seal(c, x, y, 65 + reach * 171, -reach, hue, 8)
    for (const i of hit.targets) {
      const [a, b] = knot(i)
      const target = new Path2D()
      target.arc(a, b, 90 - 64 * reach, 0, tau)
      energy(c, target, hue, 9)
    }
  }
}
export function epicenter(hit) {
  if (hit.shape !== 'loop' && hit.shape !== 'line') return knot(hit.pivot)
  const points = hit.links.map(knot)
  return [0, 1].map((axis) => points.reduce((sum, p) => sum + p[axis], 0) / points.length)
}
// All bursts use one canvas. Limit their cost even on a full-board clear.
export function nova(c, hit, points, hue, t) {
  const center = epicenter(hit)
  const power = hit.count >= 7 || hit.charged
  const special = power || hit.count >= 5 || hit.shape
  const [x, y] = center
  if (special) {
    c.save()
    c.beginPath()
    c.roundRect(-23, -23, 1046, 1046, 51)
    c.clip()
    unleash(c, hit, points, center, hue, t)
    c.restore()
  }
  const perTile = Math.min(power ? 6 : 4, Math.floor(60 / hit.cleared.length))
  for (const [i, index] of hit.cleared.entries()) {
    const [a, b] = knot(index)
    const u = clamp((t - (0.17 * i) / hit.cleared.length) * 1.35)
    if (!u || u >= 1) continue
    c.globalAlpha = (1 - u) ** 1.6
    haze(c, a, b, 105, hue + 'd9')
    star(c, a, b, Math.sin(Math.PI * u) * (special ? 96 : 72), i + 0.53 * u, 'white')
    for (let j = 0; j < perTile; j++) {
      const angle = i * 2.38 + (j * tau) / perTile
      const d = (1 - (1 - u) ** 3) * (71 + 29 * Math.cos(i + j))
      star(
        c,
        a + d * Math.cos(angle),
        b + d * Math.sin(angle) + 42 * u * u,
        16 * (1 - u),
        u * 3 + angle,
        j % 2 ? hue : '#fff9bf',
      )
    }
  }
  if (!special) return
  const count = power ? 32 : 17
  const reach = 1 - (1 - t) ** 3
  for (let i = 0; i < count; i++) {
    const a = i * 2.4
    const speed = 0.68 + 0.3 * Math.cos(i * 12.047)
    const d = (power ? 401 : 285) * speed * reach
    const z = Math.sin(a * 3) * Math.sin(t * Math.PI)
    const px = x + Math.cos(a) * d,
      py = y + Math.sin(a) * d * 0.87 + 184 * t * t - 127 * t
    const r = (power ? 18 : 13) * (1 + 0.63 * z) * (1 - t * t)
    c.globalAlpha = 1 - t * t
    if (i % 3 === 1) star(c, px, py, r * 1.4, t * 2, '#fffac4')
    else crystal(c, px, py, r, a + t * 7, a + t * 4, i % 3 ? hue : '#ffbd38')
  }
}
