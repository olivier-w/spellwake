import { journey } from './journey.js'
import { random } from '../rules.js'
import { circle, gradient, poly, haze, grain, pine } from '../landscape.js'
import { realm } from './realms.js'
export function sky(canvas, tower, won, thumbnail = false) {
  const rng = random(58)
  const w = thumbnail ? 1640 : (innerWidth * 1000) / innerHeight
  const scale = thumbnail ? 0.12 : Math.min(2, 2300 / w)
  canvas.width = w * scale
  canvas.height = 1000 * scale
  const c = canvas.getContext('2d')
  c.scale(scale, scale)
  if (tower >= 5) return journey(c, w, tower, won)
  if (tower) return realm(c, w, tower, won)
  const lit = won ? 1 : 0
  const dawn = won
  c.fillStyle = dawn
    ? gradient(c, 0, 680, '#493793', '#d775b4', '#ffb260', '#fffabe')
    : gradient(c, 0, 640, '#101131', '#2c2272', '#7041b0', '#d977b0', '#ffb97a')
  c.fillRect(0, 0, w, 1000)
  const narrow = w < 900
  const x = narrow ? w * 0.72 : w * 0.192,
    y = narrow ? 51 : 227
  haze(c, w * 0.76, 273, 510, '#b765ff66')
  haze(c, x, y, 190, '#ffcf9b60')
  for (let i = 0; i < w * 0.45; i++) {
    const a = rng() * w,
      b = rng() * 613,
      r = 0.3 + rng() ** 5 * 2.1
    circle(c, a, b, r, '#fff6dcb7')
    if (r > 1.92) {
      haze(c, a, b, 16, '#ffe09c60')
      poly(
        c,
        [a - 6, b, a - 1, b - 1, a, b - 8, a + 1, b - 1, a + 6, b, a + 1, b + 1, a, b + 8, a - 1, b + 1],
        '#fff6de',
      )
    }
  }
  const size = Math.min(1.6, w / 900)
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  if (dawn) circle(c, 0, 0, 51, '#fffeac')
  else {
    c.fillStyle = '#fff0ba'
    c.beginPath()
    c.arc(0, 0, 39, 0.36, 4.36)
    c.arc(16, -16, 36, 4.1, 0.96, true)
    c.fill()
  }
  c.restore()
  function castle(a, b, s, on) {
    c.save()
    c.translate(a, b)
    c.scale(s, s)
    const brick = gradient(c, -180, 128, '#473581', '#2b2464', '#302157')
    function spire(u, v, h, r, main) {
      c.save()
      c.translate(u, v)
      c.fillStyle = brick
      c.fillRect(-r, -h, 2 * r, h + 60)
      c.fillStyle = '#19164988'
      c.fillRect(-r, -h, r, h + 50)
      c.fillRect(-r * 1.13, -h, 2.26 * r, 10)
      poly(c, [-r * 1.45, -h, 0, -h - 3.7 * r, r * 1.45, -h], '#21154e')
      poly(c, [r * 0.43, -h, 0, -h - 3.7 * r, r * 1.45, -h], '#6d3884')
      const tip = -h - 3.7 * r
      c.fillStyle = '#25133e'
      c.fillRect(-1, tip - 21, 2, 26)
      poly(c, [0, tip - 21, 37, tip - 15, 0, tip - 9], '#ed6188')
      for (let f = 0; f < 3; f++) {
        const wy = -h + 23 + f * 26
        for (const e of [-1, 1]) {
          const wx = e * r * 0.47
          c.fillStyle = on ? '#ffdf71' : '#bf83c9'
          c.beginPath()
          c.roundRect(wx - 3, wy, 6, 13, 3)
          c.fill()
          haze(c, wx, wy + 4, 12, on ? '#ffa346eb' : '#f694ca4a')
        }
      }
      if (main) {
        const y = tip - 38
        if (on) {
          haze(c, 0, y, 105, '#ffda5cf0')
          haze(c, 0, y, 49, '#fff89d')
        }
        poly(c, [0, y - 16, 10, y, 0, y + 16, -10, y], on ? '#ffffdf' : '#cda4f8')
      }
      c.restore()
    }
    spire(-30, 32, 98, 18, false)
    spire(31, 27, 121, 14, false)
    spire(0, 0, 162, 24, true)
    c.restore()
  }
  for (let j = 0; j < 5; j++) {
    const col = ['#8855a6', '#67418f', '#493073', '#2c225d', '#1b1946'][j]
    const ridge = (u) =>
      492 +
      74 * j +
      Math.sin(u * 0.014 + j * 2) * 36 +
      Math.sin(u * 0.051 + j) * 5 -
      Math.abs(0.5 - u / w) ** 2 * 446
    if (!narrow && j === 2)
      for (const [i, p] of [0.1, 0.81, 0.25, 0.93, 0.69].entries()) {
        const a = p * w
        castle(a, ridge(a) + 8, Math.min(w / 900, 1) * [1, 0.8, 0.67, 1.1, 0.81][i], lit > i)
      }
    const pts = [-5, 1000]
    for (let u = -5; u < w + 8; u += 3) pts.push(u, ridge(u) + rng() * 4)
    poly(
      c,
      [...pts, w + 8, 1000],
      gradient(
        c,
        385 + j * 74,
        619 + j * 74,
        col,
        ['#ffb79f', '#cb6eac', '#9154b3', '#613b8a', '#221a51'][j],
      ),
    )
    if (j >= 2) {
      for (let u = 0; u < w; u += 3) pine(c, u, ridge(u) + 4, 9 + rng() * 6 * (j - 1) ** 2, col, rng)
    }
  }
  for (let i = 0; i < 2; i++) {
    c.save()
    if (i) {
      c.translate(w, 0)
      c.scale(-1, 1)
    }
    for (let j = 0; j < 29; j++) {
      const p = rng()
      pine(c, p * w * 0.28, 959, 505 - 393 * p + rng() * 124, '#111236', rng)
    }
    c.restore()
  }
  if (narrow) {
    c.fillStyle = gradient(c, 704, 1000, '#63368500', '#834288', '#21183e')
    c.fillRect(0, 704, w, 296)
    for (const [i, p] of [0.06, 0.94, 0.18, 0.82, 0.5].entries()) {
      castle(w * p, i < 2 ? 962 : 1028, i < 2 ? 0.49 : 0.355, lit > i)
    }
    const shore = [-2, 1001]
    for (let u = -2; u < w + 8; u += 3) {
      const v = 1000 - 69 * Math.abs((2 * u) / w - 1) ** 3 + rng() * 6
      shore.push(u, v)
      pine(c, u, v, 6 + rng() * 23, '#12122e', rng)
    }
    poly(c, [...shore, w + 8, 1001], '#12122e')
  }
  c.fillStyle = gradient(c, 742, 980, '#140f3700', narrow ? '#100e2970' : '#100e29')
  c.fillRect(0, 740, w, 260)
  for (let i = 0; i < w * 0.157; i++) {
    const a = rng() * w,
      b = 555 + 445 * rng(),
      r = rng() ** 3 * 2.6 + 0.42
    haze(c, a, b, r * 6, '#ffb54870')
    circle(c, a, b, r, '#ffdf96')
  }
  grain(c, rng, 10)
}
