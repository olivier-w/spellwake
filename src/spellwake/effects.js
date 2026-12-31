import { surface, circle, haze } from '../landscape.js'

// Index 0–7 marks an objective. Index 8–13 marks a charm on a tile.
const sprites = []
const white = '#fffef8'
const ink = '#23394a'
function stamp(index) {
  const c = surface(240)
  c.scale(2.4, 2.4)
  c.lineCap = c.lineJoin = 'round'
  function path(d, color, stroke, width = 5) {
    const p = new Path2D(d)
    if (color) {
      c.fillStyle = color
      c.fill(p)
    }
    if (stroke) {
      c.lineWidth = width
      c.strokeStyle = stroke
      c.stroke(p)
    }
  }
  if (index >= 8 && index <= 13) {
    const colors = ['#367cc4', '#d34a75', '#0b916e', '#d56729', '#7954bc', '#28455e']
    const marks = [
      'M22 50H78M38 33 21 50 38 67M62 33 79 50 62 67',
      'M50 21v58M21 50h58M30 30l40 40M30 70l40-40',
      'M29 22h42M29 78h42M34 24c0 27 32 25 32 52M66 24c0 27-32 25-32 52',
      'M50 22v56M33 38 50 21 67 38M33 62 50 79 67 62',
      'M29 29l42 42M29 71l42-42M27 40V27h13M60 27h13v13M73 60v13H60M40 73H27V60',
    ]
    circle(c, 50, 50, 49, white)
    circle(c, 50, 50, 43, colors[index - 8])
    if (index === 13) {
      for (const [i, tint] of ['#ff7467', '#ffcd5b', '#63dfc1', '#b59afa'].entries()) {
        c.beginPath()
        c.arc(50, 50, 27, (i * Math.PI) / 2, ((i + 1) * Math.PI) / 2)
        c.strokeStyle = tint
        c.lineWidth = 11
        c.lineCap = 'butt'
        c.stroke()
      }
      path('M50 34Q52 48 66 50Q52 52 50 66Q48 52 34 50Q48 48 50 34', white)
    } else path(marks[index - 8], null, white, index === 10 ? 7 : 9)
  } else if (index === 0) {
    circle(c, 50, 50, 43, '#4d87af')
    circle(c, 47, 46, 35, '#a0ddf3')
    circle(c, 44, 40, 29, '#e1f7ff')
    circle(c, 34, 32, 10, white)
  } else if (index === 1 || index === 5) {
    path('M19 78Q3 19 82 12Q91 83 19 78Z', '#249565', white)
    path('M14 83 61 36M44 53 42 37M33 64l25-1', null, '#125f4a', 7)
    if (index === 1) path('M12 47 8 7 46 28Z', '#ed6350', white)
  } else if (index === 2) {
    path('M22 72C-3 68 3 38 22 38 29 5 71 9 72 36 98 32 105 71 76 72Z', '#647193', white)
    path('M55 43 31 69H46L40 95 70 60H55Z', '#ffcc54')
  } else if (index === 3) {
    path('M46 51C-24 25 28-16 46 51M52 51C75-15 119 34 52 51', '#a0d8cd', '#387677')
    circle(c, 50, 61, 28, ink)
    circle(c, 50, 67, 18, '#ffd358')
  } else if (index === 4) {
    path('M4 15Q4 5 14 5H86Q96 5 96 15V85Q96 95 86 95H14Q4 95 4 85Z', '#9cdef1', '#5ba7c9', 2)
    path('M12 19Q12 12 19 12H49L12 49ZM26 67 74 12H86L19 83Z', '#d8faff')
    path('M50 26v48M29 38l42 24M29 62l42-24', null, white, 6)
  } else if (index === 6) {
    path('M50 6 94 50 50 94 6 50Z', '#ffbc3d', '#b87635')
    path('M50 24Q55 46 76 50Q55 54 50 76Q45 54 24 50Q45 46 50 24', white)
  } else if (index === 7) {
    path('M5 66 16 49 32 16 67 15 94 58 90 85 12 85Z', '#758795')
    path('M5 66 16 49 32 16 67 15 51 42Z', '#bbccd0')
    path('M51 42 67 15 94 58 90 85 56 85Z', '#536779')
  } else if (index === 16) {
    path('M16 44H84V89H16Z', '#ffe0ae', ink)
    path('M6 48 50 9 94 48H78L50 24 22 48Z', '#f25e53', ink)
    path('M38 89V66a12 12 0 0 1 24 0V89Z', '#426c80')
  } else {
    path('M8 8H92V92H8Z', '#efbb7a', '#8b5541', 5)
    path('M17 17H83V83H17Z', '#b5704b')
    path('M18 18 82 82M18 82 82 18', null, '#f8c383', 10)
    if (index === 15) {
      path('M9 47H91M50 10V90', null, ink, 13)
      path('M9 45H91M50 10V90', null, '#718696', 7)
      path('M39 43V35a11 11 0 0 1 22 0V43', null, ink, 6)
      path('M32 43H68V71H32Z', '#ffc445', ink)
      circle(c, 50, 56, 5, ink)
    }
  }
  return c.canvas
}
export function treasure(c, index, x, y, size) {
  sprites[index] ??= stamp(index)
  c.drawImage(sprites[index], x - size / 2, y - size / 2, size, size)
}
export function charmIcon(type) {
  const c = surface(90)
  treasure(c, type + 7, 45, 45, 90)
  return '<img alt="" src="' + c.canvas.toDataURL() + '">'
}

const stem = new Path2D('M-70 -54C-100 -11 -46 8 -74 46Q-86 82 -33 77C-1 74 13 90 65 69')
export function bramble(c, thorn, lit, cut) {
  c.save()
  c.lineCap = 'round'
  if (cut) c.setLineDash([275 * (1 - cut), 310])
  c.strokeStyle = lit ? '#efab34' : thorn ? '#8f5142' : '#258064'
  c.lineWidth = 13
  c.stroke(stem)
  for (const [x, y, a] of [
    [-75, -4, 2.2],
    [-72, 48, 0.1],
    [-39, 76, 0.5],
    [20, 79, 1.1],
    [62, 71, -0.2],
  ]) {
    c.save()
    c.translate(x, y)
    c.rotate(a + cut * 2)
    if (thorn) {
      c.fillStyle = lit ? '#ffce4c' : '#d84d48'
      c.fill(new Path2D('M-12 3Q-12-14 13-28Q5-10 12 4Z'))
    } else treasure(c, 5, 0, -6, 42)
    c.restore()
  }
  c.restore()
}

export function scatter(c, x, y, kind, t) {
  if (t <= 0 || t >= 1) return
  c.save()
  c.globalAlpha = 1 - t * t
  for (let j = 0; j < 7; j++) {
    const a = j * 2.4 + x
    const r = (36 + 11 * j) * (1 - (1 - t) ** 2)
    const px = x + r * Math.cos(a),
      py = y + r * Math.sin(a) - 47 * t + 71 * t * t
    c.save()
    c.translate(px, py)
    c.rotate(a + t * 4)
    if (kind === 'vine' && j % 2) treasure(c, 5, 0, 0, 41 * (1 - 0.6 * t))
    else if (kind === 'tide') {
      circle(c, 0, 0, 10 - t * 5, '#59c6f9cd')
      circle(c, -2, -3, 4, '#e9ffff')
    } else {
      c.fillStyle = j % 2 ? '#fffbd4' : kind === 'ice' ? '#45d9ff' : '#ffbc40'
      c.fill(new Path2D('M-5 0L0 -17L5 0L0 16Z'))
    }
    c.restore()
  }
  c.restore()
}
export function boxes(c, s, hit, remove, previous) {
  if (!s.boxes) return
  s.boxes.forEach((n, i) => {
    if (!n) return
    const x = (i % 5) * 200 + 100,
      y = Math.floor(i / 5) * 200 + 100
    const crack = !previous && hit?.cracked?.includes(i)
    c.save()
    c.translate(x, y)
    if (crack) {
      haze(c, 0, 0, 142, '#ffbf19ff')
      if (remove) scatter(c, 0, 0, n === 3 ? 'ice' : 'crate', remove)
      c.rotate(Math.sin(remove * Math.PI * 4) * 0.11)
      c.globalAlpha = 1 - remove ** 2
    }
    treasure(c, n === 3 ? 4 : n + 13, 0, 0, crack ? 211 : 201)
    c.restore()
  })
}
const hues = ['', '#61dfff', '#ff5496', '#78ffbd', '#ffa429', '#b076ff', '#63f6eb']
export function blasts(c, hit, t, points) {
  const pulse = Math.sin(Math.PI * t)
  function beam(x, y, dx, dy, color) {
    const reach = 1440 * (1 - (1 - t) ** 3)
    c.beginPath()
    c.moveTo(x + dx * reach, y + dy * reach)
    c.lineTo(x - dx * reach, y - dy * reach)
    c.strokeStyle = color
    c.lineWidth = 39 - 26 * t
    c.stroke()
    c.strokeStyle = '#fffee2'
    c.lineWidth = 9
    c.stroke()
  }
  c.save()
  c.globalAlpha = pulse
  c.shadowBlur = 19
  for (const { i, type } of hit.magic) {
    const [x, y] = points[i]
    const hue = hues[type]
    c.shadowColor = hue
    if (type === 1 || type === 4) beam(x, y, Number(type === 1), Number(type === 4), hue)
    else if (type === 5) {
      beam(x, y, 1, 1, hue)
      beam(x, y, -1, 1, hue)
    } else {
      c.beginPath()
      c.arc(x, y, t * (type === 2 ? 381 : type === 6 ? 670 : 117), 0, Math.PI * 2)
      c.lineWidth = 31 - 20 * t
      c.strokeStyle = hue
      if (type === 6) {
        const halo = c.createLinearGradient(x - 340, y - 230, x + 340, y + 230)
        ;['#ff5680', '#ffcd4e', '#51ffaa', '#34d6ff', '#af62ff'].forEach((color, j) =>
          halo.addColorStop(j / 4, color),
        )
        c.strokeStyle = halo
      }
      c.stroke()
      c.lineWidth = 7
      c.strokeStyle = 'white'
      c.stroke()
    }
  }
  if (hit.fusion >= 2) {
    const [x, y] = points[hit.links.at(-1)]
    c.shadowColor = '#ffb400'
    if (hit.fusion === 3) {
      for (let r = 100; r < 1000; r += 200) beam(x, r, 1, 0, '#ffbe55')
    } else {
      beam(x, y, 1, 0, '#ffbe55')
      beam(x, y, 0, 1, '#ffbe55')
    }
  }
  c.restore()
}
