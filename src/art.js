import { circle, gradient, poly, grain, surface } from './landscape.js'
import { random } from './rules.js'
const tau = Math.PI * 2
export const colors = ['#e84235', '#149559', '#f9990e', '#4070dd']
function symbol(c, id) {
  const fill = (path, col) => {
    c.fillStyle = col
    c.fill(new Path2D(path))
  }
  function oval(x, y, w, h, col, r = 0) {
    c.beginPath()
    c.ellipse(x, y, w, h, r, 0, tau)
    c.fillStyle = col
    c.fill()
  }
  c.save()
  c.translate(128, 126)
  if (id === 0) {
    c.rotate(0.23)
    for (let i = 0; i < 5; i++) {
      c.rotate(tau / 5)
      fill(
        'M0 7 C-65 -35 -40 -89 0 -82 C42 -88 58 -27 0 7',
        gradient(c, -83, -4, '#ff8367', '#fa463e', '#c82224'),
      )
      fill('M0 -17 Q-19 -51 -6 -58 Q1 -59 0 -17', '#ff988162')
    }
    circle(c, 0, 2, 31, '#c7281d')
    circle(c, 0, 0, 27, '#ffbd29')
    circle(c, -3, -4, 20, '#ffdb4e')
    for (let i = 0; i < 9; i++) {
      c.rotate(tau / 9)
      circle(c, 0, -37, 3.4, '#ffd669')
    }
  }
  if (id === 1) {
    c.translate(6, -3)
    c.rotate(0.7)
    fill(
      'M0 87 Q-110 24 -22 -62 Q-5 -79 1 -99 C21 -61 102 22 0 87',
      gradient(c, -84, 75, '#89cb42', '#28ae56', '#087554'),
    )
    fill('M0 87 Q-4 5 1 -99 C21 -61 102 22 0 87', '#00684c51')
    fill(
      'M-5 104 Q-2 88 -3 58 Q-29 40 -41 14 L-3 46 L-2 20 Q-22 4 -32 -17 L-2 9 L0 -63 L4 -14 L24 -34 L4 -4 L5 29 L39 -6 Q27 19 5 40 L4 105Z',
      '#fff5c1',
    )
  }
  if (id === 2) {
    c.rotate(0.11)
    for (let i = 0; i < 12; i++) {
      c.rotate(tau / 12)
      oval(0, -72, 7.2, 15.8, '#ff9c0a')
    }
    circle(c, 0, 0, 49, gradient(c, -47, 46, '#ffce24', '#ff8905'))
    circle(c, -2, -4, 41, gradient(c, -41, 40, '#ffe158', '#ffac0f'))
    oval(-20, -24, 12, 5, '#fff7aa', -0.57)
  }
  if (id === 3) {
    c.rotate(-0.12)
    for (let s = 0; s < 2; s++) {
      c.scale(-1, 1)
      fill('M3 2 Q68 -20 59 42 Q43 90 9 47 L0 15Z', gradient(c, 0, 69, '#343dab', '#4989ec'))
      fill(
        'M6 19 C25 19 88 30 81 -52 Q78 -87 36 -57 Q10 -37 6 -6Z',
        gradient(c, -67, 24, '#66c9ff', '#3381f4', '#3942ba'),
      )
      fill('M12 -32 Q6 -52 25 -66 Q12 -47 15 -32', '#26358a')
      circle(c, 25, -65, 5, '#253593')
      oval(54, -34, 12, 20, '#99deff', 0.74)
      oval(36, 36, 8, 12, '#84c2ff', -0.63)
    }
    oval(0, 8, 10, 44, '#242869')
    circle(c, 0, -27, 11, '#243787')
  }
  c.restore()
}
export function tileTexture(id, icon = false) {
  const c = surface(256)
  if (!icon) {
    c.fillStyle = gradient(c, 0, 256, '#fffef1', '#fff4da', '#ffedc3')
    c.fillRect(0, 0, 256, 256)
    c.shadowColor = '#ad62194a'
    c.shadowBlur = 4
    c.shadowOffsetY = 5
  } else {
    c.translate(-58, -58)
    c.scale(1.45, 1.45)
  }
  symbol(c, id)
  if (!icon) grain(c, random(id), 6)
  return c.canvas
}
export function planet(id) {
  const c = surface(256)
  const palette = [
    ['#fff391', '#ff9663', '#e84149', '#762469'],
    ['#cbffff', '#50eade', '#009ab9', '#1a337e'],
    ['#fffdd6', '#ffdf70', '#f19524', '#a9422a'],
  ][id]
  const light = c.createRadialGradient(82, 61, 0, 115, 109, 159)
  palette.forEach((col, i) => light.addColorStop([0, 0.36, 0.68, 1][i], col))
  circle(c, 128, 128, 128, light)
  c.translate(128, 128)
  c.rotate([-0.45, 0.55, 0.06][id])
  if (id === 0) {
    for (let i = 0; i < 3; i++) {
      c.fillStyle = '#ffe2c57d'
      c.beginPath()
      c.ellipse(0, -32 + i * 28, 101, 6 + i * 2, 0.05, 0, tau)
      c.fill()
    }
  }
  if (id === 1) {
    circle(c, 1, 0, 52, '#e5ffff9f')
    circle(c, 14, -11, 46, '#20bfd5')
  }
  if (id === 2) {
    const pts = []
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? 21 : 68
      pts.push(Math.cos((i * tau) / 8) * r, Math.sin((i * tau) / 8) * r)
    }
    poly(c, pts, '#ffffdc')
  }
  return c.canvas
}
export const radii = [0.154, 0.284, 0.416]
export function dial() {
  const c = surface(1200)
  c.translate(600, 600)
  const gold = gradient(c, -600, 600, '#ffedbd', '#bc8548', '#fff8ba', '#c8905d', '#ffda8b')
  const ring = (r, width, col) => {
    c.strokeStyle = col
    c.lineWidth = width
    c.beginPath()
    c.arc(0, 0, r, 0, tau)
    c.stroke()
  }
  circle(c, 0, 0, 600, '#452738')
  circle(c, 0, -4, 596, gold)
  circle(c, 0, 0, 584, gradient(c, -600, 600, '#373667', '#121634', '#282551'))
  ring(576, 3, '#edc084')
  ring(555, 2, '#b78859')
  for (let i = 0; i < 180; i++) {
    c.rotate(tau / 180)
    c.fillStyle = gold
    c.fillRect(-1.5, 558, 3, i % 5 ? 7 : 14)
  }
  const rng = random(992)
  for (let i = 0; i < 850; i++) {
    const a = rng() * tau,
      r = Math.sqrt(rng()) * 552
    circle(c, Math.sin(a) * r, Math.cos(a) * r, rng() ** 4 * 2 + 0.55, '#fff5d68f')
  }
  for (const radius of radii) {
    const r = radius * 1200
    ring(r, 36, '#0d0d2b97')
    ring(r - 17, 2, '#eac37973')
    ring(r + 17, 2, '#eac37973')
    ring(r, 4, gold)
  }
  for (let j = 0; j < 6; j++) {
    c.rotate(tau / 6)
    c.fillStyle = gold
    c.fillRect(-2, 82, 4, 466)
    c.save()
    c.rotate(tau / 12)
    for (const r of [185, 340, 499]) {
      poly(c, [-11, r, 0, r - 24, 11, r, 0, r + 24], gold)
      circle(c, 0, r, 5, '#362852')
    }
    c.restore()
  }
  for (let j = 0; j < 24; j++) {
    c.rotate(tau / 24)
    poly(c, [-8, 63, 0, j % 2 ? 95 : 134, 8, 63], gold)
  }
  ring(64, 6, gold)
  circle(c, 0, 0, 54, gradient(c, -60, 50, '#ffffb6', '#ffae50', '#d5703e'))
  const glow = c.createRadialGradient(0, 0, 30, 0, 0, 152)
  glow.addColorStop(0, '#fff4ab8f')
  glow.addColorStop(1, '#ffae3000')
  circle(c, 0, 0, 152, glow)
  grain(c, rng, 12)
  return c.canvas
}
