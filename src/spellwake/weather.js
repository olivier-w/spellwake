import { circle, poly, haze } from '../landscape.js'
import { random } from '../rules.js'
import { places, atlasColors } from './journey.js'

const tau = 2 * Math.PI
const fract = (n) => n - Math.floor(n)
function sprite(c, id, x, y, size, angle = 0) {
  const atlas = document.querySelector('#waypoints')
  const cell = atlas.naturalWidth / 4
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.drawImage(
    atlas,
    (id % 4) * cell + 2,
    Math.floor(id / 4) * cell + 2,
    cell - 4,
    cell - 4,
    -size / 2,
    -size / 2,
    size,
    size,
  )
  c.restore()
}

function glint(c, x, y, r, ink) {
  haze(c, x, y, 3.2 * r, ink + '70')
  poly(
    c,
    [
      x - r,
      y,
      x - r * 0.17,
      y - r * 0.17,
      x,
      y - 1.38 * r,
      x + r * 0.17,
      y - r * 0.17,
      x + r,
      y,
      x + r * 0.17,
      y + r * 0.17,
      x,
      y + 1.38 * r,
      x - r * 0.17,
      y + r * 0.17,
    ],
    ink,
  )
}

function landmark(c, p, t, ink) {
  const lava = p.weather === 'embers'
  const water = lava ? '#ffb526' : p.weather === 'bees' ? '#ffdf61' : '#e2fcff'
  c.save()
  c.globalCompositeOperation = 'screen'
  for (const [x, y] of p.lights) {
    const f = 0.5 + 0.27 * Math.sin(t * 2 + x) + 0.18 * Math.sin(t * 4 + y)
    c.globalAlpha = f
    haze(c, x, y, 14 + 25 * f, ink + 'ce')
    haze(c, x, y, 9 + 9 * f, '#ffedb6')
  }
  for (const [x, y, h, w] of p.falls ?? []) {
    for (let j = 0; j < Math.ceil(w * 0.5); j++) {
      const q = fract(j * 0.382 + t * (0.86 + fract(j * 0.612)) * (p.weather === 'bees' ? 0.5 : 1))
      const a = x + w * (fract(j * 0.764 + 1.4) - 0.5)
      c.globalAlpha = 0.37 * Math.sin(q * Math.PI)
      c.fillStyle = water
      c.fillRect(a, y + h * q * q, 0.9 + fract(j * 0.7), h * (0.045 + q * 0.12))
      c.globalAlpha = 0.22 * (1 - q)
      haze(c, a, y + h - q * 10, 6 + q * 4, water)
    }
  }
  for (const [x, y, w, h] of p.pools ?? []) {
    for (let j = 1; j < 35; j++) {
      const a = x + w * Math.sin(j * 11.3) * Math.sqrt(j / 35)
      const b = y + h * Math.cos(j * 11.3) * Math.sqrt(j / 35)
      const f = (Math.sin(t * (1.3 + fract(j * 0.317) * 2) + j) + 1) * 0.5
      c.globalAlpha = f ** 3 * 0.79
      c.fillStyle = water
      c.fillRect(a + 2 * Math.sin(t + j), b, ((j % 7) + 3) * f, 1.2)
      if (j % 4 === 1) glint(c, a, b, 3 * f + 0.1, water)
    }
  }
  if (p.beam) {
    const [x, y] = p.beam
    c.save()
    c.translate(x, y)
    c.rotate(0.15 * Math.sin(t * 0.7))
    c.scale(Math.cos(t * 0.57), 1)
    const g = c.createLinearGradient(0, 0, 370, 0)
    g.addColorStop(0, '#fff7ccee')
    g.addColorStop(1, '#ffdb8700')
    c.globalAlpha = 0.84
    poly(c, [0, -5, 370, -54, 370, 54, 0, 5], g)
    c.restore()
  }
  if (p.sun) {
    c.save()
    c.translate(...p.sun)
    c.rotate(0.08 * Math.sin(t * 0.37))
    const g = c.createLinearGradient(0, 0, 0, 440)
    g.addColorStop(0, '#fff3c6')
    g.addColorStop(1, '#ffd16600')
    for (let j = 0; j < 6; j++) {
      c.globalAlpha = 0.09 + 0.06 * Math.sin(t * 0.65 + j * 3)
      const x = (j - 2.5) * 147
      poly(c, [0, 0, x - 35, 450, x + 33, 450], g)
    }
    c.restore()
  }
  if (p.mist) {
    c.save()
    c.scale(1, 0.24)
    for (let j = 0; j < 9; j++) {
      c.globalAlpha = 0.31
      haze(
        c,
        fract(j * 0.113 + t * 0.013) * 700 - 130,
        p.mist / 0.24 + 60 * Math.sin(j * 4),
        119,
        '#c1d6ff',
      )
    }
    c.restore()
  }
  if (p.smoke) {
    for (let j = 0; j < 10; j++) {
      const q = fract(t * 0.22 + j * 0.1)
      c.globalAlpha = 0.31 * (1 - q)
      haze(
        c,
        p.smoke[0] + (11 + Math.sin(t * 1.4 - q * 7) * 7) * q,
        p.smoke[1] - 96 * q,
        7 + q * 23,
        lava ? '#ff9856' : '#fff6eb',
      )
    }
  }
  if (p.aurora) {
    for (let x = 0; x < 440; x += 3) {
      const y = 50 + 42 * Math.sin(x * 0.014 + t * 0.7) + 18 * Math.cos(x * 0.032 + t * 0.5)
      c.globalAlpha = 0.44
      const g = c.createLinearGradient(0, y - 75, 0, y + 10)
      g.addColorStop(0, '#56fffe00')
      g.addColorStop(0.8, '#32ffd881')
      g.addColorStop(1, '#25ffda00')
      c.fillStyle = g
      c.fillRect(x, y - 75, 3, 85)
    }
  }
  if (p.weather === 'eclipse') {
    c.globalAlpha = 0.43 + 0.23 * Math.sin(t * 1.5)
    c.shadowBlur = 16
    c.shadowColor = '#ffc230'
    c.lineWidth = 3
    c.strokeStyle = '#ffe99d'
    c.beginPath()
    c.arc(229, 84, 49, 0, tau)
    c.stroke()
  }
  if (p.weather === 'prisms' || p.weather === 'stars') {
    for (let j = 0; j < 52; j++) {
      const f = fract(t * 0.3 + j * 0.193),
        a = f * 9 + t + j * 0.22
      const x = p.weather === 'stars' ? 233 + Math.sin(a) * 19 : 236 + Math.sin(a) * 52
      const y = p.weather === 'stars' ? 578 - f * 171 : 149 + Math.cos(a) * 19 + Math.sin(t) * 6
      c.globalAlpha = 0.9 * Math.sin(f * Math.PI)
      circle(c, x, y, 1.5, ink)
    }
  }
  c.restore()
}
export function sails(c, [x, y, length], t) {
  c.save()
  c.translate(x, y)
  c.scale(0.94, 1)
  c.rotate(t * 0.26 + 0.73)
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2)
    // A tapered spar and a canvas sail laced to a wooden frame.
    poly(c, [-3, 0, -2, -length, 2, -length, 4, 0], '#4d1a18')
    poly(c, [-2, 0, -1, -length, 0, -length, 1, 0], '#e38548')
    const cloth = c.createLinearGradient(1, 0, 22, 0)
    cloth.addColorStop(0, '#bf6024')
    cloth.addColorStop(0.3, '#ffe599')
    cloth.addColorStop(1, '#f6aa49')
    poly(c, [2, -38, 2, -length + 2, 21, -length + 2, 16, -38], cloth)
    c.lineWidth = 1.6
    c.strokeStyle = '#74371b'
    c.stroke()
    for (let j = 0; j < 9; j++) {
      const y = -38 - (j * (length - 40)) / 8
      c.fillStyle = '#793316'
      c.fillRect(0, y - 1, 18 + j * 0.63, 1.8)
      c.fillStyle = '#fff4bb'
      c.fillRect(1, y + 0.8, 15 + j * 0.63, 0.8)
    }
    poly(c, [8, -38, 10, -length + 2, 12, -length + 2, 10, -38], '#854120')
  }
  c.restore()
  const bronze = c.createRadialGradient(x - 3, y - 4, 1, x, y, 10)
  bronze.addColorStop(0, '#fff4a7')
  bronze.addColorStop(0.52, '#df922f')
  bronze.addColorStop(0.75, '#753019')
  bronze.addColorStop(0.86, '#f0a533')
  bronze.addColorStop(1, '#531827')
  circle(c, x, y, 10, bronze)
}

function travelers(c, p, t) {
  if (p.mill) sails(c, p.mill, t)
  if (p.flight) {
    const [id, x, y, size] = p.flight
    sprite(c, id, x + 52 * Math.sin(t * 0.14), y + 8 * Math.sin(t * 0.69), size, 0.046 * Math.sin(t))
  }
  if (p.boat) {
    const [x, y, d, size] = p.boat
    const a = x + d * Math.sin(t * 0.16)
    c.save()
    c.globalAlpha = 0.65
    c.strokeStyle = '#fff8cf'
    c.lineWidth = 1.4
    for (let k = 0; k < 3; k++) {
      c.beginPath()
      c.ellipse(a, y + size * 0.4, 19 + k * 4, 2 + k * 2, 0, 0, tau)
      c.stroke()
    }
    c.restore()
    sprite(c, 7, a, y + 2 * Math.cos(t * 2.2), size, Math.sin(t * 2.1) * 0.075)
  }
  if (p.weather === 'bees') {
    for (let i = 0; i < 3; i++) {
      const a = t * 0.61 + i * 3.4
      sprite(
        c,
        11,
        230 + 161 * Math.sin(a),
        365 + i * 179 + 49 * Math.cos(a * 2.6) + 2 * Math.sin(t * 25),
        27 - i * 3,
        0.33 * Math.cos(a),
      )
    }
  }
  if (p.sun || p.weather === 'sea' || p.weather === 'heather') {
    c.save()
    for (let j = 0; j < 5; j++) {
      const x = fract(t * 0.036) * 640 - 150 + j * 16,
        y = 116 + 19 * Math.sin(0.61 * t) + Math.abs(2 - j) * 8
      const flap = 4 * Math.sin(6 * t - j)
      c.beginPath()
      c.moveTo(x - 6, y - flap)
      c.quadraticCurveTo(x - 2, y - 3, x, y + 1)
      c.quadraticCurveTo(x + 2, y - 3, x + 6, y - flap)
      c.strokeStyle = p.weather === 'sea' ? '#fffde7' : '#2a1939af'
      c.lineWidth = 1.65
      c.stroke()
    }
    c.restore()
  }
}

function air(c, dots, kind, t, ink) {
  const petal = kind === 'petals' || kind === 'heather'
  const leaf = kind === 'leaves'
  const snow = kind === 'snow'
  const fire = kind === 'embers'
  const drift = petal || leaf || snow
  const stars = ['stars', 'eclipse', 'starlight'].includes(kind)
  if (stars) {
    const q = fract(t / 8)
    if (q < 0.15) {
      c.save()
      c.globalAlpha = Math.sin((q / 0.15) * Math.PI)
      const x = 440 - q * 2600,
        y = 25 + q * 890
      const streak = c.createLinearGradient(x, y, x + 110, y - 38)
      streak.addColorStop(0, '#ffedc4')
      streak.addColorStop(1, '#faf1eb00')
      poly(c, [x, y - 1, x + 110, y - 38, x, y + 2], streak)
      glint(c, x, y, 4, '#fffdea')
      c.restore()
    }
  }
  for (const [j, [u, v, r]] of dots.entries()) {
    const rate = drift ? 27 : fire ? 51 : kind === 'fireflies' ? 4 : 8
    const x = u * 460 - 8 + Math.sin(t * 0.74 + v * 80) * (drift ? 27 : 12)
    const y = fract(v + ((drift ? 1 : -1) * t * (0.49 + r) * rate) / 940) * 940 - 26
    const f = 0.55 + 0.45 * Math.sin(t * (1.6 + r) + u * 243)
    c.globalAlpha = 0.26 + 0.7 * f
    if (drift && j % 3 === 0) {
      sprite(c, leaf ? 8 : snow ? 10 : 9, x, y, 6 + 12 * r, t * 0.96 + u * 10)
    } else if (kind === 'lanterns' && j < 6) {
      haze(c, x, y, 26, '#ffab6c94')
      sprite(c, 5, x, y, 14 + r * 14, 0.12 * Math.sin(t))
    } else if (snow) {
      circle(c, x, y, 1.1 + r, '#ffffff')
    } else if (stars || kind === 'prisms' || kind === 'sea') {
      glint(c, x, y, 0.3 + r * 3.2, ink)
    } else {
      const radius = 1.1 + 1.4 * r
      haze(c, x, y, radius * (kind === 'fireflies' ? 7 : 4), ink + 'a8')
      circle(c, x, y, radius, fire ? '#ffb947' : '#fff5ae')
    }
  }
  c.globalAlpha = 1
}

// Only the unobstructed landscape responds. A swipe still turns the page.
function touchMagic(canvas, kind, ink, reduce) {
  const globe = canvas.parentElement
  const glyph = { leaves: 8, petals: 9, heather: 9, snow: 10 }[kind]
  const bursts = []
  function stir(e) {
    if (
      !e.isPrimary ||
      reduce.matches ||
      !globe.classList.contains('scenic') ||
      e.target.closest('button')
    )
      return
    const time = performance.now()
    if (e.type === 'pointermove' && (!e.buttons || time - bursts.at(-1)?.time < 68)) return
    const rect = canvas.getBoundingClientRect()
    const x = ((e.clientX - rect.left) * 444) / rect.width
    const y = ((e.clientY - rect.top) * 887) / rect.height
    bursts.push({ x, y, time, count: e.type === 'pointerdown' ? 12 : 4 })
    if (bursts.length > 9) bursts.shift()
  }
  globe.addEventListener('pointerdown', stir)
  globe.addEventListener('pointermove', stir)
  return {
    draw(c, now) {
      while (bursts.length && now - bursts[0].time >= 950) bursts.shift()
      if (!bursts.length) return
      c.save()
      for (const { x, y, time, count } of bursts) {
        const u = Math.max(0, now - time) / 950
        c.globalAlpha = (1 - u) ** 1.6
        haze(c, x, y, 26 + u * 54, ink + '88')
        for (let j = 0; j < count; j++) {
          const angle = j * 2.4 + time * 0.01 + u * 0.8
          const d = (23 + fract(j * 0.37) * 60) * (1 - (1 - u) ** 3)
          const px = x + d * Math.cos(angle),
            py = y + d * Math.sin(angle) - u * 53
          if (glyph && j % 2 === 0) sprite(c, glyph, px, py, 19 - 7 * u, angle + 3 * u)
          else glint(c, px, py, (3 + (j % 5)) * (1 - u), ink)
        }
      }
      c.restore()
    },
    stop() {
      globe.removeEventListener('pointerdown', stir)
      globe.removeEventListener('pointermove', stir)
    },
  }
}

export function animateScene(
  canvas,
  page,
  { x = 0, y = 0, viewWidth = 444, viewHeight = 887, part = 0, trail } = {},
) {
  const map = !!trail
  const place = places[page]
  const ink = atlasColors[page][5]
  const rng = random(8524 + page * 7 + part)
  const dots = Array.from({ length: (place.weather === 'snow' ? 63 : 36) + part * 4 }, () => [
    rng(),
    rng(),
    rng(),
  ])
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const magic = map ? touchMagic(canvas, place.weather, ink, reduce) : null
  const estate = document.querySelector('#estate')
  const stage = document.querySelector('#stage dialog')
  const atlas = document.querySelector('#atlas')
  const scale = map ? 1.6 : Math.min(1.5, 900 / viewWidth)
  canvas.width = Math.round(viewWidth * scale)
  canvas.height = Math.round(viewHeight * scale)
  const c = canvas.getContext('2d')
  c.scale(canvas.width / viewWidth, canvas.height / viewHeight)
  c.translate(-x, -y)
  let last = -Infinity,
    frame
  function draw(ms) {
    if (!reduce.matches) frame = requestAnimationFrame(draw)
    if (
      last !== -Infinity &&
      (ms - last < (map ? 40 : 55) ||
        document.hidden ||
        estate?.open ||
        (map ? canvas.inert : atlas?.open || stage?.open))
    )
      return
    last = ms
    const t = ms / 1000 + page * 2.58 + part * 3.7
    c.clearRect(x, y, viewWidth, viewHeight)
    landmark(c, place, t, ink)
    travelers(c, place, t)
    air(c, dots, place.weather, t, ink)
    if (map && !reduce.matches) {
      trail(c, t)
      magic.draw(c, ms)
    }
  }
  function start() {
    cancelAnimationFrame(frame)
    last = -Infinity
    draw(performance.now())
  }
  reduce.addEventListener('change', start)
  start()
  return () => {
    magic?.stop()
    reduce.removeEventListener?.('change', start)
    cancelAnimationFrame(frame)
  }
}
