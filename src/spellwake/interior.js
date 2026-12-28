import { draw } from './craft.js'
import { towerOf } from './manor.js'
import { drawPlace, width, height } from './sky.js'

export const dyes = [
  ['#ffad71', '#ce3849', '#6d1532'],
  ['#affffc', '#2aaacb', '#204582'],
  ['#d8fa77', '#43ab68', '#135448'],
  ['#c6d6ff', '#7764d5', '#37296b'],
  ['#fff99d', '#ff9f26', '#b33e3f'],
]

// The 4 by 4 sheets have a narrow inset to keep neighboring tiles out of the mipmaps.
export function sample(sheet, cell) {
  const img = document.getElementById(sheet)
  const size = img.naturalWidth / 4
  const inset = sheet === 'materials' ? 4 : 1
  return draw(Math.round(size), Math.round(size), (c) => {
    c.drawImage(
      img,
      (cell % 4) * size + inset,
      Math.floor(cell / 4) * size + inset,
      size - 2 * inset,
      size - 2 * inset,
      0,
      0,
      size,
      size,
    )
  })
}
const icons = new Map()
export function icon(id) {
  if (!icons.has(id)) {
    const slot = id % 4
    const tower = towerOf(id)
    let art
    if (id < 0) art = sample('keepsakes', 11 - id)
    else if (slot === 0 || slot === 2) art = sample('keepsakes', tower + (slot === 2 ? 5 : 0))
    else
      art = draw(192, 192, (c) => {
        if (slot === 3) {
          c.translate(96, 94)
          c.rotate(-0.24)
          c.scale(1, 0.68)
          c.translate(-96, -96)
        }
        c.fillStyle = '#7d381f'
        c.fillRect(6, 25, 180, 147)
        c.fillStyle = '#ffda84'
        c.fillRect(6, 21, 180, 145)
        c.drawImage(textile(id), 13, 28, 166, 131)
      })
    icons.set(id, art.toDataURL())
  }
  return icons.get(id)
}
export function textile(id) {
  const t = towerOf(id)
  if (id % 4 === 3) {
    const tile = sample('materials', 12 + (t % 4))
    return draw(512, 256, (c) => {
      c.drawImage(tile, 0, 0, 512, 256)
      if (t === 4) {
        c.globalCompositeOperation = 'color'
        c.fillStyle = '#ff9d25'
        c.fillRect(0, 0, 512, 256)
        c.globalCompositeOperation = 'screen'
        c.fillStyle = '#ff9d2536'
        c.fillRect(0, 0, 512, 256)
      }
    })
  }
  const canvas = draw(width, height, (c) => drawPlace(c, [17, 12, 1, 5, 18][t]))
  return draw(400, 300, (c) => c.drawImage(canvas, 0, [0, 0, 60, 0, 0][t], width, 333, 0, 0, 400, 300))
}
