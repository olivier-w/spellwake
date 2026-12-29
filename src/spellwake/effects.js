import { surface, circle, gradient, haze } from '../landscape.js'

const sprites = []
export function treasure(c, index, x, y, size) {
  if (!sprites[index]) {
    const image = document.getElementById('charms')
    const d = image.naturalWidth / 4
    const stamp = surface(224)
    stamp.shadowColor = '#30133388'
    stamp.shadowBlur = 8
    stamp.shadowOffsetY = 7
    stamp.drawImage(
      image,
      (index % 4) * d + 2,
      Math.floor(index / 4) * d + 2,
      d - 4,
      d - 4,
      5,
      3,
      214,
      214,
    )
    sprites[index] = stamp.canvas
  }
  c.drawImage(sprites[index], x - size / 2, y - size / 2, size, size)
}
export function charmIcon(type) {
  const c = surface(90)
  treasure(c, type + 7, 45, 45, 90)
  return '<img alt="" src="' + c.canvas.toDataURL() + '">'
}

const vines = [
  new Path2D('M-72 -62C-110 -8 -54 7 -79 47Q-82 80 -33 79C23 76 49 92 81 61'),
  new Path2D('M-77 -53C-57 -25 -96 16 -68 53Q-56 86 -16 70C17 56 38 92 76 64'),
]
export function bramble(c, thorn, lit, cut) {
  c.save()
  c.lineCap = 'round'
  if (cut) c.setLineDash([180 * (1 - cut), 280])
  for (const [i, stem] of vines.entries()) {
    const tint = lit ? '#ffd321' : thorn ? '#954626' : '#56a936'
    for (const [width, color] of [
      [i ? 10 : 17, '#1a3019'],
      [i ? 6 : 12, tint],
      [i ? 2 : 4, lit ? '#fff9b0' : thorn ? '#eea05b' : '#b9ff66'],
    ]) {
      c.strokeStyle = color
      c.lineWidth = width
      c.stroke(stem)
    }
  }
  for (const [x, y, a] of [
    [-78, -4, 2.4],
    [-72, 48, 0.2],
    [-39, 73, 1.5],
    [27, 76, 2.6],
    [69, 68, -0.35],
  ]) {
    c.save()
    c.translate(x, y)
    c.rotate(a + cut * 2)
    if (thorn) {
      const spike = new Path2D('M-8 3Q-7 -11 12 -21Q5 -10 9 4Z')
      c.lineWidth = 3
      c.strokeStyle = '#522530'
      c.stroke(spike)
      c.fillStyle = gradient(c, -21, 3, '#ffdf9a', '#ee5162', '#9a2130')
      c.fill(spike)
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
