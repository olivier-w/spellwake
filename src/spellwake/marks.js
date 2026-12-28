import { towers } from './game.js'
import { modeOf, vertical } from './campaign.js'
export const marker = { tide: 1, vine: 2, storm: 3, wisp: 4, ice: 5, tiles: 6, beam: 7 }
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
  if (tower === 4) {
    circle(c, 0, 7, 32, '#563523')
    shape('M0 1Q-40 -52 -39 -16Q-40 8 0 12Q40 8 39 -16Q40 -52 0 1', '#bcfff0', '#22455d', 5)
    circle(c, 0, 12, 21, '#ff9021')
    circle(c, 0, 11, 16, '#fffb90')
    circle(c, 0, -12, 11, '#392237')
    circle(c, -3, 6, 7, '#fff')
  }
  if (tower === 5) {
    shape(
      'M0 -41L34 -13 22 19 0 39 -22 19 -34 -13Z',
      gradient(c, -38, 36, '#fbffff', '#65e7ff', '#323fb2'),
      '#16377b',
      5,
    )
    shape(
      thorn ? 'M0 -35L12 -8 0 25 -12 -8Z' : 'M5 -32L-13 0 4 3 -6 23 17 -6 1 -9Z',
      thorn ? '#fff' : '#16377b',
      '#deffff',
      2,
    )
  }
  if (tower === 6) {
    shape('M0 -39L39 0 0 39 -39 0Z', '#ffce6f', '#532546', 5)
    shape('M0 -24Q3 -3 24 0Q3 3 0 24Q-3 3 -24 0Q-3 -3 0 -24', '#d74180', '#962157')
  }
  if (tower === 7) {
    shape(
      'M0 -40L34 -17 23 26 0 37 -23 26 -34 -17Z',
      gradient(c, -30, 30, '#ffcc44', '#fff88c', '#f6792c'),
      '#642341',
      6,
    )
    shape('M-32 -17L0 -37 32 -17Z M-20 23H20L0 33Z', '#d74739', '#642341', 4)
    circle(c, 0, 3, 12, '#ffffdb')
  }
}
export function objectiveIcons() {
  return [1, 2, 3, 4, 5, 6, 7].map((t) => {
    const c = surface(100)
    c.translate(50, 50)
    mark(c, t)
    return c.canvas.toDataURL()
  })
}
export function glyphs(chapter = 0) {
  return [0, 1, 2, 3].map((i) => itemTexture(i, chapter).toDataURL())
}
export function drawMarkers(c, s, hit, remove, drop, previous) {
  if (!s.marks.length && !previous?.marks.length) return
  const moving = previous && drop < 1
  const source = moving ? previous : s
  const mode = modeOf(towers[s.tower], source)
  const result = previous && !moving ? null : hit?.objective
  if (mode === 'beam' && hit && !previous) {
    const end = hit.cleared[hit.count - 1]
    const col = vertical(towers[s.tower], source)
    const offset = 200 * (col ? end % 5 : Math.floor(end / 5)) + 100
    c.save()
    if (col) c.transform(0, 1, 1, 0, 0, 0)
    c.globalAlpha = 1 - remove
    const halo = gradient(c, offset - 73, offset + 73, '#ffb40000', '#ffbb416e', '#ffb40000')
    c.fillStyle = halo
    c.fillRect(0, offset - 73, 1000, 146)
    c.fillStyle = '#ffef94'
    c.fillRect(0, offset - 4, 1000, 8)
    c.restore()
  }
  source.marks.forEach((i, k) => {
    const x = ((i % 5) + 0.5) * 200,
      y = (Math.floor(i / 5) + 0.5) * 200
    const next = result?.moves[k] ?? i
    const cut = source.thorns.includes(i) && result && !result.thorns.includes(i)
    const done = next < 0 || (mode === 'tide' && next >= 20)
    const highlight = done || cut || (mode === 'tide' && next > i)
    if (moving && next < 0) return
    c.save()
    if (remove && next < 0) c.globalAlpha = 1 - remove
    if (mode === 'vine') {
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
      const wrap = mode === 'storm' && Math.abs(next - i) === 4 ? Math.sign(i - next) : 0
      const dx = moving ? ((next % 5) - (i % 5) + wrap * 5) * 200 * t : 0
      const dy = moving ? (Math.floor(next / 5) - Math.floor(i / 5)) * 200 * t : 0
      if (mode === 'ice' || mode === 'tiles') {
        const frozen = (moving ? s : source).thorns.includes(i)
        c.beginPath()
        c.roundRect(x - 87, y - 87, 174, 174, 35)
        c.lineWidth = frozen ? 13 : 6
        c.strokeStyle = highlight
          ? '#ffed84'
          : mode === 'tiles'
            ? '#ffbc74'
            : frozen
              ? '#bbfcff'
              : '#72cafe'
        c.stroke()
        if (frozen) {
          c.fillStyle = '#83eaff40'
          c.fill()
        }
      }
      c.translate(x - 59 + dx, y - 56 + dy)
      if (moving && wrap) {
        c.save()
        c.translate(-1000 * wrap, 0)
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
    mark(c, marker[mode], (moving ? s : source).thorns.includes(i))
    c.restore()
  })
}
