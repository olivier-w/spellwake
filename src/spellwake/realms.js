import { circle, gradient, poly, haze, grain } from '../landscape.js'
import { random } from '../rules.js'

export function realm(c, w, tower, won) {
  const rng = random(991 + tower)
  const small = w < 900
  const fill = (top, bottom, ...colors) => {
    c.fillStyle = gradient(c, top, bottom, ...colors)
    c.fillRect(0, top, w, bottom - top)
  }
  const path = (d, color) => {
    c.fillStyle = color
    c.fill(new Path2D(d))
  }
  function ellipse(x, y, rx, ry, col, a = 0) {
    c.beginPath()
    c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2)
    c.fillStyle = col
    c.fill()
  }
  function stroke(pts, color, thickness) {
    c.beginPath()
    for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
    c.strokeStyle = color
    c.lineWidth = thickness
    c.stroke()
  }
  function mirror(paint) {
    for (let side = 0; side < 2; side++) {
      c.save()
      if (side) {
        c.translate(w, 0)
        c.scale(-1, 1)
      }
      paint(side)
      c.restore()
    }
  }
  function flecks(count, y, h, col) {
    for (let i = 0; i < count; i++) {
      const x = rng() * w,
        b = y + rng() * h,
        r = 0.3 + 2.1 * rng() ** 3
      haze(c, x, b, r * 6, col + '59')
      circle(c, x, b, r, col)
    }
  }
  function cloud(x, y, width, col) {
    for (let j = 0; j < 14; j++) {
      const u = rng() - 0.5
      const b = width * (1 - 1.6 * Math.abs(u)) * 0.14
      ellipse(x + u * width, y - rng() * b, width * 0.17, b, col)
    }
  }
  function ridges(y, sharp, colors) {
    for (let j = 0; j < colors.length; j++) {
      const pts = [-1, 1000]
      for (let x = 0; x <= w + 5; x += 5) {
        const n = Math.sin(x * 0.016 + j * 2) + 0.5 * Math.cos(x * 0.031 + j) + 0.13 * Math.sin(x * 0.074)
        const v = y + j * 54 + sharp * n - Math.abs((2 * x) / w - 1) * 83 + rng() * 5
        pts.push(x, v)
      }
      poly(c, [...pts, w + 5, 1000], colors[j])
    }
  }
  if (tower === 1) {
    fill(0, 1000, '#06284e', '#096ca0', '#77e4df', '#ffdeb4')
    const moonX = small ? w * 0.235 : w * 0.215,
      moonY = small ? 53 : 196
    haze(c, moonX, moonY, 200, '#a6fff895')
    circle(c, moonX, moonY, small ? 29 : 65, '#e2ffec')
    flecks(w * 0.15, 0, 424, '#c5f8ff')
    for (let j = 0; j < 15; j++) cloud(rng() * w, 115 + rng() * 320, 100 + rng() * 260, '#b7f3ff19')
    ridges(490, 29, ['#4b9bb2', '#187d94', '#195574'])
    fill(565, 1000, '#63e4de', '#0d839d', '#075979', '#052a56')
    for (let j = 0; j < w * 1.4; j++) {
      const v = rng() * 423
      const u = rng() * w
      c.fillStyle =
        Math.abs(u - moonX) < 36 + v * 0.31 ? '#c1fff77c' : rng() < 0.5 ? '#a9fffb38' : '#01355740'
      c.fillRect(u, 565 + v, 4 + rng() * v * 0.2, 0.4 + rng() * 2)
    }
    mirror((side) => {
      const edge = Math.min(w * 0.25, 365)
      const base = small ? 963 : 720
      c.save()
      c.translate(0, base)
      c.scale(edge / 260, edge / 260)
      const stone = gradient(c, -370, 0, '#285780', '#0d2b50')
      path(
        'M-4 9V-390H98V-357H83V-333H105V-279H196V-301H235V-253H222V-4H169V-162C166 -239 62 -239 51 -161V12Z',
        stone,
      )
      path(
        'M-4 -387H97V-371H-4Z M-4 -334H104V-320H-4Z M-4 -279H237V-259H-4Z M162 -228H230V-208H162Z',
        '#427b94',
      )
      path('M-5 -387L48 -517L95 -387Z M153 -298L204 -388L244 -298Z', '#0a2d53')
      ellipse(44, -291, 14, 25, '#abc3ff')
      ellipse(44, -291, 8, 18, '#fffad0')
      circle(c, 204, -389, 10, '#50fff0')
      haze(c, 204, -389, 60, '#46fffab0')
      haze(c, 44, -291, 68, '#faffc894')
      for (let j = 0; j < 10; j++) ellipse(rng() * 201, 3, rng() * 54 + 19, 8 + rng() * 27, '#052c49')
      c.restore()
      if (!side) {
        for (let j = 0; j < 6; j++) {
          const y = 903 + j * 22
          const points = [-1, 1001]
          for (let x = -1; x < w + 6; x += 5) {
            points.push(x, y + 15 * Math.sin(x * 0.017 + j * 0.51) + 7 * Math.cos(x * 0.036 + j * 0.68))
          }
          poly(c, [...points, w + 6, 1001], j % 2 ? '#064468' : '#197b90')
          stroke(points.slice(2), '#7be5e450', 2)
        }
      }
      for (let j = 0; j < 44; j++) {
        const x = rng() * edge,
          y = 700 + rng() * 300,
          r = 1 + rng() ** 4 * 13
        ellipse(x, y, r, r, '#9bfaff30')
        ellipse(x - r * 0.28, y - r * 0.46, r * 0.4, r * 0.16, '#f0ffffc9', -0.5)
      }
    })
  } else if (tower === 2) {
    fill(0, 1000, '#062826', '#22765b', '#98c954', '#f5e783', '#356949')
    for (let i = 0; i < w / 9; i++) {
      const x = rng() * w
      poly(c, [x, 0, x + rng() * 32, 0, x + 30, 890, x - 19, 890], '#03402d36')
    }
    for (let i = 0; i < w / 70; i++) {
      const x = rng() * w
      poly(c, [x, 0, x + 24, 0, x - 283, 808, x - 425, 812], '#dcff8e0d')
    }
    ridges(690, 28, ['#408044', '#22634a', '#0f4a3d'])
    mirror(() => {
      c.save()
      c.scale(Math.min(w / 790, 1.45), 1)
      path('M-10 0H360 Q160 63 130 186Q68 375 177 432Q89 412 92 339Q58 698 233 819 L-10 910Z', '#082e2c')
      path('M-10 0H103 Q15 164 63 376 Q6 663 140 774L-10 910Z', '#041f28')
      for (let i = 0; i < 8; i++) {
        const x = 30 + rng() * 414,
          y = 64 + rng() * 228
        const vine = new Path2D('M' + x + ' -5 q -42 ' + y * 0.45 + ' 3 ' + y)
        c.strokeStyle = '#073427'
        c.lineWidth = 3
        c.stroke(vine)
        for (let k = 0; k < 6; k++)
          ellipse(x - 16 + Math.sin(k) * 12, (k * y) / 7, 6, 19, '#146040', k % 2 ? 0.8 : -0.8)
        circle(c, x + 3, y - 4, 7, '#f5da62')
        haze(c, x + 3, y - 4, 41, '#fff66d98')
      }
      for (let i = 0; i < 170; i++) {
        const x = rng() * 418,
          y = rng() * 116 - x * 0.24
        ellipse(x, y, rng() * 42 + 10, 35, i < 82 ? '#14553a' : '#052a24')
      }
      c.restore()
    })
    fill(774, 1000, '#06281600', '#072e20', '#031619')
    mirror((side) => {
      const span = Math.min(w * 0.23, 342)
      for (let j = 0; j < 120; j++) {
        const x = rng() * span,
          y = 891 + x * 0.5 + rng() * 101
        ellipse(x, y, 14, 32 + rng() * 63, j % 3 ? '#09503c' : '#16704c', rng() * 2 - 1)
      }
      for (let j = 0; j < 5; j++) {
        c.save()
        c.translate(span * (0.15 + j * 0.19), 880 + j * 22)
        const s = (small ? 0.54 : 1.2) * (1.21 - j * 0.16)
        c.scale(s, s)
        c.rotate(j % 2 ? 0.23 : -0.21)
        haze(c, 0, -48, 102, '#ffc57476')
        path('M-12 9Q-4 -26 -10 -52H7Q1 -24 16 9Z', gradient(c, -56, 8, '#fffab4', '#db9560', '#754632'))
        ellipse(0, -49, 43, 12, '#fff0ab')
        path(
          'M-45 -49Q-24 -108 9 -89Q31 -80 45 -49Q0 -64 -45 -49',
          gradient(c, -98, -51, '#ffa461', '#fd5332', '#b42738'),
        )
        circle(c, -14, -75, 7, '#fffacf')
        circle(c, 13, -70, 4, '#ffe592')
        c.restore()
      }
    })
    flecks(w * 0.24, 0, 990, '#ffe575')
  } else if (tower === 3) {
    fill(0, 1000, '#161836', '#384077', '#8989ce', '#b8eff5', '#1f3963')
    for (let i = 0; i < w * 0.12; i++) cloud(rng() * w, rng() * 455, 100 + rng() * 320, '#181d4812')
    const bolt = (x, y, length) => {
      const p = [x, y]
      for (let j = 1; j <= 11; j++) p.push(x + (rng() - 0.5) * length * 0.45, y + (length * j) / 11)
      c.save()
      c.shadowColor = '#70eaff'
      c.shadowBlur = 21
      stroke(p, '#87dfff', 7)
      stroke(p, '#f9ffff', 2.4)
      stroke(p.slice(6, 10).concat(x + 47, y + length * 0.64, x + 38, y + length * 0.72), '#e6ffff', 2)
      c.restore()
    }
    bolt(w * 0.1, -12, small ? 216 : 505)
    bolt(w * 0.86, -29, small ? 262 : 562)
    ridges(490, 72, ['#5b699f', '#3c4b85', '#252f63', '#191c45'])
    fill(709, 1000, '#28325500', '#4f699f', '#1a234d')
    mirror(() => {
      const span = Math.min(w * 0.23, 350)
      for (let j = 0; j < 18; j++) {
        const x = rng() * span,
          y = 1030 - (1 - x / span) * rng() ** 2 * (small ? 260 : 475)
        const b = span * 0.17
        poly(c, [x - b, 1020, x - b * 0.53, y + 45, x, y, x + b, y + 119, x + b, 1040], '#121738')
        poly(c, [x - b * 0.53, y + 45, x, y, x - b * 0.23, y + 144], '#7474ac')
      }
    })
    for (let j = 0; j < w * 0.89; j++) {
      const x = rng() * w,
        y = rng() * 1030
      stroke([x, y, x - 4, y + 8 + rng() * 14], '#bcfaff40', 1.2)
    }
    if (!won) bolt(w * 0.22, 746, 195)
  } else {
    fill(0, 1000, '#702d58', '#e05560', '#ffa45c', '#ffea9b', '#eca883')
    const x = small ? w * 0.27 : w * 0.219,
      y = small ? 53 : 233,
      r = small ? 33 : 85
    for (let j = 0; j < 40; j++) {
      const a = (j * Math.PI) / 20
      poly(
        c,
        [
          x,
          y,
          x + 1300 * Math.cos(a),
          y + 1300 * Math.sin(a),
          x + 1300 * Math.cos(a + 0.054),
          y + 1300 * Math.sin(a + 0.054),
        ],
        '#fff6b310',
      )
    }
    haze(c, x, y, 285, '#ffce47b8')
    circle(c, x, y, r, '#fffbba')
    for (let j = 0; j < 9; j++) cloud(rng() * w, 130 + rng() * 354, 291, '#ffdead33')
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < w / 77; j++)
        cloud(
          rng() * w,
          600 + i * 54 + rng() * 114,
          351,
          ['#ffa577', '#ffc68a', '#ffdbb5', '#ffd4a0', '#c56777'][i],
        )
    mirror((side) => {
      c.save()
      c.translate(w * 0.105, small ? 878 : 568 + side * 162)
      const s = small ? 0.42 : 1.12
      c.scale(s, s)
      const stone = gradient(c, -114, 55, '#ffe9aa', '#c07161')
      for (const i of [-1, 0, 1]) {
        c.fillStyle = stone
        c.fillRect(i * 63 - 17, -121, 34, 147)
        c.fillStyle = '#8a4357'
        c.fillRect(i * 63 - 17, -121, 10, 145)
      }
      poly(c, [-111, -116, 0, -201, 111, -116], '#a33f4a')
      poly(c, [-104, -131, 0, -211, 104, -131, 0, -190], '#ffd054')
      circle(c, 0, -149, 12, '#fff7b5')
      poly(c, [-139, 0, 137, 0, 85, 65, 48, 75, 8, 152, -46, 79, -89, 75], '#884051')
      poly(c, [-139, 0, 7, 0, -4, 121, -46, 79, -89, 75], '#59294a')
      ellipse(0, 0, 139, 14, '#ffe395')
      c.restore()
    })
    fill(833, 1000, '#79264e00', '#562043')
    flecks(w * 0.19, 12, 1000, '#fff8b2')
  }
  if (won) haze(c, w * 0.55, 302, 822, '#fff6b798')
  grain(c, rng, 11)
}
