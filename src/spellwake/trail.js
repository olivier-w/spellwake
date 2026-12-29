import { shapes, closed } from './weaving.js'
import { haze } from '../landscape.js'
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

function gem(c, x, y, r, hue) {
  const rim = c.createLinearGradient(x - r * 0.36, y - r, x + r * 0.36, y + r)
  for (const [stop, shade] of [
    [0, '#ffface'],
    [0.27, '#ffc655'],
    [0.57, '#a5431b'],
    [0.83, '#ffe586'],
    [1, '#813215'],
  ])
    rim.addColorStop(stop, shade)
  c.fillStyle = rim
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fill()
  const core = c.createRadialGradient(x - r * 0.26, y - r * 0.38, 0, x, y, r * 0.78)
  core.addColorStop(0, '#ffffff')
  core.addColorStop(0.31, '#fffad8')
  core.addColorStop(0.66, hue)
  core.addColorStop(1, '#492957')
  c.fillStyle = core
  c.beginPath()
  c.arc(x, y, r * 0.78, 0, tau)
  c.fill()
}
// Paint the raised cord only when the path changes. The moving highlights run separately.
export function cord(c, path, hit, tint) {
  const hue = spellColor(hit, tint)
  const thick = hit?.count >= 7 || hit?.charged
  const width = thick ? 32 : hit?.count >= 5 ? 29 : 25
  const points = path.map(knot)
  c.save()
  c.lineJoin = c.lineCap = 'round'
  c.beginPath()
  for (const [x, y] of points) c.lineTo(x, y + 6)
  c.lineWidth = width + 5
  c.strokeStyle = '#2d062a77'
  c.stroke()
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1],
      [a, b] = points[i]
    const angle = Math.atan2(b - y, a - x)
    const f = Math.cos(angle) + 0.48 * Math.sin(angle) < 0 ? -1 : 1
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    const shade = c.createLinearGradient(0, -width * 0.5 * f, 0, width * 0.5 * f)
    for (const [stop, color] of [
      [0, '#682c53'],
      [0.09, '#ffdb68'],
      [0.17, '#fff7bd'],
      [0.23, hue],
      [0.38, '#fff'],
      [0.54, '#fff9d3'],
      [0.68, hue],
      [0.87, hue],
      [1, '#4b2059'],
    ])
      shade.addColorStop(stop, color)
    c.fillStyle = shade
    c.fillRect(0, -width / 2, Math.hypot(b - y, a - x), width)
    c.restore()
  }
  if (closed(path)) points.pop()
  for (const [i, [x, y]] of points.entries()) {
    const head = i === points.length - 1 && !closed(path)
    gem(c, x, y, width * (head ? 1.08 : 0.81), hue)
    if (head) star(c, x - 5, y - 5, width * 0.53, 0.22, 'white')
  }
  c.restore()
}
function flow(c, points, seconds, hue, high) {
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1],
      [b, d] = points[i]
    const length = Math.hypot(b - x, d - y)
    c.save()
    c.translate(x, y)
    c.rotate(Math.atan2(d - y, b - x))
    const progress = (seconds * (high ? 2.15 : 1.57) + i * 0.31) % 1
    const a = progress * length
    const intensity = Math.sin(progress * Math.PI)
    haze(c, a, 0, high ? 53 : 37, hue + '9c')
    star(c, a, 0, (high ? 26 : 19) * intensity, 0.15, 'white')
    if (high) {
      // Project a helix around the cord, fading its far side.
      for (const side of [-1, 1]) {
        const phase = seconds * 5.4 + i * Math.PI
        c.beginPath()
        for (let j = 0; j <= 20; j++) {
          const f = j / 20
          c.lineTo(f * length, side * Math.sin(f * Math.PI + phase) * Math.sin(f * Math.PI) * 34)
        }
        c.globalAlpha = 0.7 + side * 0.28 * Math.sin(phase)
        c.lineWidth = 5
        c.strokeStyle = side === 1 ? '#ffb420' : '#fffddc'
        c.stroke()
      }
    }
    c.restore()
  }
}
export function trail(board, reduced, color) {
  const field = document.createElement('div')
  field.className = 'spell'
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
      flow(c, points, seconds, hue, high)
      const [x, y] = points.at(-1)
      const radius = high ? 62 : hit?.count >= 5 ? 49 : 36
      const count = high ? 6 : 3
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
      if (high || hit?.shape) haze(c, x, y, 81, hue + '79')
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
