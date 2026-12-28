import { shapes, closed } from './weaving.js'
import { circle, haze } from '../landscape.js'

const tau = Math.PI * 2
const point = (i) => [100 + 200 * (i % 5), 94 + 200 * Math.floor(i / 5)]
const colors = [
  '#70cbff',
  '#76f098',
  '#92edff',
  '#fd96cd',
  '#ffc990',
  '#ce9bff',
  '#aaffbc',
  '#9ca8ff',
  '#fa9853',
  '#ff787d',
  '#ff99bd',
  '#ffe364',
  '#45f0cc',
  '#71b8ff',
  '#ce91ff',
  '#49dcff',
  '#60fedc',
  '#ff6f43',
  '#f0a3e8',
  '#ffe783',
]
export function ink(index) {
  return colors[index] ?? '#ffb421'
}
function star(c, x, y, size, angle, color) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  c.fillStyle = color
  c.beginPath()
  c.moveTo(0, -1)
  c.lineTo(0.19, -0.17)
  c.lineTo(0.8, 0)
  c.lineTo(0.19, 0.17)
  c.lineTo(0, 1)
  c.lineTo(-0.19, 0.17)
  c.lineTo(-0.8, 0)
  c.lineTo(-0.19, -0.17)
  c.fill()
  c.restore()
}
function line(c, points, width, color) {
  c.beginPath()
  for (const [x, y] of points) c.lineTo(x, y)
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}
export function trail(board, reduced, color) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 960
  board.append(canvas)
  const c = canvas.getContext('2d')
  c.scale(0.96, 0.96)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  let frame,
    last = 0,
    path = [],
    hit,
    start = 0,
    release = 0,
    knots = []
  function update(timestamp) {
    // A queued frame can predate the latest pointer event.
    const now = Math.max(timestamp, start, release)
    frame = 0
    c.clearRect(0, 0, 1000, 1000)
    if (!path.length || reduced.matches) return
    const t = (now - start) / 1000
    const power = hit?.count >= 7
    const name = hit?.shape
    const hue = shapes[name]?.color ?? (power ? '#81fff5' : color())
    const points = path.map(point)
    const [x, y] = points.at(-1)
    if (release) {
      const u = Math.min(1, (now - release) / (power ? 710 : 480))
      if (u >= 1) {
        path = []
        return
      }
      const travel = 1 - (1 - u) ** 3
      c.globalAlpha = (1 - u) ** 1.7
      if (name || power) {
        const route = points.slice(0, Math.ceil(1 + points.length * travel))
        if (name === 'loop') {
          c.beginPath()
          for (const p of points) c.lineTo(...p)
          c.fillStyle = '#8bffee91'
          c.fill()
        }
        if (name === 'line') {
          const [a, b] = points[0]
          const dx = x - a,
            dy = y - b
          line(
            c,
            [
              [a - dx * travel, b - dy * travel],
              [x + dx * travel, y + dy * travel],
            ],
            62 * (1 - u),
            hue,
          )
        }
        if (name === 'bolt') {
          for (const i of hit.cleared.slice(hit.count, hit.count + 3)) {
            const [a, b] = point(i)
            line(
              c,
              [
                [x, y],
                [(a + x) / 2 + 44, (b + y) / 2 - 34],
                [(a + x) / 2 - 48, (b + y) / 2 + 42],
                [a, b],
              ],
              17,
              hue,
            )
          }
        }
        line(c, route, (power ? 74 : 49) * (1 - u), hue)
        line(c, route, 12 * (1 - u), '#fffce5')
        for (const [k, [a, b]] of points.entries()) {
          const f = Math.min(1, Math.max(0, (u - (0.32 * k) / points.length) * 1.52))
          if (f === 0) continue
          c.globalAlpha = (1 - f) ** 2
          star(c, a, b, (power ? 135 : 92) * Math.sin(f * Math.PI), u + k, '#fff6ae')
          if (power || name === 'loop') {
            for (let j = 0; j < 6; j++) {
              const angle = (j * tau) / 6 + k * 1.4
              const d = 174 * f
              star(
                c,
                a + Math.cos(angle) * d,
                b + Math.sin(angle) * d,
                23 * (1 - f),
                angle,
                j % 2 ? hue : 'white',
              )
            }
          }
        }
      }
    } else {
      const alive = Math.min(1, t * 6)
      if (points.length > 1) {
        c.globalAlpha = hit?.count >= 4 ? 0.85 : 0.62
        line(c, points, power ? 22 : 16, hue)
        c.globalAlpha = 1
        line(c, points, 7, '#fffde8')
        for (let j = 1; j < points.length; j++) {
          const [a, b] = points[j - 1],
            [d, e] = points[j]
          const u = (now / 490 + j * 0.27) % 1
          const v = a + u * (d - a),
            w = b + u * (e - b)
          haze(c, v, w, 31, hue + 'ce')
          star(c, v, w, power ? 23 : 15, u * tau, '#fff')
        }
      }
      for (const knot of knots) {
        const f = Math.min(1, (now - knot.at) / 310)
        c.globalAlpha = 1 - f
        c.beginPath()
        c.arc(knot.x, knot.y, 14 + f * 89, 0, tau)
        c.lineWidth = 11 * (1 - f)
        c.strokeStyle = hue
        c.stroke()
      }
      knots = knots.filter((k) => now - k.at < 310)
      c.globalAlpha = 1
      if (power || name) {
        for (const [i, [a, b]] of points.entries()) {
          const angle = now * 0.004 + i * 2.1
          star(
            c,
            a + 79 * Math.cos(angle),
            b + 79 * Math.sin(angle),
            13 + 5 * Math.sin(i + now * 0.01),
            angle,
            '#fff8cc',
          )
        }
      }
      if (closed(path) || hit?.count === path.length) {
        haze(c, x, y, 78, hue + 'aa')
        for (let i = 0; i < (power ? 7 : 3); i++) {
          const angle = now * 0.005 + (tau * i) / (power ? 7 : 3)
          star(c, x + Math.cos(angle) * 49, y + Math.sin(angle) * 49, 14 * alive, angle, '#fff')
        }
      }
    }
    c.globalAlpha = 1
    last = now
    frame = requestAnimationFrame(pulse)
  }
  function pulse(now) {
    if (now - last < 22) frame = requestAnimationFrame(pulse)
    else update(now)
  }
  return {
    follow(p, preview) {
      if (reduced.matches) return
      const now = performance.now()
      if (release || p.length === 1) knots = []
      if (p.length > path.length || p.length === 1 || release) {
        const [x, y] = point(p.at(-1))
        knots.push({ x, y, at: now })
      }
      start = now
      release = 0
      path = p
      hit = preview
      if (!frame) frame = requestAnimationFrame(pulse)
    },
    cast(p, result) {
      if (reduced.matches || !result || (!result.shape && result.count < 7)) {
        this.clear()
        return
      }
      path = closed(p) ? p : result.links
      hit = result
      release = performance.now()
      if (!frame) frame = requestAnimationFrame(pulse)
    },
    clear() {
      cancelAnimationFrame(frame)
      frame = 0
      path = []
      knots = []
      c.clearRect(0, 0, 1000, 1000)
    },
  }
}
