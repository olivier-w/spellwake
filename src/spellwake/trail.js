import { shapes, closed } from './weaving.js'
import { circle } from '../landscape.js'
import { knot, nova, star } from './nova.js'
const tau = 2 * Math.PI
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

export function spellColor(hit, tint) {
  return shapes[hit?.shape]?.color ?? (hit?.count >= 7 || hit?.charged ? '#32ebe0' : tint)
}

// A dark edge keeps the player's chosen ink visible on every symbol.
export function cord(c, path, hit, tint) {
  const hue = spellColor(hit, tint)
  const width = hit?.count >= 7 || hit?.charged ? 19 : 15
  const points = path.map(knot)
  const loop = closed(path)
  const edge = '#23394a'
  c.save()
  c.lineJoin = c.lineCap = 'round'
  c.beginPath()
  for (const [x, y] of points) c.lineTo(x, y)
  c.strokeStyle = edge
  c.lineWidth = width + 8
  c.stroke()
  c.strokeStyle = hue
  c.lineWidth = width
  c.stroke()
  if (loop) points.pop()
  for (const [i, [x, y]] of points.entries()) {
    const head = i === points.length - 1 && !loop
    const radius = head ? 24 : 15
    circle(c, x, y, radius, edge)
    circle(c, x, y, radius - 4, head ? hue : '#fffef8')
    if (head) star(c, x, y, 13, 0, edge)
  }
  c.restore()
}
function flow(c, points, seconds, high) {
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1],
      [b, d] = points[i]
    const f = (seconds * (high ? 1.6 : 1.15) + i * 0.31) % 1
    star(
      c,
      x + (b - x) * f,
      y + (d - y) * f,
      (high ? 17 : 11) * Math.sin(f * Math.PI),
      0,
      '#fffef8',
    )
  }
}
export function trail(board, reduced, color) {
  const field = document.createElement('div')
  field.id = 'spell-field'
  field.setAttribute('aria-hidden', 'true')
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1320
  field.append(canvas)
  board.parentElement.append(field)
  const c = canvas.getContext('2d')
  c.translate(160, 160)
  c.lineJoin = c.lineCap = 'round'
  let frame = 0,
    points = [],
    hit,
    release = null,
    knots = [],
    last = 0
  function reset() {
    cancelAnimationFrame(frame)
    frame = 0
    points = []
    knots = []
    hit = null
    release = null
    c.clearRect(-160, -160, 1320, 1320)
  }
  function update(time) {
    frame = 0
    if (!points.length || reduced.matches) return reset()
    if (time - last < 15) {
      frame = requestAnimationFrame(update)
      return
    }
    last = time
    c.clearRect(-160, -160, 1320, 1320)
    const hue = spellColor(hit, color())
    const high = hit?.count >= 7 || hit?.charged
    const seconds = time / 1000
    c.save()
    if (release !== null) {
      const duration = high ? 760 : hit.shape || hit.count >= 5 ? 575 : 345
      const t = Math.max(0, (time - release) / duration)
      if (t >= 1) {
        c.restore()
        reset()
        return
      }
      nova(c, hit, points, hue, t)
    } else {
      flow(c, points, seconds, high)
      const [x, y] = points.at(-1)
      const radius = high ? 62 : hit?.count >= 5 ? 49 : 36
      const count = high ? 4 : 2
      for (let i = 0; i < count; i++) {
        const a = seconds * 4.3 + (i * tau) / count
        const z = Math.cos(a)
        star(
          c,
          x + Math.sin(a) * radius,
          y + z * radius * 0.68,
          (high ? 15 : 10) * (1 + z * 0.45),
          a,
          i % 2 ? hue : '#ffef96',
        )
      }
      knots = knots.filter((k) => time - k.at < 320)
      for (const k of knots) {
        const u = Math.max(0, (time - k.at) / 320)
        c.globalAlpha = (1 - u) ** 1.4
        const r = 24 + 85 * (1 - (1 - u) ** 3)
        c.beginPath()
        c.arc(k.x, k.y, r, 0, tau)
        c.strokeStyle = hue
        c.lineWidth = 10 - 8 * u
        c.stroke()
        for (let i = 0; i < k.stars; i++) {
          const a = (i * tau) / k.stars + 0.7 * u
          star(
            c,
            k.x + r * Math.cos(a),
            k.y + r * Math.sin(a),
            k.stars > 6 ? 22 : 14,
            a,
            i % 2 ? '#fff7b7' : hue,
          )
        }
      }
    }
    c.restore()
    frame = requestAnimationFrame(update)
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update)
  }
  return {
    follow(path, preview) {
      if (reduced.matches) return
      if (release !== null || path.length === 1) reset()
      if (path.length > points.length) {
        const [x, y] = knot(path.at(-1))
        const stars = preview?.count === 7 ? 14 : preview?.count === 5 || preview?.shape ? 9 : 4
        knots.push({ x, y, stars, at: performance.now() })
      } else knots = []
      hit = preview
      points = path.map(knot)
      schedule()
    },
    cast(path, result) {
      if (reduced.matches || !result) return reset()
      points = (closed(path) ? path : result.links).map(knot)
      hit = result
      release = performance.now()
      schedule()
    },
    clear: reset,
  }
}
