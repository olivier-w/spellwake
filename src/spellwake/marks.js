import { circle, gradient, surface } from '../landscape.js'
import { itemTexture } from './paint.js'

// The same symbols appear on the board and in the wizard's objective tray.
export function mark(c, tower, thorn = false) {
  function shape(d, fill, stroke, width = 4) {
    const path = new Path2D(d)
    c.fillStyle = fill
    c.fill(path)
    c.strokeStyle = stroke
    c.lineWidth = width
    c.lineJoin = 'round'
    c.stroke(path)
  }
  if (tower === 1) {
    circle(c, 0, 0, 36, '#114567')
    circle(c, 0, 0, 32, '#fdd884')
    const g = c.createRadialGradient(-11, -14, 2, 0, 0, 28)
    g.addColorStop(0, '#fff')
    g.addColorStop(0.44, '#d3ffff')
    g.addColorStop(0.8, '#78d3f9')
    g.addColorStop(1, '#8464cc')
    circle(c, 0, 0, 28, g)
    circle(c, -9, -10, 8, 'white')
    shape('M-12 9 L0 17 12 9 0 26Z', '#0978ac', '#0978ac', 1)
  }
  if (tower === 2) {
    shape(
      'M-27 31Q-42 -28 34 -33Q41 27 -27 31',
      gradient(c, -27, 32, '#c4f477', '#379951', '#165338'),
      '#10371c',
      5,
    )
    shape('M-29 30L17 -16 -21 33Z', '#eff889', '#eefd9e', 2)
    if (thorn) shape('M-37 -9L-12 -5 6 -34 12 -6 31 -1 10 9 -5 34 -11 7Z', '#c15c32', '#542124', 3)
  }
  if (tower === 3) {
    shape(
      'M-20 19C-49 17 -48 -14 -25 -14C-19 -41 18 -40 22 -15C46 -18 47 16 25 19Z',
      gradient(c, -33, 15, '#9478de', '#423985', '#23174b'),
      '#291842',
      4,
    )
    shape('M-2 -13L16 -13 5 3 16 3 -11 36 -6 13 -19 13Z', '#ffdf4e', '#7a4336', 2)
  }
}
export function objectiveIcons() {
  return [1, 2, 3].map((t) => {
    const c = surface(100)
    c.translate(50, 50)
    mark(c, t)
    return c.canvas.toDataURL()
  })
}
export function glyphs() {
  return [0, 1, 2, 3].map((i) => itemTexture(i).toDataURL())
}
export function drawMarkers(c, s, hit, remove, drop, previous) {
  if (!s.marks.length && !previous?.marks.length) return
  const moving = previous && drop < 1
  const source = moving ? previous : s
  const result = previous && !moving ? null : hit?.objective
  source.marks.forEach((i, k) => {
    const x = ((i % 5) + 0.5) * 200,
      y = (Math.floor(i / 5) + 0.5) * 200
    const next = result?.moves[k] ?? i
    const cut = source.thorns.includes(i) && result && !result.thorns.includes(i)
    const done = next < 0 || (s.tower === 1 && next >= 20)
    const highlight = done || cut || (s.tower === 1 && next > i)
    if (moving && next < 0) return
    c.save()
    if (remove && next < 0) c.globalAlpha = 1 - remove
    if (s.tower === 2) {
      c.translate(x, y)
      const thorn = source.thorns.includes(i) && !(moving && cut)
      const vine = new Path2D('M-80 -59 Q-100 -23 -80 12 T-82 62 Q-55 88 -12 76 T71 74')
      c.strokeStyle = '#113420'
      c.lineWidth = 13
      c.stroke(vine)
      c.lineWidth = 7
      c.strokeStyle = highlight && !moving ? '#ffde72' : thorn ? '#975233' : '#489442'
      c.stroke(vine)
      if (!thorn) {
        c.fillStyle = '#92c744'
        c.fill(new Path2D('M55 74 Q65 42 92 47 Q86 69 55 74 M-80 43 Q-58 44 -58 69 Q-79 61 -80 43'))
      } else {
        c.fillStyle = '#743825'
        c.fill(new Path2D('M-81 15 L-65 10 -82 0 M-2 74 L-11 58 -19 75'))
      }
      c.translate(-60, -56)
    } else {
      const t = 1 - (1 - drop) ** 2
      const dx = moving && s.tower === 3 ? 200 * t : 0
      const dy = moving && s.tower === 1 ? (next - i) * 40 * t : 0
      c.translate(x - 59 + dx, y - 56 + dy)
      if (dx && i % 5 === 4) {
        c.save()
        c.translate(-1000, 0)
        mark(c, 3)
        c.restore()
      }
    }
    if (highlight && !moving) {
      c.shadowColor = '#fff475'
      c.shadowBlur = 22
      circle(c, 0, 0, 46, '#ffbc38')
    }
    if (moving && done) c.globalAlpha = 1 - drop ** 3
    const size = highlight && !moving ? 1.07 : 0.94
    c.scale(size, size)
    mark(c, s.tower, s.tower === 2 && (moving ? s : source).thorns.includes(i))
    c.restore()
  })
}
