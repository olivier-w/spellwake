import { atlasColors, places } from './journey.js'
import { animateScene, sails } from './weather.js'

export const width = 444,
  height = 887
// Keep effects and landmarks in the same coordinate system on every screen.
export function drawPlace(c, page) {
  const image = document.querySelector('#lands').children[Math.floor(page / 4)]
  const slice = image.naturalWidth / 4
  c.drawImage(image, (page % 4) * slice + 2, 0, slice - 4, image.naturalHeight, 0, 0, width, height)
}
export function thumbnail(c, page) {
  c.width = 144
  c.height = 112
  const ctx = c.getContext('2d')
  ctx.scale(144 / width, 144 / width)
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
export function sky(canvas, tower, won, weather) {
  const page = Math.floor(tower / 5)
  const sceneWidth = canvas.clientWidth || innerWidth
  const sceneHeight = canvas.clientHeight || innerHeight
  const frame = framing(tower % 5, sceneWidth / sceneHeight)
  const { x, y, viewHeight, viewWidth, part } = frame
  const w = Math.min(Math.ceil(sceneWidth * devicePixelRatio), 1920)
  const h = Math.min(Math.ceil(sceneHeight * devicePixelRatio), 1920)
  canvas.width = w
  canvas.height = h
  const c = canvas.getContext('2d')
  c.save()
  c.scale(w / viewWidth, h / viewHeight)
  c.translate(-x, -y)
  drawPlace(c, page)
  if (!weather && places[page].mill) sails(c, places[page].mill, 0)
  c.restore()
  const [, , light, , dark] = atlasColors[page]
  if (!weather) {
    c.fillStyle = dark + '8f'
    c.fillRect(0, 0, w, h)
    return
  }
  const tint = ['#180b39', '#235dc1', '#ffad52', '#cb357a', '#7449f3'][part]
  c.fillStyle = won ? light + '3c' : tint + (part ? '1c' : '08')
  c.fillRect(0, 0, w, h)
  const shade = c.createLinearGradient(0, 0, 0, h)
  for (const [f, alpha] of [
    [0, '20'],
    [0.11, '54'],
    [0.32, '19'],
    [0.64, '14'],
    [0.84, '56'],
    [1, '95'],
  ])
    shade.addColorStop(f, dark + alpha)
  c.fillStyle = shade
  c.fillRect(0, 0, w, h)
  return animateScene(weather, page, frame)
}
