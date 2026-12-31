import { sets } from './relics.js'
import { surface } from '../landscape.js'
import { illustrate, pigments } from './relic-art.js'

export const palette = pigments.map((colors) => colors[0])

// One drawing serves the board, objective bar and relic gallery.
export function drawRelic(c, index, x, y, size) {
  c.save()
  c.translate(x, y)
  c.scale(size / 100, size / 100)
  c.lineCap = c.lineJoin = 'round'
  illustrate(c, index)
  c.restore()
}

export function objectTexture(item, size = 256) {
  const c = surface(size)
  drawRelic(c, item, 0, 0, size)
  return c.canvas
}

export function itemTexture(id, chapter = 0) {
  return objectTexture(sets[chapter][id], 112)
}
