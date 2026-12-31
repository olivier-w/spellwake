import { circle, poly } from '../landscape.js'
import { random } from '../rules.js'
import { places, atlasColors } from './journey.js'

const tau = 2 * Math.PI
const fract = (n) => n - Math.floor(n)
const navy = '#23394a'
const paper = '#fff9e8'
const coral = '#ec735a'

// Small moving shapes on a 40-unit square. Keep the origin at the pivot.
function sprite(c, id, x, y, size, angle = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size / 40, size / 40)
  const fill = (ink, path) => {
    c.fillStyle = ink
    c.fill(new Path2D(path))
  }
  if (id === 'balloon' || id === 'violet') {
    fill(navy, 'M-7 1L-4 11H4L7 1H5L3 11H-3L-5 1ZM-5 10H5L4 15H-4Z')
    fill(
      id === 'balloon' ? coral : '#8d649c',
      'M-4 6C-10 0 -14 -5 -14 -11A14 14 0 0 1 14 -11Q14 -4 4 6Z',
    )
    fill('#ffdb8f', 'M-2 6Q-13 -18 0 -25Q13 -18 2 6Z')
    fill(navy, 'M-5 4H5V7H-5Z')
  } else if (id === 'lantern') {
    fill(coral, 'M-7 15Q-16 -1 -13 -16H13Q16 -1 7 15Z')
    fill('#ffdc91', 'M-4 11Q-11 -1 -11 -13H9Q11 -1 4 11Z')
    fill(paper, 'M-1 12Q-7 4 0 -4Q7 4 1 12Z')
  } else if (id === 'boat') {
    fill(navy, 'M-1 9V-20H1V9ZM-20 8H20L14 14H-12Z')
    fill(paper, 'M-3 5H-16L-3 -15Z')
    fill(coral, 'M2 5H18L2 -19Z')
    fill('#ffcd69', 'M-2 -19L-11 -16 -2 -14Z')
  } else if (id === 'leaf' || id === 'petal') {
    fill(id === 'leaf' ? coral : '#ffdcc8', 'M-13 16Q-17 -8 12 -17Q17 13 -13 16Z')
    fill(id === 'leaf' ? '#f7b965' : '#fff2e8', 'M-13 16L12 -17Q17 13 -13 16Z')
  } else if (id === 'snow') {
    for (let i = 0; i < 3; i++) {
      c.rotate(Math.PI / 3)
      fill('#fff', 'M-2 -18H2V18H-2Z')
    }
  } else if (id === 'bee') {
    circle(c, -4, -9, 7, paper)
    circle(c, 6, -7, 6, paper)
    circle(c, 0, 4, 10, '#ffa929')
    fill(navy, 'M-3 -5H1V13H-3Z')
    circle(c, 8, 3, 6, navy)
  }
  c.restore()
}

function glint(c, x, y, r, ink) {
  poly(
    c,
    [
      x - r,
      y,
      x - r * 0.25,
      y - r * 0.25,
      x,
      y - r * 1.5,
      x + r * 0.25,
      y - r * 0.25,
      x + r,
      y,
      x + r * 0.25,
      y + r * 0.25,
      x,
      y + r * 1.5,
      x - r * 0.25,
      y + r * 0.25,
    ],
    ink,
  )
}

function landmark(c, p, t, ink) {
  c.save()
  for (const [x, y] of p.lights) {
    const f = 0.5 + 0.4 * Math.sin(t * 1.7 + x)
    c.globalAlpha = f
    glint(c, x, y, 2 + f * 3, ink)
  }
  if (p.aurora) {
    c.save()
    c.translate(0, 113 + Math.sin(t * 0.63) * 5)
    c.globalAlpha = 0.24
    c.fillStyle = '#82dfc7'
    c.fill(
      new Path2D(
        'M0 23Q37 12 67 18T159 11Q250 -24 315 0T450 -6V18Q382 53 302 18T149 38Q82 57 0 41Z',
      ),
    )
    c.restore()
  }
  if (p.beam) {
    c.save()
    c.translate(...p.beam)
    c.rotate(0.15 * Math.sin(t * 0.7))
    c.scale(Math.cos(t * 0.57), 1)
    c.globalAlpha = 0.65
    poly(c, [0, -4, 350, -43, 350, 43, 0, 4], '#fffad9')
    c.restore()
  }
  if (p.smoke) {
    for (let j = 0; j < 5; j++) {
      const q = fract(t * 0.2 + j * 0.2)
      c.globalAlpha = 0.78 * (1 - q)
      circle(
        c,
        p.smoke[0] + q * (7 * Math.sin(t - q * 3) + 18),
        p.smoke[1] - 71 * q,
        3 + q * 8,
        paper,
      )
    }
  }
  c.restore()
}

export function sails(c, [x, y, length], t) {
  c.save()
  c.translate(x, y)
  c.rotate(t * 0.26 + 0.73)
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2)
    c.fillStyle = navy
    c.fillRect(-1.5, -length, 3, length)
    poly(c, [1, -22, 1, -length, 14, -length, 10, -22], paper)
    c.fillStyle = coral
    c.fillRect(1, -length + 4, 13, 4)
  }
  circle(c, 0, 0, 7, navy)
  circle(c, 0, 0, 3, paper)
  c.restore()
}

function travelers(c, p, t) {
  if (p.mill) sails(c, p.mill, t)
  if (p.flight) {
    const [id, x, y, size] = p.flight
    sprite(
      c,
      id,
      x + 52 * Math.sin(t * 0.14),
      y + 8 * Math.sin(t * 0.69),
      size,
      0.046 * Math.sin(t),
    )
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
    sprite(c, 'boat', a, y + 2 * Math.cos(t * 2.2), size, Math.sin(t * 2.1) * 0.075)
  }
  if (p.weather === 'bees') {
    for (let i = 0; i < 3; i++) {
      const a = t * 0.61 + i * 3.4
      sprite(
        c,
        'bee',
        230 + 161 * Math.sin(a),
        365 + i * 179 + 49 * Math.cos(a * 2.6) + 2 * Math.sin(t * 25),
        27 - i * 3,
        0.33 * Math.cos(a),
      )
    }
  }
  if (p.smoke || p.weather === 'sea' || p.weather === 'heather') {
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
      sprite(c, leaf ? 'leaf' : snow ? 'snow' : 'petal', x, y, 6 + 12 * r, t * 0.96 + u * 10)
    } else if (kind === 'lanterns' && j < 6) {
      sprite(c, 'lantern', x, y, 14 + r * 14, 0.12 * Math.sin(t))
    } else if (snow) {
      circle(c, x, y, 1.1 + r, '#ffffff')
    } else if (stars || kind === 'prisms' || kind === 'sea') {
      glint(c, x, y, 0.3 + r * 3.2, ink)
    } else {
      const radius = 1.1 + 1.4 * r
      if (kind === 'fireflies') circle(c, x, y, radius * 2.6, ink + '64')
      circle(c, x, y, radius, fire ? '#ffb947' : '#fff5ae')
    }
  }
  c.globalAlpha = 1
}

// Only the unobstructed landscape responds. A swipe still turns the page.
function touchMagic(canvas, kind, ink, reduce) {
  const globe = canvas.parentElement
  const glyph = { leaves: 'leaf', petals: 'petal', heather: 'petal', snow: 'snow' }[kind]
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

export function animateScene(canvas, page, { trail }) {
  const place = places[page]
  const ink = atlasColors[page][5]
  const rng = random(8524 + page * 7)
  const dots = Array.from({ length: place.weather === 'snow' ? 39 : 20 }, () => [
    rng(),
    rng(),
    rng(),
  ])
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const magic = touchMagic(canvas, place.weather, ink, reduce)
  const estate = document.querySelector('#estate')
  canvas.width = 888
  canvas.height = 1774
  const c = canvas.getContext('2d')
  c.scale(2, 2)
  let last = -Infinity,
    frame
  function draw(ms) {
    if (!reduce.matches) frame = requestAnimationFrame(draw)
    if (last !== -Infinity && (ms - last < 40 || document.hidden || estate?.open || canvas.inert))
      return
    last = ms
    const t = ms / 1000 + page * 2.58
    c.clearRect(0, 0, 444, 887)
    landmark(c, place, t, ink)
    travelers(c, place, t)
    air(c, dots, place.weather, t, ink)
    if (!reduce.matches) {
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
    magic.stop()
    reduce.removeEventListener('change', start)
    cancelAnimationFrame(frame)
  }
}
