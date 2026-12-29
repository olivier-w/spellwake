import { LatheGeometry, Mesh, MeshPhongMaterial, Vector2, DoubleSide } from 'three'
import {
  ball,
  box,
  shadow,
  drum,
  draw,
  decal,
  glow,
  group,
  hoop,
  jewel,
  light,
  pi,
  gold,
  cream,
} from './craft.js'
import { kitten } from './collectibles.js'
import { random } from '../rules.js'

const indigo = '#332364',
  velvet = '#58298e',
  bronze = '#a65538',
  mint = '#67e8f3'
const unit = (x) => Math.max(0, Math.min(1, x))

// A night sky etched with two rings of stars. Keep the center clear for the model.
function nightSky() {
  return draw(768, 768, (c) => {
    c.translate(384, 384)
    const haze = c.createRadialGradient(0, 0, 10, 0, 0, 380)
    for (const [stop, tone] of [
      [0, '#c1f9ff'],
      [0.44, '#7cbcf3'],
      [0.63, '#8975deab'],
      [0.82, '#6c62c04d'],
      [1, '#766fd600'],
    ])
      haze.addColorStop(stop, tone)
    c.fillStyle = haze
    c.fillRect(-384, -384, 768, 768)
    c.strokeStyle = '#c8e7ff9c'
    for (const r of [231, 240, 282]) {
      c.beginPath()
      c.arc(0, 0, r, 0, pi * 2)
      c.lineWidth = r === 240 ? 3 : 1.5
      c.stroke()
    }
    const rng = random(18)
    for (let j = 0; j < 96; j++) {
      c.rotate(pi / 48)
      c.fillStyle = j % 4 ? '#cbf9ffad' : '#ffedac'
      c.fillRect(-1, -241, 2, j % 4 ? -5 : -13)
      if (j % 8 === 0) {
        c.beginPath()
        c.moveTo(0, -263)
        c.lineTo(8, -282)
        c.lineTo(0, -302)
        c.lineTo(-8, -282)
        c.fill()
      }
      const d = 250 + 112 * rng()
      c.fillStyle = '#ffeeb5'
      c.beginPath()
      c.arc(0, -d, rng() * 2.2, 0, 2 * pi)
      c.fill()
    }
  })
}

function spellbook(parent, y, turn, width, height, color) {
  const book = group(parent, 0, y, 0)
  book.rotation.y = turn
  const depth = width * 0.66
  const w = width / 2,
    d = depth / 2
  box(book, '#fbd698', 0, 0, 0, width - 0.17, height - 0.06, depth - 0.13)
  for (const s of [-1, 1]) {
    box(book, color, 0, (s * height) / 2, 0, width, 0.082, depth)
    box(book, gold, 0, (s * height) / 2, 0, width + 0.014, 0.022, depth + 0.015)
    for (const k of [-1, 1]) {
      box(book, gold, s * (w - 0.17), (k * height) / 2, d - 0.095, 0.36, 0.105, 0.22)
      jewel(book, cream, s * (w - 0.17), (k * height) / 2, d + 0.03, 0.08, 0.07, 0.04)
      box(book, '#cb8753', 0, s * 0.046, k * (d - 0.06), width - 0.23, 0.012, 0.014)
    }
  }
  box(book, color, -w + 0.053, 0, 0, 0.19, height + 0.07, depth)
  for (const z of [-0.72, -0.53, 0.53, 0.72])
    box(book, gold, -w + 0.035, 0, z, 0.21, height + 0.08, 0.057)
  const ribbon = group(book, 0.69, 0, d + 0.065)
  box(ribbon, '#a52559', 0, -0.116, 0, 0.25, 0.385, 0.041)
  jewel(ribbon, gold, 0, -0.225, 0.025, 0.201, 0.188, 0.035)
  jewel(ribbon, '#df365c', 0, -0.225, 0.04, 0.112, 0.115, 0.036)
  for (const s of [-1, 1]) {
    box(book, bronze, 0, 0, s * d, 0.355, height + 0.05, 0.08)
    hoop(book, gold, 0, 0, s * (d + 0.05), 0.33)
    jewel(book, mint, 0, 0, s * (d + 0.064), 0.21, 0.3, 0.124)
  }
}

// Reuse the sculpted surfaces across retries, like the shared shapes in craft.js.
function profile(points) {
  return new LatheGeometry(
    points.map(([r, y]) => new Vector2(r, y)),
    48,
  )
}
const hat = profile([
  [0.415, 0],
  [0.38, 0.13],
  [0.312, 0.22],
  [0.264, 0.34],
  [0.22, 0.48],
  [0.164, 0.57],
  [0.104, 0.62],
  [0.055, 0.63],
  [0, 0.64],
])
const vertices = hat.attributes.position
for (let j = 0; j < vertices.count; j++) {
  const t = vertices.getY(j) / 0.64
  vertices.setX(j, vertices.getX(j) - 0.46 * t ** 3)
  vertices.setY(j, vertices.getY(j) - 0.14 * t ** 6)
}
hat.computeVertexNormals()

function apprentice(parent, pet, play) {
  const cat = kitten(parent, pet ?? 0, -0.105, 0.065, 0)
  cat.g.scale.setScalar(1.51)
  const cap = group(cat.head, -0.16, 0.415, -0.025)
  cap.rotation.z = 0.19
  cap.add(new Mesh(hat, new MeshPhongMaterial({ color: velvet, side: DoubleSide, specular: 0x734b99 })))
  ball(cap, indigo, 0, 0, 0, 1.17, 0.128, 1.02)
  hoop(cap, gold, 0, 0, 0, 1.18, 1.04, 0.57, pi / 2)
  drum(cap, '#a42457', 0, 0.118, 0, 0.78, 0.138, 0.78)
  for (const y of [0.061, 0.18]) hoop(cap, gold, 0, y, 0, 0.81, 0.81, 0.36, pi / 2)
  for (let j = 0; j < 10; j++) {
    const a = (j * pi) / 5
    jewel(cap, gold, 0.395 * Math.sin(a), 0.119, 0.395 * Math.cos(a), 0.09, 0.088, 0.09)
  }
  jewel(cap, gold, 0, 0.122, 0.402, 0.225, 0.235, 0.094)
  jewel(cap, '#64edff', 0, 0.122, 0.43, 0.147, 0.16, 0.08)
  for (const [x, y, z, size] of [
    [-0.11, 0.36, 0.245, 0.12],
    [0.11, 0.274, 0.276, 0.066],
    [-0.26, 0.49, 0.191, 0.058],
  ]) {
    for (const a of [0, pi / 2]) jewel(cap, cream, x, y, z, size * 0.34, size, 0.036, 0, 0, a)
  }
  const tassel = group(cap, -0.43, 0.52, 0)
  drum(tassel, gold, 0, -0.06, 0, 0.019, 0.12, 0.019)
  ball(tassel, gold, 0, -0.15, 0, 0.128)
  glow(tassel, 0, -0.15, 0.069, 0.29, cream, 0.5)
  let touched = -2
  return {
    tap(t, still) {
      if (t - touched < 0.71 && !still) return
      touched = t
      if (!still) cat.pet(t)
      play('purr')
    },
    update(t, elapsed) {
      cat.update(t, true)
      // Leave room for the hat during a jump.
      const hop = unit((t - touched) / 0.504)
      cat.g.position.y = 0.065 - 0.4 * Math.sin(hop * pi)
      const nod = 1 - unit(elapsed / 0.85)
      cat.head.rotation.x = 0.3 * nod + 0.046 * Math.sin(1.9 * t) - 0.095
      cat.head.rotation.z += 0.13 + 0.12 * nod
      cap.rotation.z = 0.21 + 0.034 * Math.sin(t * 2.4)
      tassel.rotation.z = 0.22 * Math.sin(t * 3.4) + 0.6 * Math.sin(t * 12) * nod
    },
  }
}

const bulb = profile([
  [0.07, 0],
  [0.13, 0.123],
  [0.32, 0.292],
  [0.48, 0.42],
  [0.59, 0.56],
  [0.65, 0.71],
  [0.66, 0.86],
  [0.62, 0.99],
  [0.55, 1.1],
])
const mound = profile([
  [0.51, 0],
  [0.58, 0.06],
  [0.614, 0.22],
  [0.61, 0.31],
  [0.48, 0.415],
  [0.18, 0.649],
  [0.07, 0.716],
  [0, 0.741],
])
const reserve = profile([
  [0, 0],
  [0.057, 0.036],
  [0.164, 0.21],
  [0.465, 0.465],
  [0.536, 0.571],
  [0.56, 0.65],
  [0, 0.65],
])
function hourglass(parent, play) {
  const pivot = group(parent, 0, 1.52, 0)
  const clock = group(pivot)
  shadow(parent, 0, 0.058, 0, 2.27, 1.98, 0.98)
  const glass = new MeshPhongMaterial({
    color: '#5daef5',
    transparent: true,
    opacity: 0.24,
    specular: 0xffffff,
    shininess: 52,
    side: DoubleSide,
    depthWrite: false,
  })
  for (const side of [-1, 1]) {
    const half = group(clock)
    if (side < 0) half.rotation.z = pi
    half.add(new Mesh(bulb, glass))
    drum(half, bronze, 0, 1.105, 0, 1.62, 0.11, 1.62)
    drum(half, indigo, 0, 1.233, 0, 1.84, 0.18, 1.84)
    for (const y of [1.149, 1.325]) drum(half, gold, 0, y, 0, 1.91, 0.056, 1.91)
    hoop(half, gold, 0, 1.37, 0, 1.5, 1.5, 0.75, pi / 2)
    for (let j = 0; j < 24; j++) {
      const a = (j * pi) / 12
      jewel(
        half,
        j % 3 === 0 ? mint : gold,
        0.928 * Math.sin(a),
        1.23,
        0.928 * Math.cos(a),
        0.09,
        j % 3 === 0 ? 0.152 : 0.09,
        0.09,
      )
    }
    for (const dir of [-1, 1]) {
      const post = group(half, dir * 0.81, 0, 0)
      drum(post, gold, 0, 0.56, 0, 0.093, 1.12, 0.093)
      for (const y of [0.15, 0.84, 1.04]) drum(post, bronze, 0, y, 0, 0.164, 0.095, 0.164)
      ball(post, gold, 0, 0.936, 0, 0.208, 0.24, 0.208)
      jewel(post, mint, 0, 0.926, 0.077, 0.127, 0.194, 0.112)
    }
  }
  for (const x of [-0.81, 0.81]) jewel(clock, gold, x, 0, 0, 0.21, 0.34, 0.21)
  hoop(clock, gold, 0, 0, 0, 0.225, 0.225, 0.85, pi / 2)
  // Both bulbs have the same profile. At half a turn the sand starts to pour back.
  const grains = group(pivot)
  const pile = group(grains, 0, -1.09, 0)
  const sand = new MeshPhongMaterial({
    color: '#ffc455',
    emissive: '#b5510c',
    specular: 0xffdf7d,
    shininess: 26,
  })
  pile.add(new Mesh(mound, sand))
  const rng = random(37)
  for (let j = 0; j < 68; j++) {
    const a = rng() * pi * 2,
      r = Math.sqrt(rng()) * 0.58
    light(
      pile,
      j % 3 ? cream : '#ffbe52',
      Math.sin(a) * r,
      0.764 - r * 0.742,
      Math.cos(a) * r,
      0.018 + rng() * 0.033,
    )
  }
  const last = group(grains)
  last.add(new Mesh(reserve, sand))
  for (let i = 0; i < 41; i++) {
    const a = rng() * pi * 2,
      h = 0.18 + 0.45 * rng()
    const r = 0.14 + (0.43 * (h - 0.18)) / 0.45
    light(last, cream, r * Math.sin(a), h, r * Math.cos(a), 0.025)
  }
  const stream = group(grains)
  for (let i = 0; i < 21; i++)
    light(stream, i % 2 ? cream : '#ffba3d', rng() * 0.046 - 0.023, -i * 0.021, 0, 0.021 + rng() * 0.024)
  const shine = glow(grains, 0, -0.48, 0.39, 1.54, '#ffb03e', 0.47)
  let flipped = -10
  return {
    tap(t, still) {
      if (t - flipped < 1 && !still) return
      play('turnGlass')
      if (!still) flipped = t
    },
    update(t, elapsed) {
      const flip = unit((t - flipped) / 0.68)
      const angle = pi * flip * flip * (3 - 2 * flip)
      clock.rotation.z = angle
      grains.rotation.z = angle - (flip < 0.5 ? 0 : pi)
      pivot.rotation.z = -0.24 * (1 - unit(elapsed / 0.79)) ** 2
      pivot.position.y = 1.52 + 0.34 * Math.sin(pi * flip) + 0.045 * Math.sin(2 * t)
      const pouring = flip >= 0.5 && t - flipped < 3
      const fill = pouring ? unit((t - flipped - 0.47) / 1.93) : unit(elapsed / 1.38)
      const amount = pouring ? 0.16 + 0.84 * fill : 0.78 + 0.22 * fill
      pile.scale.y = amount
      last.scale.setScalar(Math.max(0.001, (pouring ? 1 : 0.59) * Math.cbrt(1 - fill)))
      stream.visible = fill < 1
      stream.scale.y = (1.11 - 0.74 * amount) / 0.42
      stream.position.y = -0.021 * ((t * 16) % 1)
      shine.material.opacity = 0.47 + 0.12 * Math.cos(3 * t) + 0.35 * Math.sin(pi * flip)
    },
  }
}

export function lastSpell(scene, home, result, play) {
  const ring = decal(scene, 'moon-dial', nightSky, 0, 0.16, -3, 4.98, 4.98)
  const pivot = group(scene)
  pivot.rotation.x = 0.16
  const turn = group(pivot)
  spellbook(turn, -0.56, -0.21, 2.97, 0.39, indigo)
  shadow(turn, 0, -0.315, 0, 3.6, 2.37, 0.95)
  spellbook(turn, -0.15, 0.14, 2.74, 0.32, '#146078')
  const model = result === 'timeout' ? hourglass(turn, play) : apprentice(turn, home.pet, play)
  const stars = []
  for (let i = 0; i < 16; i++) {
    const star = group(scene)
    const size = i % 3 ? 0.114 : 0.208
    for (const a of [0, pi / 2])
      jewel(star, i % 2 ? mint : cream, 0, 0, 0, size * 0.24, size, 0.053, 0, 0, a)
    stars.push(star)
  }
  return {
    tap: model.tap,
    update(t, elapsed, rotation) {
      const rise = unit(elapsed / 0.64)
      const settle = 1 - (1 - rise) ** 3
      pivot.position.y =
        -1.045 + 0.044 * Math.sin(t * 1.62) + 0.73 * (1 - settle) - 0.081 * Math.sin(pi * rise)
      pivot.scale.setScalar(0.77 + 0.23 * settle)
      turn.rotation.y = rotation - 0.11 + 0.124 * Math.sin(t * 1.1) - 0.67 * (1 - settle)
      ring.rotation.z = -0.07 * t + 0.27 * (1 - settle)
      ring.material.opacity = 0.53 + 0.47 * settle
      model.update(t, elapsed)
      stars.forEach((star, i) => {
        const a = i * 2.4 + 0.13 * t
        const r = 1.53 + (0.56 * (i % 4)) / 3 + 0.12 * Math.sin(i + 1.3 * t)
        star.position.set(Math.cos(a) * r, 0.13 + Math.sin(a) * r, 0.43 + Math.cos(a) * 0.55)
        star.scale.setScalar(0.54 + 0.42 * Math.sin(t * 2 + i))
        star.rotation.z = t * 0.51 + i
      })
    },
  }
}
