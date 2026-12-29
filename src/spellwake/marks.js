import { towers } from './game.js'
import { modeOf, vertical } from './campaign.js'
export const marker = { tide: 1, vine: 2, storm: 3, wisp: 4, ice: 5, tiles: 6, beam: 7 }
import { circle, gradient, surface } from '../landscape.js'
import { bramble, treasure, scatter } from './effects.js'
import { itemTexture } from './paint.js'

// The same symbols appear on the board and in the wizard's objective tray.
function mark(c, id, thorn) {
  const index = id === marker.vine && !thorn ? 5 : id === marker.tiles ? 6 : id - 1
  treasure(c, index, 0, 0, id === marker.tide ? 108 : 98)
  if (id === marker.ice && !thorn) {
    c.lineWidth = 5
    c.strokeStyle = '#1a497e'
    c.stroke(new Path2D('M9 -30L-9 0 3 3 -9 30'))
  }
}
export function objectiveIcons() {
  return [1, 2, 3, 4, 5, 6, 7].map((t) => {
    const c = surface(100)
    c.translate(50, 50)
    mark(c, t, true)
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
    if (moving && (next < 0 || cut)) scatter(c, x - 49, y - 44, mode, drop)
    if (moving && next < 0) return
    c.save()
    if (remove && next < 0) c.globalAlpha = 1 - remove
    if (mode === 'vine') {
      c.translate(x, y)
      const thorn = source.thorns.includes(i) && !(moving && cut)
      bramble(c, thorn, highlight && !moving, highlight ? remove : 0)
      c.translate(-57, -51)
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
          const glaze = c.createLinearGradient(x - 87, y - 87, x + 87, y + 87)
          for (const [stop, tint] of [
            [0, '#eaffffbc'],
            [0.27, '#86ecff38'],
            [0.28, '#ffffff90'],
            [0.36, '#ffffff5e'],
            [0.37, '#89ecff30'],
            [0.85, '#1ca0ed40'],
            [1, '#cefcffbf'],
          ])
            glaze.addColorStop(stop, tint)
          c.fillStyle = glaze
          c.fill()
        }
      }
      if (mode === 'tide' && highlight) {
        const distance = (next - i) * 40
        if (!moving) {
          c.fillStyle = gradient(c, y - 56, y - 56 + distance, '#3ab8ff00', '#24cbff59', '#41ffff88')
          c.fillRect(x - 78, y - 56, 52, distance)
          c.fillStyle = '#00899e'
          c.save()
          c.translate(x - 52, y - 56 + distance)
          c.fill(new Path2D('M-24 -10 L0 9 L24 -10 L24 2 L0 24 L-24 2Z'))
          c.restore()
        } else {
          for (let n = 1; n <= 5; n++) {
            circle(
              c,
              x - 52 + 17 * Math.sin(n * 5 + drop * 6),
              y - 49 + dy - n * 22,
              (1 - drop) * (14 - n),
              '#9bedffcf',
            )
          }
          if (done) scatter(c, x - 52, y + distance - 43, 'tide', Math.max(0, drop * 2 - 1))
        }
      }
      c.translate(x - 52 + dx, y - 51 + dy)
      if (moving && next !== i && !wrap) {
        const lift = Math.sin(drop * Math.PI)
        if (mode === 'tide') c.scale(1 - lift * 0.17, 1 + lift * 0.22)
        if (mode === 'wisp') c.translate(0, -lift * 43)
        c.rotate(lift * (mode === 'storm' ? 0.18 : -0.16))
      }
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
    const size = highlight && !moving ? 1.12 : 0.93
    c.scale(size, size)
    mark(c, marker[mode], (moving ? s : source).thorns.includes(i))
    c.restore()
  })
}
