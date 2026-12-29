import { circle, gradient, haze, surface } from '../landscape.js'
import { catLayout, walk, fishLeft } from './catwalk.js'
import { treasure } from './effects.js'
import { drawRelic } from './paint.js'
import { sample } from './interior.js'
import { cord } from './trail.js'

const pads = []
function stone(kind) {
  if (pads[kind]) return pads[kind]
  const c = surface(220)
  const [shine, face, base] = [
    ['#739ec1', '#344d80', '#202655'],
    ['#b1fff1', '#259899', '#0c445d'],
    ['#fff6ab', '#cb7d28', '#7e3d45'],
    ['#8880ba', '#493a78', '#301e54'],
  ][kind]
  for (const [x, y, w, r, paint] of [
    [5, 12, 210, 39, base],
    [5, 3, 210, 39, gradient(c, 5, 204, shine, base, shine)],
    [10, 9, 200, 34, gradient(c, 8, 205, face, base)],
    [14, 17, 192, 32, gradient(c, 17, 201, base, face)],
  ]) {
    c.fillStyle = paint
    c.beginPath()
    c.roundRect(x, y, w, w - 8, r)
    c.fill()
  }
  const tile = sample('materials', 6)
  c.clip()
  c.globalAlpha = 0.26
  c.drawImage(tile, 0, 0, 220, 220)
  c.globalAlpha = 1
  haze(c, 76, 32, 158, '#c7eaff3d')
  for (const x of [29, 191]) for (const y of [29, 183]) circle(c, x, y, 4, shine)
  return (pads[kind] = c.canvas)
}
function paw(c, x, y, color) {
  circle(c, x, y + 6, 12, color)
  for (const i of [-1, 0, 1]) circle(c, x + i * 13, y - 12 + Math.abs(i) * 5, 5, color)
}
const cats = []
export function drawWalk(c, t, s, { path, hit, remove, previous, drop, shake, recoil, intro }) {
  const layout = catLayout(t, s)
  const route = hit && !previous ? hit.links : shake.length ? shake : path
  const cat = route.at(-1) ?? layout.indexOf('C')
  const key = route.includes(layout.indexOf('K'))
  const hungry = fishLeft(layout, route) > 0
  const steps = route.length ? route : [cat]
  c.save()
  c.globalAlpha = previous ? drop : intro
  c.translate(12 * recoil, 0)
  for (const [i, cell] of [...layout].entries()) {
    const x = (i % 5) * 200 + 100,
      y = Math.floor(i / 5) * 200 + 100
    const lit = route.includes(i)
    const next = walk(layout, steps, i).length > steps.length
    const pad = lit || cat === i ? 2 : next ? 1 : cell === '#' ? 3 : 0
    c.drawImage(stone(pad), x - 100, y - 100, 200, 200)
    if (cell === '#') {
      c.save()
      c.translate(x, y)
      c.scale(i % 2 ? 1 : -1, 1)
      treasure(c, 7, 0, 0, 163)
      treasure(c, 5, 54, 51, 65)
      c.restore()
    }
    if (cell === 'G' && !key) treasure(c, 15, x, y, 171)
    if (cell === 'H') {
      const house = document.getElementById('controls')
      const size = house.naturalWidth / 4
      if (!hungry) haze(c, x, y, 112, '#ffe474')
      c.drawImage(house, size, size, size, size, x - 85, y - 89, 170, 170)
    }
    if (cell === 'F' && !lit) {
      haze(c, x, y, 90, '#76ffeab0')
      drawRelic(c, 36, x - 79, y - 80, 158)
    }
    if (cell === 'K' && !key) drawRelic(c, 46, x - 75, y - 75, 150)
    if (next && (cell === '.' || cell === 'G')) {
      c.save()
      c.translate(x, y)
      c.rotate(Math.atan2((i % 5) - (cat % 5), Math.floor(cat / 5) - Math.floor(i / 5)))
      c.scale(1.45, 1.45)
      paw(c, 0, 0, '#aaffed')
      c.restore()
    }
  }
  if (route.length > 1) cord(c, route, null, '#ffc14c')
  const id = (s.step + Math.floor(s.tower / 5)) % 4
  cats[id] ??= sample('keepsakes', 12 + id)
  const x = (cat % 5) * 200 + 100,
    y = Math.floor(cat / 5) * 200 + 94
  haze(c, x, y, 109, '#ffcc53')
  c.translate(x, y - 44 * Math.sin(remove * Math.PI))
  c.rotate(Math.sin(remove * Math.PI * 2) * 0.16)
  c.drawImage(cats[id], -101, -106, 202, 202)
  c.restore()
}
