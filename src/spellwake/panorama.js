import { circle, gradient } from '../landscape.js'
import { random } from '../rules.js'
import { atlasColors } from './journey.js'

const paper = '#fff7df'
const flag = '#e4654c'

function fill(c, ink, path) {
  c.fillStyle = ink
  c.fill(new Path2D(path))
}

function line(c, ink, width, path) {
  c.lineWidth = width
  c.strokeStyle = ink
  c.stroke(new Path2D(path))
}

function stamp(c, x, y, scale, draw) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  draw()
  c.restore()
}

function cloud(c, x, y, k) {
  stamp(c, x, y, k, () => {
    fill(
      c,
      '#fffdf0c0',
      'M-68 0 Q-59 -9 -41 -7 Q-34 -26 -17 -20 C-9 -47 28 -47 31 -18 Q48 -21 54 -8 Q74 -9 82 0 Z',
    )
    line(c, '#fffdf0c0', 3, 'M-43 7h23m7 0h43')
  })
}

function mountain(c, x, y, k, ink, snow) {
  stamp(c, x, y, k, () => {
    fill(
      c,
      ink,
      'M-157 152 L-81 84 -70 80 -42 40 -27 30 -9 3 Q0 -8 9 3 L22 24 42 35 61 65 87 82 155 152Z',
    )
    fill(c, '#152d4b19', 'M0 0L22 24 42 35 61 65 87 82 155 152 20 152 -27 91 -13 80 -25 51 3 36Z')
    if (snow)
      fill(
        c,
        '#fffaf2ce',
        'M-42 40L-27 30 -9 3 Q0 -8 9 3 L22 24 42 35 51 49 24 37 18 52 -3 31 -22 50 -19 33Z',
      )
  })
}

function sky(c, p, margin) {
  c.fillStyle = gradient(c, 0, 250, p.sky, p.horizon)
  c.fillRect(-margin, 0, 444 + margin * 2, 360)
  const eclipse = p.page === 5
  const x = eclipse ? 247 : p.page % 2 ? 283 : 157
  const y = eclipse ? 173 : 204
  circle(c, x, y, eclipse ? 50 : 44, p.sun)

  for (let i = -Math.ceil(margin / 444); i <= Math.ceil(margin / 444); i++) {
    cloud(c, 444 * i + 56, 159 + ((p.page * 7) % 40), 0.69)
    cloud(c, 444 * i + 380, 198 - ((p.page * 11) % 42), 0.89)
    cloud(c, 444 * i + 115, 215, 0.46)
  }
  const range = Math.ceil((margin + 270) / 91)
  for (let row = 0; row < 2; row++) {
    c.globalAlpha = row ? 0.74 : 0.42
    for (let i = -range; i <= range; i++) {
      const x = 240 + i * 91 + 51 * row
      const y = 181 + 53 * row + 24 * Math.sin(i * 21 + p.page * 0.93) + (p.flat ? 42 : 0)
      mountain(c, x, y, p.flat ? 0.75 : 1.1, p.ridge, p.snow || p.page === 7)
    }
  }
  c.globalAlpha = 1
}

function fir(c, p, x, y, k, dark) {
  stamp(c, x, y, k, () => {
    fill(c, p.deep, 'M-3 0L-1 -46H1L3 0Z')
    fill(
      c,
      dark ? p.deep : p.meadow,
      'M0 -104Q9 -74 19 -65L11 -67Q17 -51 25 -43L15 -44Q24 -26 32 -20Q0 -10 -32 -20Q-21 -30 -16 -44L-25 -43Q-15 -54 -11 -67L-18 -65Z',
    )
    fill(
      c,
      '#12274427',
      'M0 -104Q9 -74 19 -65L11 -67Q17 -51 25 -43L15 -44Q24 -26 32 -20Q13 -15 0 -15Z',
    )
    if (p.snow)
      fill(
        c,
        '#fffdf3e6',
        'M0 -104Q9 -74 19 -65L3 -71 -5 -68 -12 -71 -18 -65ZM-11 -67Q-15 -54 -25 -43L-13 -47 4 -43 15 -49 25 -43Q11 -59 11 -67L0 -61Z',
      )
  })
}

function roundTree(c, p, x, y, k, foliage) {
  stamp(c, x, y, k, () => {
    const ink = foliage ?? p.meadow
    circle(c, -14, -45, 24, ink)
    circle(c, 16, -46, 28, ink)
    circle(c, -4, -72, 29, ink)
    fill(c, '#14344a21', 'M-29 -26 Q24 -34 24 -73 C55 -64 47 -13 13 -18 L3 -20Q-9 -17 -29 -26')
    fill(c, p.deep, 'M-3 0L-1 -30 -18 -51 -1 -36 1 -80 4 -49 20 -66 4 -42 4 0Z')
    if (p.page === 10) {
      for (const [x, y] of [
        [-15, -73],
        [14, -36],
        [7, -83],
        [-24, -51],
        [28, -55],
      ]) {
        stamp(c, x, y, 1, () => {
          fill(c, '#ffdf83', 'M0 -6C-3 -6 -2 -3 -5 1A5 5 0 1 0 5 1Q2 -6 0 -6Z')
          line(c, p.deep, 1.6, 'M0 -6l2 -4')
        })
      }
    }
  })
}

function house(c, p, x, y, k, walls = paper) {
  stamp(c, x, y, k, () => {
    fill(c, p.deep, 'M10 -39V-61H18V-39Z')
    fill(c, walls, 'M-29 0V-30L-13 -54H17L31 -30V0Z')
    fill(c, '#18345124', 'M2 0V-30H31V0Z')
    fill(c, p.accent, 'M-36 -30L-14 -58H17L37 -30H1L-14 -49 -29 -30Z')
    fill(c, '#0f213b19', 'M-14 -58L-8 -58 10 -30H1L-14 -49Z')
    fill(c, p.deep, 'M-20 0V-14A6 6 0 0 1 -8 -14V0ZM8 -20H15V-11H8ZM20 -20H27V-11H20Z')
    circle(c, -14, -33, 4, p.deep)
    circle(c, -14, -33, 2.2, '#ffda82')
    if (p.snow) line(c, '#fffef8', 4.8, 'M-34 -30L-14 -58H17L35 -30M-14 -58L4 -30')
  })
}

function tower(c, p, x, y, k, banner = false) {
  stamp(c, x, y, k, () => {
    if (banner) {
      line(c, p.deep, 2, 'M0 -94V-126')
      fill(
        c,
        flag,
        'M1 -126Q8 -130 17 -125Q22 -123 29 -126L24 -120 29 -115Q22 -111 14 -115Q6 -119 1 -114Z',
      )
    }
    fill(c, paper, 'M-15 0L-13 -53H13L15 0Z')
    fill(c, '#21446326', 'M0 0V-49H-13V-53H13L15 0Z')
    fill(c, p.deep, 'M-21 -53Q-8 -69 0 -106Q7 -73 21 -53ZM-4 -26V-36A4 4 0 1 1 4 -36V-26Z')
    fill(c, p.accent, 'M-21 -53Q-8 -69 0 -106L0 -53Z')
    fill(c, '#ffcf7e', 'M-2 -27V-35A2 2 0 0 1 2 -35V-27Z')
    circle(c, 0, -104, 2.8, '#ffca69')
  })
}

function keep(c, p, x, y, k, count) {
  stamp(c, x, y, k, () => {
    if (count > 3) {
      tower(c, p, -42, -27, 0.81)
      tower(c, p, 42, -28, 0.9)
    }
    tower(c, p, 0, -31, 0.98, true)
    fill(c, '#ecdac0', 'M-61 0V-39H61V0Z')
    fill(c, p.deep, 'M-61 -39L-53 -57H53L61 -39Z')
    fill(c, paper, 'M-27 0V-39L0 -65 27 -39V0Z')
    fill(c, p.deep, 'M-10 0V-16A10 10 0 1 1 10 -16V0ZM-47 -14V-25H-40V-14ZM40 -14V-25H47V-14Z')
    line(c, p.accent, 4, 'M-29 -39L0 -66 29 -39')
    circle(c, 0, -42, 6, p.accent)
    circle(c, 0, -42, 3.5, '#ffe59b')
    for (const side of [-1, 1]) tower(c, p, side * 60, 0, 0.76, count === 7)
  })
}

function lighthouse(c, p, x, y) {
  stamp(c, x, y, 1, () => {
    fill(c, paper, 'M-25 0L-14 -77H14L25 0Z')
    fill(c, flag, 'M-19 -46L16 -61 19 -43 -22 -28Z')
    fill(c, '#19365329', 'M0 0V-77H14L25 0Z')
    fill(
      c,
      p.deep,
      'M-5 0V-12Q-5 -19 0 -19T5 -12V0ZM-22 -74V-79H-13V-100H13V-79H22V-74ZM-17 -100L0 -116 17 -100Z',
    )
    fill(c, '#ffe393', 'M-10 -97H10V-82H-10Z')
    line(c, p.deep, 1.6, 'M0 -111V-127M-4 -98V-81M4 -98V-81')
  })
}

function crystal(c, x, y, k, ink) {
  stamp(c, x, y, k, () => {
    for (const [x, angle, length] of [
      [0, 0.09, 1],
      [7, 0.5, 0.68],
      [-7, -0.43, 0.56],
    ]) {
      c.save()
      c.translate(x, 0)
      c.rotate(angle)
      c.scale(length, length)
      fill(c, ink, 'M-16 0V-79L0 -112 16 -79V0Z')
      fill(c, '#ffffff94', 'M-16 -79L0 -112 16 -79 0 -66Z')
      fill(c, '#21375936', 'M0 0V-66L16 -79V0Z')
      c.restore()
    }
  })
}

function mill(c, p) {
  fill(c, paper, 'M231 263L245 185H289L302 263Z')
  fill(c, '#18345124', 'M267 263V185H289L302 263Z')
  fill(c, p.deep, 'M260 263V245A7 7 0 1 1 274 245V263ZM242 218H299V222H242Z')
  fill(c, p.accent, 'M235 196L254 164H280L299 196Z')
}

function treehouse(c, p) {
  for (const [x, y, k] of [
    [165, 200, 1.1],
    [226, 193, 1],
    [194, 143, 0.79],
    [252, 158, 0.84],
    [144, 163, 0.8],
  ]) {
    stamp(c, x, y, k, () => {
      circle(c, 0, 0, 43, p.meadow)
      fill(c, '#19435129', 'M-41 10Q0 30 39 -15A42 42 0 0 1 -41 10')
      line(c, '#c6e6ab', 3, 'M-29 -4l-2 -6M-23 -8l2 -5M-5 -21l3 -5')
    })
  }
  fill(
    c,
    p.deep,
    'M184 294Q208 250 203 226L154 189 206 212 204 174 214 204 253 169 219 224Q226 269 246 294Z',
  )
  house(c, p, 187, 236, 1.05)
  line(c, p.deep, 4, 'M149 236H228')
  line(c, p.deep, 2, 'M152 236Q90 295 -4 232M223 236Q339 295 457 215')
  line(c, paper, 1.5, 'M152 222Q90 281 -4 218M223 222Q339 281 457 201')
  for (const [x, y] of [
    [22, 234],
    [54, 246],
    [83, 251],
    [116, 245],
    [332, 260],
    [377, 251],
    [411, 240],
  ]) {
    line(c, p.deep, 1.4, 'M' + x + ' ' + (y - 6) + 'v14')
    circle(c, x, y + 10, 5.3, '#ffdc76')
    circle(c, x, y + 10, 2.5, paper)
  }
}

function landmark(c, p) {
  switch (p.page) {
    case 0:
      keep(c, p, 242, 264, 0.93, 5)
      break
    case 1:
      treehouse(c, p)
      break
    case 2:
      fir(c, p, 293, 254, 1.08, true)
      house(c, p, 264, 258, 0.91)
      fir(c, p, 229, 269, 0.59, true)
      break
    case 3:
      lighthouse(c, p, 174, 257)
      break
    case 4:
      keep(c, p, 169, 252, 0.74, 3)
      break
    case 5:
      circle(c, 247, 173, 49, p.sun)
      circle(c, 243, 169, 45, p.deep)
      tower(c, p, 147, 266, 0.97)
      tower(c, p, 335, 268, 0.66)
      break
    case 6:
      roundTree(c, p, 136, 253, 0.81, p.deep)
      house(c, p, 180, 257, 1.3, '#ffdfa2')
      house(c, p, 233, 259, 0.76)
      break
    case 7:
      mountain(c, 184, 135, 1.38, p.ridge, true)
      house(c, p, 261, 261, 0.71)
      break
    case 8:
      tower(c, p, 207, 257, 0.77)
      house(c, p, 174, 257, 1.2)
      break
    case 9:
      mill(c, p)
      break
    case 10:
      roundTree(c, p, 269, 256, 1.31)
      house(c, p, 214, 257, 0.9)
      roundTree(c, p, 168, 253, 0.81)
      break
    case 11:
      roundTree(c, p, 298, 259, 1.38)
      for (let i = 0; i < 6; i++) {
        const w = 40 - i * 3.1
        line(
          c,
          i % 2 ? '#d5853c' : '#f6be59',
          20,
          'M' + (247 - w) + ' ' + (249 - i * 14) + 'h' + 2 * w,
        )
      }
      circle(c, 247, 222, 9, p.deep)
      break
    case 12:
      house(c, p, 169, 262, 0.73)
      house(c, p, 202, 264, 1.1)
      lighthouse(c, p, 292, 262)
      break
    case 13:
      mountain(c, 203, 170, 0.78, p.meadow)
      for (const [x, y, k] of [
        [134, 251, 0.62],
        [159, 253, 0.4],
        [280, 257, 0.52],
      ]) {
        stamp(c, x, y, k, () => {
          fill(c, p.deep, 'M-7 2Q23 -62 1 -113H9Q32 -61 3 2Z')
          fill(
            c,
            p.meadow,
            'M4 -104Q-35 -158 -64 -119Q-37 -129 0 -101 Q-47 -117 -51 -66Q-27 -95 3 -99Q-13 -83 -8 -61Q4 -85 10 -100Q47 -101 66 -76Q69 -114 19 -106Q49 -136 62 -117Q45 -154 9 -108Z',
          )
        })
      }
      break
    case 14:
      fir(c, p, 219, 258, 0.88, true)
      house(c, p, 257, 260, 1)
      break
    case 15:
      mountain(c, 250, 124, 1.18, p.ridge, true)
      break
    case 16:
      fill(c, p.ridge, 'M52 272L117 188 183 136 250 123 303 158 337 179 407 273Z')
      fill(c, p.deep, 'M112 256L157 196 218 153 270 162 332 263Z')
      crystal(c, 235, 267, 1.22, p.accent)
      break
    case 17:
      fill(c, p.deep, 'M84 306L157 250 209 164H248L283 232 365 306Z')
      fill(c, p.water, 'M165 246L209 164H248L289 238 259 205 248 210 230 184 216 220 209 189Z')
      house(c, p, 152, 268, 0.94, p.accent)
      break
    case 18:
      keep(c, p, 244, 261, 0.97, 3)
      break
    case 19:
      keep(c, p, 211, 254, 0.96, 7)
      break
  }
}

function field(c, p, margin, rng) {
  // The same valley floor can carry waves, furrows or snow.
  if (p.flat && p.page !== 1 && p.page !== 18) {
    c.fillStyle = gradient(c, 265, 782, p.horizon, p.water)
    c.fillRect(-margin, 268, 444 + margin * 2, 619)
    for (let i = 0; i < 11; i++) {
      const x = 35 + i * 38
      if (p.page === 8 || p.page === 9) {
        const step = i * 17
        fill(
          c,
          p.meadow + '53',
          `M${130 + step} 288Q${x - 85} 388 ${x + (i - 5) * 63} 756h39Q${x - 72} 388 ${137 + step} 288Z`,
        )
      }
      for (let j = 0; j < 5; j++) {
        const y = 301 + j * 89 + 17 * Math.sin(i * 29)
        stamp(c, x + rng() * 21, y + rng() * 59, 0.4 + rng() * 0.52, () => {
          line(c, p.meadow + '96', 2.4, 'M-6 -4L-2 1M2 0L5 -6')
          if (rng() > 0.5) circle(c, 12, 5, 2.8, paper)
        })
      }
    }
    return
  }
  c.fillStyle = gradient(c, 265, 825, p.water, p.ridge)
  c.fillRect(-margin, 268, 444 + margin * 2, 619)
  for (let x = 0; x < margin + 444; x += 444) {
    for (const side of x ? [-1, 1] : [1]) {
      c.lineWidth = 2
      c.strokeStyle = '#fffce04d'
      c.beginPath()
      for (let i = 0; i < 117; i++) {
        const u = x * side + rng() * 444
        const v = 282 + rng() * 530
        c.moveTo(u, v)
        c.lineTo(u + 4 + rng() * 17, v)
      }
      c.stroke()
    }
  }
}

function grove(c, p, x, y, size) {
  if (p.page === 16 || p.page === 17) {
    crystal(c, x, y, size, p.accent)
    return
  }
  for (const [dx, dy, k] of [
    [-32, 5, 0.71],
    [19, 1, 0.78],
    [-3, 5, 1.06],
  ]) {
    const a = x + dx * size
    const b = y + dy * size
    if (p.flat) roundTree(c, p, a, b, k * size, dy === 1 ? p.deep : undefined)
    else fir(c, p, a, b, k * size, dy === 1 || (dy === 5 && p.snow))
  }
}

function shore(c, p, margin) {
  // Draw a low island behind the landmark and fold the grass over its base.
  fill(c, p.ridge, 'M-80 285Q68 262 128 252Q172 242 242 252T521 284Q472 293 437 293H-14Z')
  c.save()
  c.clip(new Path2D('M-24 58H480V279H-24Z'))
  landmark(c, p)
  c.restore()
  fill(
    c,
    p.meadow,
    'M-5 285Q88 257 149 253Q197 250 272 259Q338 248 449 286Q405 292 333 289H116Q40 288 -5 285Z',
  )
  if (p.clouds) {
    for (const [x, y, k] of [
      [24, 335, 1.39],
      [393, 466, 1.56],
      [54, 608, 1.91],
      [221, 782, 2.32],
    ]) {
      cloud(c, x, y, k)
    }
    for (const [x, y, k] of [
      [49, 449, 0.74],
      [412, 352, 0.58],
      [380, 585, 0.89],
    ]) {
      stamp(c, x, y, k, () => {
        fill(c, p.ridge, 'M-73 0H74L45 36 11 59 -13 82 -37 44Z')
        fill(c, p.deep, 'M-73 0H37L14 13 -13 82 -37 44Z')
        grove(c, p, 11, -3, 0.93)
        fill(c, p.meadow, 'M-74 0Q-9 -19 74 0Q0 8 -74 0Z')
      })
    }
    return
  }
  for (const side of [-1, 1]) {
    c.save()
    if (side > 0) {
      c.translate(444, 0)
      c.scale(-1, 1)
    }
    const shift = ((p.page * 17) % 49) - (side === 1 ? 32 : 2)
    const bank = (ink, path) =>
      fill(c, ink, 'M' + (-margin - 700) + ' ' + path + 'H' + (-margin - 700) + 'Z')
    c.translate(0, shift)
    // Light and dark cuts share the edge of the bank instead of meeting at a seam.
    bank(p.ridge, '258 Q-546 262 -396 232 T-163 255 C-58 302 23 208 99 294Q130 316 166 326')
    bank(p.meadow, '290 Q-529 252 -402 286 C-187 328 -174 253 -78 263 C38 276 3 315 139 326')
    if (!p.sea) grove(c, p, 39, 306, 0.48)
    c.translate(0, side === 1 ? -19 : 0)
    if (!p.sea) {
      bank(p.ridge, '312Q-497 330 -327 303C-164 279 -114 342 -52 344S35 326 87 390Q122 438 181 439')
      bank(p.meadow, '328Q-555 335 -402 375C-284 398 -60 292 33 376Q97 431 166 439')
      if (p.page === 18 || p.page === 5) tower(c, p, 40, 405, 0.93, true)
      else grove(c, p, 39, 408, side > 0 ? 0.62 : 0.73)
    }
    c.translate(0, side > 0 ? -36 : 0)
    bank(p.ridge, '322 C-573 306 -417 411 -243 384C19 345 -2 502 124 531Q175 534 203 559')
    bank(p.deep, '368 C-447 315 -242 443 -140 428C66 401 -38 481 87 530Q112 541 127 559')
    bank(
      p.meadow,
      '392 C-535 481 -329 427 -224 447C-132 475 -78 432 5 460Q32 493 60 516Q-125 425 -198 486T-457 469',
    )
    settlement(c, p, side)
    c.restore()
  }
}

function posy(c, x, y, k, ink, bloom) {
  stamp(c, x, y, k, () => {
    fill(
      c,
      ink,
      'M-3 0Q-29 -7 -34 -31Q-12 -27 -3 -11Q-21 -29 -12 -53Q1 -33 1 -17Q3 -41 26 -48Q29 -27 10 -16Q28 -30 37 -22Q20 -2 6 0Z',
    )
    line(c, ink, 2.5, 'M1 -8Q8 -32 1 -61')
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4
      circle(c, 1 + 6 * Math.sin(a), -62 + 6 * Math.cos(a), 4.5, bloom)
    }
    circle(c, 1, -62, 3.5, '#ffcc70')
  })
}

function mushrooms(c, x, y, k) {
  stamp(c, x, y, k, () => {
    fill(c, '#feedcc', 'M-11 0Q-1 -18 -5 -36H6Q14 -11 6 0Z')
    fill(c, '#dfa75c', 'M-5 -34H6L8 -26 -5 -24Z')
    fill(c, flag, 'M-26 -33Q-30 -38 -14 -53Q1 -65 18 -51Q29 -39 24 -33Q0 -27 -26 -33')
    circle(c, -16, -42, 3.8, paper)
    circle(c, 9, -49, 4.2, paper)
    circle(c, 19, -39, 2.2, paper)
    circle(c, 1, -38, 2.9, paper)
  })
}

function corn(c, x, y, k) {
  stamp(c, x, y, k, () => {
    line(c, '#e38a46', 2.5, 'M0 0L-7 -92')
    for (let i = 0; i < 6; i++) {
      fill(
        c,
        i % 2 ? '#ffbc55' : '#ffe38a',
        'M-4 -43Q-18 -48 -16 -59Q-6 -56 -4 -43 M-4 -43Q6 -57 9 -56Q7 -45 -4 -43Z',
      )
      c.translate(-0.7, -8)
    }
  })
}

function settlement(c, p, side) {
  if (p.page === 1) {
    if (side === 1) {
      for (const [x, y, k] of [
        [27, 509, 1.1],
        [59, 520, 0.62],
      ])
        mushrooms(c, x, y, k)
    } else house(c, p, 45, 534, 1)
  } else if (p.page === 6 || p.page === 14) {
    line(c, '#ffe7bf', 4.2, 'M-10 467L95 524M-10 478L95 535')
    line(c, '#f8cd98', 6, 'M10 452V494M42 470V512M74 486V528')
    posy(c, 27, 515, 0.44, p.meadow, p.accent)
  } else if (p.page === 8 || p.page === 9) {
    for (let i = 0; i < 6; i++) corn(c, 14 + i * 11, 517 + i * 6, 1.15 - 0.09 * i)
  } else if (p.page === 11) {
    for (const [x, y] of [
      [17, 513],
      [64, 534],
      [34, 547],
    ])
      posy(c, x, y, 1.1, p.meadow, paper)
  } else if (p.page === 19) {
    tower(c, p, 43, 535, 1.07, true)
  } else if (!p.sea) {
    grove(c, p, 24, 514, 0.94)
  } else {
    fill(c, p.deep, 'M54 555L62 548H78L99 555ZM133 584L153 578 163 579 175 584Z')
    line(c, paper, 1.5, 'M117 586H160 M182 562H238 M66 570H83')
  }
}

function verge(c, p, margin, rng) {
  // Air between groups of trees preserves their silhouettes on a wide display.
  const ext = margin + 700
  for (const side of [-1, 1]) {
    c.save()
    if (side > 0) {
      c.translate(444, 0)
      c.scale(-1, 1)
      c.translate(0, -35)
    }
    const bank = (ink, path) => fill(c, ink, `M-${ext} ${path}H-${ext}Z`)
    if (!p.clouds) {
      for (let i = 0; i < Math.ceil(margin / 320); i++) {
        const x = -149 - 320 * i
        grove(c, p, x - 87, 375, 0.88)
        grove(c, p, x + 12, 415, 1.12)
        if (side < 0) house(c, p, x - 34, 449, 1.16)
        else grove(c, p, x - 74, 434, 1.4)
      }
    }
    bank(
      p.deep,
      '447 Q-528 498 -394 457 C-287 426 -203 485 -111 501Q-17 517 0 564C63 669 99 578 163 714Q183 743 234 764',
    )
    bank(
      p.ridge,
      '506Q-445 532 -312 506 C-140 451 -57 587 40 588 Q120 574 163 714 Q120 641 91 640C-14 650 -78 537 -232 560T-488 541',
    )
    bank(
      p.meadow,
      '545 Q-429 561 -316 541 C-224 516 -104 566 22 633 Q123 678 136 737Q201 754 240 764',
    )
    for (let i = 0; i < Math.ceil(margin / 320); i++) {
      const x = -168 - 320 * i
      grove(c, p, x - 56, 640, side === 1 ? 1.74 : 1.36)
      grove(c, p, x + 18, 579, side === 1 ? 1.52 : 1.82)
    }
    if (side < 0) {
      if (p.page === 4 || p.page === 19) tower(c, p, 54, 693, 1.45, true)
      else grove(c, p, 32, 694, 1.25)
    } else if (p.page === 1 || p.page === 11) {
      roundTree(c, p, 58, 682, 1.2)
      roundTree(c, p, 20, 702, 1.07, p.deep)
    } else if (p.page === 10) {
      roundTree(c, p, 42, 723, 1.48)
    } else if (p.sea || p.page === 16 || p.page === 17) {
      grove(c, p, 52, 707, 1.02)
    } else {
      fir(c, p, 31, 696, 1.56, true)
      house(c, p, 74, 711, 1.19)
    }
    c.restore()
  }
  fill(
    c,
    p.deep,
    'M-' +
      ext +
      ' 563Q-372 648 -304 590 Q-154 540 -16 666 Q154 760 192 787 T371 689 Q451 597 564 606 T' +
      (444 + ext) +
      ' 555V940H-' +
      ext +
      'Z',
  )
  for (const side of [-1, 1]) {
    const center = side < 0 ? 0 : 444
    for (let i = 0; i < 9; i++) {
      const x = i * 14 + rng() * 11
      const y = 709 + x * 0.79 + rng() * 22 - (side === 1 ? 7 : 0)
      const px = center - side * x
      if (p.page === 16 || p.page === 17) {
        if (i === 0) crystal(c, px, y, 0.68, p.accent)
      } else if (p.page === 8 || p.page === 9) {
        corn(c, px, y, 0.49 + rng() * 0.39)
      } else if (p.snow) {
        circle(c, px, y, 2 + rng() * 4, paper)
      } else if (p.page === 1 && i % 4 === 0) {
        mushrooms(c, px, y, 0.62 + rng() * 0.27)
      } else {
        posy(c, px, y, 0.38 + rng() * 0.48, i % 2 ? p.meadow : p.ridge, i % 4 ? paper : p.accent)
      }
    }
    for (let i = 0; i < Math.ceil(margin / 256); i++) {
      const x = center + side * (i * 256 + 162)
      for (let j = 0; j < 4; j++) {
        posy(
          c,
          x + (rng() - 0.5) * 171,
          782 + rng() * 117,
          0.74 + rng() * 1.31,
          j % 2 ? p.meadow : p.ridge,
          j % 3 ? p.accent : paper,
        )
      }
    }
  }
  // Low, overlapping grass silhouettes anchor the near edge of the print.
  c.fillStyle = '#12263839'
  c.beginPath()
  for (let x = -margin - 80; x < 524 + margin; x += 22 + 41 * rng()) {
    const h = 790 + 71 * Math.sin(x / 173) + 17 * rng()
    c.moveTo(x, 888)
    c.quadraticCurveTo(x - 8, h + 22, x - 33, h)
    c.quadraticCurveTo(x + 2, h, x + 9, h + 47)
    c.quadraticCurveTo(x + 5, h + 11, x + 59, h - 17)
    c.quadraticCurveTo(x + 22, h + 10, x + 60, 888)
    c.closePath()
  }
  c.fill()
}

export function panorama(c, page, margin) {
  const [skyColor, horizon, sun, ridge, deep, , water, meadow, accent] = atlasColors[page]
  const p = {
    page,
    sky: skyColor,
    horizon,
    sun,
    ridge,
    deep,
    water,
    meadow,
    accent,
    snow: page === 2 || page === 15,
    sea: [3, 12, 13].includes(page),
    clouds: page === 4 || page === 15,
    flat: [1, 6, 8, 9, 10, 11, 14, 18].includes(page),
  }
  const rng = random(4421 + page * 7329)
  c.save()
  c.lineJoin = c.lineCap = 'round'
  sky(c, p, margin)
  field(c, p, margin, rng)
  shore(c, p, margin)
  verge(c, p, margin, random(700 + page))
  c.restore()
}
