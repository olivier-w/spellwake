import { sets } from './relics.js'
import { gradient, surface } from '../landscape.js'
export const palette = ['#ff5772', '#00d6a2', '#ffb329', '#9873ff']
const tints = ['#ffcabf', '#acedd6', '#ffda8b', '#dac0ff']
export const sheets = () => Array.from(document.querySelectorAll('#relics img'))

// The four columns always use the same order, including the inventory and goal tray.
export function drawRelic(c, index, x, y, size) {
  const sheet = sheets()[Math.floor(index / 16)]
  const stride = sheet.naturalWidth / 4
  const col = index % 4,
    row = Math.floor(index / 4) % 4
  c.drawImage(sheet, col * stride + 1, row * stride + 1, stride - 2, stride - 2, x, y, size, size)
}

export function objectTexture(item, size = 256) {
  const c = surface(size)
  drawRelic(c, item, 3, 3, size - 6)
  return c.canvas
}

export function keyTexture(color) {
  const c = surface(256)
  const tint = tints[color]
  const shade = gradient(c, 0, 256, '#fffdfa', '#fff9e4', tint, tint)
  c.fillStyle = shade
  c.fillRect(0, 0, 256, 256)
  const lip = gradient(c, 12, 246, '#ffffff', '#fffef3', '#ffeec9', tint)
  c.beginPath()
  c.roundRect(14, 14, 228, 228, 36)
  c.fillStyle = lip
  c.fill()
  c.lineWidth = 4
  c.strokeStyle = gradient(c, 8, 246, '#ffffff', '#ffffffe8', '#fff9daab')
  c.stroke()
  c.beginPath()
  c.roundRect(22, 22, 212, 212, 29)
  c.fillStyle = gradient(c, 22, 234, tint, '#fff6e7', '#fffefa', '#fffdf4')
  c.fill()
  c.strokeStyle = gradient(c, 22, 234, '#4b1b4826', '#ac643814', '#ffffff')
  c.lineWidth = 2
  c.stroke()
  const pool = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  pool.addColorStop(0, '#48213170')
  pool.addColorStop(0.56, '#632a3c39')
  pool.addColorStop(1, '#9d636000')
  c.translate(132, 213)
  c.scale(82, 19)
  c.fillStyle = pool
  c.fillRect(-1, -1, 2, 2)
  return c.canvas
}

export function itemTexture(id, chapter = 0) {
  const c = surface(112)
  c.drawImage(keyTexture(id), 0, 0, 112, 112)
  c.shadowColor = '#36153999'
  c.shadowOffsetY = 4
  c.shadowBlur = 4
  drawRelic(c, sets[chapter][id], 11, 9, 90)
  return c.canvas
}
