import { random } from '../rules.js'
import { places } from './journey.js'
import { sails } from './weather.js'
import { panorama } from './panorama.js'

export const width = 444,
  height = 887
// Keep effects and landmarks in the same coordinate system on every screen.
export function drawPlace(c, page, margin = 0) {
  panorama(c, page, margin)
}
export function thumbnail(c, page) {
  c.width = 192
  c.height = 144
  const ctx = c.getContext('2d')
  ctx.scale(192 / width, 192 / width)
  ctx.translate(0, -70)
  drawPlace(ctx, page)
  if (places[page].mill) sails(ctx, places[page].mill, 0)
}
export function framing(part, ratio) {
  // Move closer to the landmark on each successive visit.
  const zoom = 1 + part * 0.041
  const viewWidth = Math.min(width, height * ratio) / zoom
  const viewHeight = height / Math.max(1, ratio / 0.68) / zoom
  const x = (width - viewWidth) * [0.5, 0.12, 0.86, 0.32, 0.58][part]
  const y = (height - viewHeight) * (ratio > 0.78 ? 0.1 : [0, 0.07, 0.41, 0.22, 0.05][part])
  return { x, y, viewHeight, viewWidth, part }
}
// A quiet valley at the outside edges leaves the board and its labels on open paper.
export function sky(canvas, tower) {
  const w = canvas.clientWidth || innerWidth
  const h = canvas.clientHeight || innerHeight
  const ratio = Math.min(devicePixelRatio, 2, 2560 / Math.max(w, h))
  canvas.width = Math.round(w * ratio)
  canvas.height = Math.round(h * ratio)
  const c = canvas.getContext('2d')
  c.scale(ratio, ratio)
  const chapter = Math.floor(tower / 5)
  const rng = random(83 + chapter)
  const frame = framing(tower % 5, w / h)
  const drift = frame.x + frame.part * 12
  const landscape = w / h > 1 && h <= 550
  const depth = Math.min(230, h * 0.23)
  const space = landscape ? w : Math.min(540, w * 0.97, 0.68 * h)
  const margin = (w - space) / 2
  const colors = [2, 3, 12, 13, 15, 16].includes(chapter)
    ? ['#eff1ef', '#e4ebeb', '#c4d7df', '#a6c3cc', '#7fa3b1']
    : [4, 5, 7, 10, 17, 18].includes(chapter)
      ? ['#f7efe4', '#f0e1d4', '#e8c9b5', '#cea298', '#a27f82']
      : ['#f0f2e9', '#e2ede3', '#c3dcd1', '#9fc6b9', '#70a497']
  const fill = (d, color) => {
    c.fillStyle = color
    c.fill(new Path2D(d))
  }
  function tree(x, y, size, color) {
    c.save()
    c.translate(x, y)
    c.scale(size / 100, size / 100)
    fill('M-3 1V-16H-25Q-14-34-12-45L-20-43Q-7-66 0-100Q6-68 19-44L12-45Q15-33 25-16H3V1Z', color)
    c.restore()
  }
  function observatory(x, y, scale) {
    c.save()
    c.translate(x, y)
    c.scale(scale, scale)
    fill('M-24 8V-26h17v-29H15v32h14V8Z', colors[3])
    fill('M-68 34Q-34 -4 3 -3Q39 -6 62 23L72 59H-44Z', colors[3])
    fill('M-31-24-16-42-1-24ZM-13-53Q1-72 4-96Q8-74 21-53ZM13-22 22-41 34-22Z', colors[4])
    fill('M4-95V-108Q16-110 24-104L12-104 4-99Z', '#e49b75')
    fill('M0-35V-43a4 4 0 0 1 8 0V-35ZM-19-9v-8h6v8Z', '#fff9d8')
    c.restore()
  }
  function cloud(x, y, size) {
    c.save()
    c.translate(x, y)
    c.scale(size, size)
    fill(
      'M-80 0Q-79-11 -59-10C-54-36-31-29-26-27C-15-70 30-58 30-20Q49-30 62-7Q80-8 81 0Z',
      '#fffdf6',
    )
    fill('M-44 7H17L23 10H-43Q-48 9 -44 7M30 7H44Q47 9 44 10H33Z', '#fffdf6')
    c.restore()
  }
  if (margin > 160) {
    const scale = Math.min(depth / 190, margin / 290)
    c.save()
    c.translate(margin * 0.44, h * 0.28)
    c.scale(scale, scale)
    fill('M-4-47A46 46 0 1 0 43 17A53 53 0 0 1-4-47Z', '#f6e2ac')
    c.restore()
    cloud(margin * 0.33, h * 0.28 + 43 * scale, scale * 0.96)
    cloud(w - margin * 0.44, h * 0.36, scale * 1.1)
    cloud(w - margin * 0.71, h * 0.36 + 28 * scale, scale * 0.46)
  }
  const spire = w - margin * 0.42
  for (let layer = 0; layer < 4; layer++) {
    const color = colors[layer]
    const skyline = (x) => {
      const edge =
        Math.max(0, 1 - Math.min(x, w - x) / Math.max(100, margin)) * Math.min(1, margin / 150)
      const curve = Math.cos((x + drift) / 106 + layer * 2.2) + Math.sin((x + drift) / 57 - layer)
      return h - depth * (0.48 - layer * 0.157 + curve * 0.055 + edge * (1.55 - layer * 0.24))
    }
    if (margin > 135 && layer === 2)
      observatory(spire, skyline(spire) - depth * 0.053, Math.min(margin / 220, depth / 163))
    c.beginPath()
    c.moveTo(0, h)
    for (let x = 0; x < w + 8; x += 8) c.lineTo(x, skyline(x))
    c.lineTo(w, h)
    c.fillStyle = color
    c.fill()
    for (let x = 0; x < w; x += (7 + layer * 3) * (1 + rng())) {
      const outside = Math.min(x, w - x) < margin - 28
      if (!outside && layer < 3) continue
      if (margin > 135 && layer === 2 && Math.abs(x - spire) < 32) continue
      const size = depth * (outside ? 0.19 : 0.05) * (0.54 + rng()) * (1 + layer * 0.32)
      if (rng() < 0.65) tree(x, skyline(x) + 2, size, color)
    }
  }
  // Group the few visible stars. Leave the center clear at all aspect ratios.
  if (margin < 82) return
  for (const [u, v, r] of [
    [0.16, 0.12, 4],
    [0.27, 0.1, 7],
    [0.77, 0.3, 5],
    [0.71, 0.34, 3],
    [0.48, 0.57, 6],
    [-0.74, 0.16, 9],
    [-0.8, 0.19, 4],
    [-0.32, 0.22, 4],
    [-0.58, 0.46, 6],
    [-0.16, 0.45, 4],
  ]) {
    const x = u < 0 ? w + margin * u : margin * u
    const y = h * v
    c.save()
    c.translate(x, y)
    c.scale(r, r)
    fill(
      'M0-1.3Q.15-.16 1 0Q.15.16 0 1.3Q-.15.16-1 0Q-.15-.16 0-1.3',
      r > 5 ? '#ead5a5' : colors[2],
    )
    c.restore()
  }
}
