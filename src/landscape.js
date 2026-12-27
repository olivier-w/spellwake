import { random } from './rules.js'
const tau = Math.PI * 2
export function surface(size) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  return c.getContext('2d')
}
export function circle(c, x, y, r, color) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fill()
}
export function poly(c, pts, color) {
  c.fillStyle = color
  c.beginPath()
  for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
  c.closePath()
  c.fill()
}
export function gradient(c, y, h, ...colors) {
  const g = c.createLinearGradient(0, y, 0, h)
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
  return g
}
export function haze(c, x, y, r, color) {
  const glow = c.createRadialGradient(x, y, 0, x, y, r)
  glow.addColorStop(0, color)
  glow.addColorStop(1, color.slice(0, 7) + '00')
  circle(c, x, y, r, glow)
}
export function grain(c, rng, amount = 10) {
  const { width, height } = c.canvas
  const pixels = c.getImageData(0, 0, width, height)
  const p = pixels.data
  for (let i = 0; i < p.length; i += 4) {
    const d = (rng() + rng() - 1) * amount
    p[i] += d
    p[i + 1] += d
    p[i + 2] += d
  }
  c.putImageData(pixels, 0, 0)
}
function clouds(c, x, y, w, color, rng) {
  c.save()
  c.translate(x, y)
  c.scale(w, w * 0.85)
  c.fillStyle = color
  c.beginPath()
  for (let j = 0; j < 28; j++) {
    const u = rng() - 0.5
    const r = rng() * 0.105 * (1 - 1.7 * Math.abs(u))
    c.moveTo(u + r * 2, 0)
    c.ellipse(u, -r * 0.55, 0.09 + r, r, 0, 0, tau)
  }
  c.fill()
  c.restore()
}
export function pine(c, x, y, h, color, rng) {
  c.save()
  c.translate(x, y)
  c.scale(h, h)
  const sides = [[], []]
  for (let i = 0; i < 13; i++) {
    const v = i / 13
    for (let k = 0; k < 2; k++) {
      const width = (k === 0 ? -1 : 1) * (0.014 + v * 0.175) * (0.62 + 0.58 * rng())
      sides[k].push(
        [width * 0.42, v - 0.94],
        [width * 0.73, v - 0.89],
        [width * 0.62, v - 0.89],
        [width, v - 0.84],
      )
    }
  }
  poly(c, [0, -1, ...sides[0].flat(), ...sides[1].reverse().flat()], color)
  c.fillRect(-0.009, -0.15, 0.018, 0.28)
  c.restore()
}
function birds(c, x, y, s, col) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  for (const [a, b, k, r] of [
    [0, 0, 1, 0.2],
    [36, -14, 0.76, -0.12],
    [-29, -24, 0.55, 0.13],
    [15, 18, 0.45, -0.3],
  ]) {
    c.save()
    c.translate(a, b)
    c.rotate(r)
    c.scale(k, k)
    c.fillStyle = col
    c.fill(new Path2D('M-14 -7 Q-5 -7 0 0 Q5 -6 15 -5 Q6 -4 0 4 Q-5 -4 -14 -7'))
    c.restore()
  }
  c.restore()
}
function water(c, w, y, rng, night = false) {
  c.fillStyle = night
    ? gradient(c, y, 1020, '#ee9a9a', '#574191', '#10133c')
    : gradient(c, y, 1020, '#8ae4d1', '#16a5ba', '#08658a', '#073357')
  c.fillRect(0, y, w, 1020 - y)
  for (let i = 0; i < w * 1.1; i++) {
    const a = rng() * w,
      b = rng() * (1000 - y)
    c.fillStyle = rng() > 0.45 ? '#feffff47' : '#10416e29'
    c.fillRect(a, y + b, rng() * (12 + b * 0.16), 0.6 + rng() * 2.2)
  }
}
function boat(c, x, y, w) {
  c.save()
  c.translate(x, y)
  c.scale(w, w)
  poly(c, [-0.5, -0.14, 0.5, -0.14, 0.31, 0, -0.37, 0], '#132d4d')
  poly(c, [-0.5, -0.14, 0.5, -0.14, 0.42, -0.095, -0.46, -0.095], '#fa6330')
  poly(c, [-0.04, -1.55, -0.04, -0.21, -0.48, -0.21], '#fffada')
  poly(c, [0, -1.29, 0.4, -0.21, 0, -0.21], '#ffd997')
  poly(c, [-0.06, -1.55, -0.24, -1.49, -0.06, -1.44], '#ff543d')
  for (let i = 1; i < 9; i++) {
    c.fillStyle = '#fff3b885'
    c.fillRect(-0.35 + Math.sin(i * 2) * 0.15, i * 0.09, 0.65 - i * 0.055, 0.035)
  }
  c.restore()
}
export function landscape(canvas, game) {
  const rng = random(103 + game)
  const night = game === 1,
    sea = game === 2
  const width = innerWidth,
    height = innerHeight
  const w = (1000 * width) / height
  const scale = Math.min(2 * devicePixelRatio, 2350 / width, 2000 / height)
  canvas.width = width * scale
  canvas.height = height * scale
  const c = canvas.getContext('2d')
  c.scale(canvas.width / w, canvas.height / 1000)
  c.fillStyle = night
    ? gradient(c, 0, 730, '#080f30', '#222668', '#604489', '#eb8791', '#ffbf91')
    : sea
      ? gradient(c, 0, 610, '#54bfe6', '#9ce1ed', '#ffefcb')
      : gradient(c, 0, 520, '#ffbc82', '#ffdf9f', '#fff2bd', '#f8c184')
  c.fillRect(0, 0, w, 1000)
  const sx = w < 800 ? w * 0.19 : w * 0.232,
    sy = night ? 203 : sea ? 252 : 291
  if (night) {
    haze(c, w * 0.7, 250, 490, '#5446aa99')
    for (let i = 0; i < w * 0.66; i++) {
      let x = rng() * w,
        y = rng() * 630,
        r = 0.25 + rng() ** 5 * 1.7
      circle(c, x, y, r, '#fff8d9bc')
      if (r > 1.72) {
        haze(c, x, y, 11, '#fffbdc6b')
        poly(c, [x - 1, y, x, y - 6, x + 1, y, x, y + 6], '#fff9ed')
      }
    }
    haze(c, sx, sy, 170, '#ffe6b439')
    c.fillStyle = '#fff5ce'
    c.beginPath()
    c.arc(sx, sy, 39, 0.36, 4.36)
    c.arc(sx + 16, sy - 16, 36, 4.1, 0.96, true)
    c.fill()
  } else {
    haze(c, sx, sy, 320, '#fff8c6ee')
    haze(c, sx, sy, 111, '#ffffdcb5')
    circle(c, sx, sy, Math.min(w * 0.074, 58), '#ffffe1')
    for (let i = 0; i < 22; i++) {
      clouds(c, rng() * w, 65 + rng() * 357, 96 + rng() * 330, sea ? '#ffffed8a' : '#fff6d26b', rng)
    }
    birds(c, w * 0.815, 214, 0.9, '#54483ede')
    birds(c, sx - 75, sy + 22, 0.49, '#614738c7')
  }
  const layers = night
    ? ['#b1688d', '#744779', '#49346c', '#28245a', '#191b45', '#101430']
    : sea
      ? ['#77b8bd', '#3a91a7', '#206781']
      : ['#eea373', '#d3855f', '#a37658', '#618271', '#316858', '#154a43']
  const ridge = (x, j) => {
    const t = x / w
    return (
      (sea ? 456 : night ? 484 : 401) +
      j * (sea ? 31 : 63) -
      Math.abs(t - 0.5) ** 1.35 * (sea ? 354 : 452) +
      Math.sin(x * 0.012 + j * 1.62) * 32 +
      Math.sin(x * 0.029 + j * 4) * 8 +
      Math.sin(x * 0.052 + j) * 4 +
      Math.sin(x * 0.123 + j) * 1.5
    )
  }
  for (const [j, col] of layers.entries()) {
    const shape = [-3, 1010]
    for (let x = -3; x < w + 5; x += 3) shape.push(x, ridge(x, j) + rng() * 3)
    const mist = night
      ? ['#ee9793', '#d17793', '#96609b', '#644790', '#403278', '#211e51'][j]
      : sea
        ? '#a6dbd3'
        : j < 3
          ? '#ffd997'
          : '#86a977'
    poly(c, [...shape, w + 5, 1010], gradient(c, 300 + j * 62, 506 + j * 62, col, mist))
    if (j >= 2 && !sea) {
      for (let x = -5; x < w + 15; x += 1 + j * 0.42) {
        const y = ridge(x, j)
        pine(c, x, y + 5, (j - 1) ** 2 * (1 + rng() * 3.6) + 5, col, rng)
      }
    }
  }
  if (sea) {
    water(c, w, 525, rng)
    boat(c, w * 0.16, 675, 63)
    boat(c, w * 0.86, 565, 33)
    boat(c, w * 0.78, 590, 20)
  } else if (night) {
    water(c, w, 783, rng, true)
    for (let i = 0; i < 140; i++) {
      const y = rng() * 176
      c.fillStyle = '#ffeabc6e'
      c.fillRect(sx + (rng() - 0.5) * (60 + y * 0.55), 783 + y, 10 + rng() * 32, 2)
    }
  } else {
    haze(c, sx, sy + 76, 416, '#fff2ab96')
    for (let j = 0; j < 3; j++) {
      const col = ['#afbb55', '#528246', '#175444'][j]
      const shape = [-5, 1010]
      for (let x = -5; x < w + 10; x += 5)
        shape.push(x, 745 + 48 * j + Math.sin(x * 0.006 + j * 2) * 47 + rng() * 4)
      poly(c, [...shape, w + 10, 1010], gradient(c, 698 + j * 48, 870 + j * 48, col, '#123f38'))
    }
  }
  for (let side = 0; side < 2; side++) {
    c.save()
    if (side) {
      c.translate(w, 0)
      c.scale(-1, 1)
    }
    const span = Math.min(w * 0.225, 420)
    if (!sea) {
      if (night) {
        c.fillStyle = '#0e1131'
        c.beginPath()
        c.moveTo(0, 752)
        c.quadraticCurveTo(span * 0.68, 875, span * 1.45, 894)
        c.lineTo(span * 1.85, 1000)
        c.lineTo(0, 1000)
        c.fill()
      }
      for (let i = 0; i < 26; i++) {
        let x = rng() * span
        pine(
          c,
          x,
          night ? 802 + (98 * x) / span : 865,
          (1 - x / span) * 320 + 60 + rng() * 150,
          night ? '#0e1131' : i < 16 ? '#144d43' : '#0d3e39',
          rng,
        )
      }
    }
    c.restore()
  }
  if (!night) {
    for (let j = 0; j < 3; j++) {
      const leaves = sea ? ['#0c6c73', '#074c58', '#042e41'] : ['#2e6d41', '#0c5342', '#063b35']
      for (let i = 0; i < w * 0.53; i++) {
        const x = rng() * w,
          y = 936 + 64 * rng() + j * 44 - Math.abs((2 * x) / w - 1) ** 3 * 175
        const h = (26 + rng() * 101) * (1 + j * 0.27)
        c.save()
        c.translate(x, y)
        c.rotate(rng() * 1.9 - 0.95)
        c.fillStyle = leaves[j]
        c.beginPath()
        c.ellipse(0, -h * 0.45, h * (0.025 + rng() * 0.105), h * 0.58, 0, 0, tau)
        c.fill()
        if (i % 6 === 0) {
          c.translate(0, -h)
          const r = 2 + rng() ** 2 * 12
          const color = ['#fff7cd', '#ffad2c', '#ff674c', '#ffd75b'][(i % 5) % 4]
          for (let k = 0; k < 5; k++) {
            c.rotate(tau / 5)
            circle(c, 0, r * 0.68, r * 0.55, color)
          }
          circle(c, 0, 0, r * 0.45, '#f98325')
        }
        c.restore()
      }
    }
  }
  c.fillStyle = gradient(c, 740, 1000, '#041c3400', night ? '#060b22' : sea ? '#073952d9' : '#002625da')
  c.fillRect(0, 740, w, 270)
  for (let i = 0; i < w * 0.12; i++) {
    let x = rng() * w,
      y = 425 + rng() * 575,
      r = rng() ** 2 * 2.7
    if (!sea) haze(c, x, y, r * 6, '#ffda693f')
    circle(c, x, y, r, '#fff5a6b0')
  }
  grain(c, rng, 13)
}

export function postcard(level) {
  const c = surface(1000),
    rng = random(62 + level)
  const sunset = level % 2 === 0
  const scene = (level - 1) % 3
  if (sunset) {
    c.translate(1000, 0)
    c.scale(-1, 1)
  }
  c.fillStyle = sunset
    ? gradient(c, 0, 600, '#7656a0', '#ff756a', '#ffda8a')
    : gradient(c, 0, 570, '#0680bc', '#49c7d8', '#ffefbe')
  c.fillRect(0, 0, 1000, 1000)
  circle(c, 734, scene === 1 ? 372 : 240, scene === 1 ? 190 : 118, sunset ? '#fff5bb' : '#ffe059')
  for (let i = 0; i < 10; i++)
    clouds(c, rng() * 1000, 110 + rng() * 368, rng() * 400 + 230, '#fffcdeaa', rng)
  birds(c, 502, 166, 2.45, '#082b4f')
  poly(
    c,
    [0, 470, 260, 394, 464, 504, 550, 457, 643, 490, 844, 432, 1000, 385, 1000, 650, 0, 680],
    sunset ? '#ad5276' : '#4a98aa',
  )
  poly(
    c,
    [0, 511, 200, 458, 490, 557, 673, 550, 922, 470, 1000, 450, 1000, 660, 0, 660],
    sunset ? '#663964' : '#197098',
  )
  water(c, 1000, 590, rng, sunset)
  boat(c, scene === 2 ? 691 : 776, 739, scene === 1 ? 85 : 134)
  boat(c, 555, 636, 32)
  poly(c, [0, 490, 225, 446, 398, 520, 470, 645, 383, 726, 157, 729, 0, 818], '#153453')
  poly(c, [0, 499, 231, 428, 420, 515, 325, 583, 188, 559, 71, 619, 0, 589], '#268269')
  poly(c, [0, 495, 218, 427, 384, 487, 416, 523, 265, 494, 0, 548], '#bcdb5a')
  for (let k = 0; k < 4; k++) {
    const x = 52 + k * 34
    c.fillStyle = '#10494a'
    c.beginPath()
    c.ellipse(x, 402 + k * 4, 16, 90 - k * 9, 0, 0, tau)
    c.fill()
  }
  c.save()
  if (scene === 0) {
    c.translate(269, 465)
    poly(c, [-65, 0, -32, -275, 32, -275, 65, 0], '#fff4cd')
    poly(c, [-54, -92, -45, -166, 45, -166, 54, -92], '#f04430')
    poly(c, [25, 0, 14, -275, 32, -275, 65, 0], '#1a31544f')
    c.fillStyle = '#122848'
    c.fillRect(-49, -281, 98, 19)
    c.fillRect(-35, -345, 70, 66)
    c.fillStyle = '#ffd340'
    c.fillRect(-24, -333, 48, 46)
    poly(c, [-54, -345, 0, -391, 54, -345], '#e73929')
    c.fillStyle = '#132945'
    c.fillRect(-10, -46, 27, 46)
    c.fillRect(-9, -229, 17, 28)
  } else if (scene === 1) {
    for (const [x, y, w, h, col] of [
      [83, 442, 136, 218, '#fff3bd'],
      [208, 455, 110, 135, '#ff7c52'],
      [285, 495, 90, 105, '#ffe396'],
      [42, 481, 118, 126, '#ffc34e'],
    ]) {
      c.fillStyle = col
      c.fillRect(x, y - h, w, h)
      c.fillStyle = '#b94854'
      c.fillRect(x + w * 0.72, y - h, w * 0.28, h)
      poly(c, [x - 12, y - h, x + w * 0.4, y - h - 48, x + w + 9, y - h], '#9d3048')
      c.fillStyle = '#362551'
      for (let j = 0; j < Math.floor(h / 55); j++) {
        c.fillRect(x + 14, y - h + 16 + 47 * j, 14, 26)
        c.fillRect(x + 44, y - h + 16 + 47 * j, 14, 26)
      }
    }
    for (let i = 0; i < 100; i++) {
      const y = 600 + rng() * 234
      c.fillStyle = '#ffdb885e'
      c.fillRect(666 + rng() * 125, y, 20 + rng() * 78, 2 + rng() * 6)
    }
  } else {
    for (const [x, y, s] of [
      [269, 184, 1],
      [548, 341, 0.47],
      [783, 427, 0.26],
    ]) {
      c.save()
      c.translate(x, y)
      c.scale(s, s)
      poly(c, [-36, 113, -20, 176, 20, 176, 36, 113], '#9e3646')
      c.fillStyle = '#58384b'
      c.fillRect(-21, 166, 42, 31)
      for (const [width, color] of [
        [138, '#e53e39'],
        [94, '#ffe49d'],
        [43, '#ff7042'],
      ]) {
        c.fillStyle = color
        c.beginPath()
        c.moveTo(0, -130)
        c.bezierCurveTo(width * 1.48, -130, width * 1.13, 65, width * 0.25, 135)
        c.lineTo(-width * 0.25, 135)
        c.bezierCurveTo(-width * 1.13, 65, -width * 1.48, -130, 0, -130)
        c.fill()
      }
      c.restore()
    }
  }
  c.restore()
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 180; i++) {
      const x = rng() * 1000
      const y = 1060 - 255 * Math.abs(x / 500 - 1) ** 1.6 + j * 69 + rng() * 150
      circle(c, x, y, 40 + rng() * 96, ['#085c63', '#064557', '#102f4c'][j])
      if (rng() < 0.74) circle(c, x, y - 116, 4 + rng() * 19, ['#ff5537', '#ffad21', '#fff5ba'][i % 3])
    }
  }
  grain(c, rng, 16)
  return c.canvas
}
