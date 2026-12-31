import { LatheGeometry, Mesh, MeshLambertMaterial, Vector2, DoubleSide } from 'three'
import {
  ball,
  box,
  shadow,
  drum,
  draw,
  decal,
  glow,
  group,
  jewel,
  light,
  pi,
  gold,
  cream,
} from './craft.js'
import { kitten } from './collectibles.js'
import { random } from '../rules.js'

const indigo = '#34527b'
const velvet = '#536db2'
const mint = '#287e76'
const coral = '#e85849'
const unit = (x) => Math.max(0, Math.min(1, x))

function nightSky() {
  return draw(512, 512, (c) => {
    c.translate(256, 256)
    c.fillStyle = '#d6e9df'
    c.beginPath()
    c.arc(0, 0, 192, 0, pi * 2)
    c.fill()
    c.fillStyle = '#fff7db'
    for (let i = 0; i < 10; i++) {
      c.rotate(pi / 5)
      c.beginPath()
      c.arc(0, -163, i % 2 ? 4 : 7, 0, pi * 2)
      c.fill()
    }
  })
}

function spellbook(parent, y, turn, width, height, color) {
  const book = group(parent, 0, y, 0)
  book.rotation.y = turn
  const depth = width * 0.66
  box(book, cream, 0, 0, 0, width - 0.15, height - 0.04, depth - 0.13)
  box(book, '#dfbd8f', 0, -0.053, 0, width - 0.137, 0.016, depth - 0.12)
  for (const side of [-1, 1]) {
    box(book, color, 0, (side * height) / 2, 0, width, 0.105, depth)
  }
  box(book, color, -width / 2 + 0.05, 0, 0, 0.24, height + 0.09, depth)
  if (color === mint) {
    const ribbon = group(book, 0.69, 0, depth / 2 + 0.04)
    box(ribbon, coral, 0, -0.024, 0, 0.28, 0.34, 0.046)
    for (const a of [0, pi / 2]) jewel(ribbon, gold, 0, -0.023, 0.023, 0.064, 0.215, 0.044, 0, 0, a)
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
  cap.add(new Mesh(hat, new MeshLambertMaterial({ color: velvet, side: DoubleSide })))
  ball(cap, indigo, 0, 0, 0, 1.17, 0.128, 1.02)
  drum(cap, coral, 0, 0.118, 0, 0.784, 0.134, 0.784)
  for (const a of [0, pi / 2]) jewel(cap, gold, -0.1, 0.33, 0.253, 0.078, 0.233, 0.07, 0, 0, a)
  const tassel = group(cap, -0.43, 0.52, 0)
  drum(tassel, gold, 0, -0.06, 0, 0.021, 0.12, 0.021)
  ball(tassel, gold, 0, -0.15, 0, 0.152)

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
  const glass = new MeshLambertMaterial({
    color: '#5da3b0',
    transparent: true,
    opacity: 0.21,
    side: DoubleSide,
    depthWrite: false,
  })
  for (const side of [-1, 1]) {
    const half = group(clock)
    if (side < 0) half.rotation.z = pi
    half.add(new Mesh(bulb, glass))
    ball(half, cream, -0.43, 0.81, 0.49, 0.064, 0.295, 0.043)
    ball(half, cream, -0.39, 0.574, 0.46, 0.071)
    drum(half, mint, 0, 1.094, 0, 1.62, 0.11, 1.62)
    drum(half, indigo, 0, 1.236, 0, 1.95, 0.208, 1.95)
    drum(half, velvet, 0, 1.354, 0, 1.83, 0.05, 1.83)
    for (const x of [-0.824, 0.824]) {
      const post = group(half, x, 0, 0)
      drum(post, mint, 0, 0.57, 0, 0.129, 1.14, 0.129)
      drum(post, gold, 0, 1.03, 0, 0.187, 0.164, 0.187)
    }
  }
  for (const side of [-1, 1]) ball(clock, gold, 0.824 * side, 0, 0, 0.225)

  // Both bulbs have the same profile. At half a turn the sand starts to pour back.
  const grains = group(pivot)
  const pile = group(grains, 0, -1.09, 0)
  const sand = new MeshLambertMaterial({ color: '#ffb13f' })
  pile.add(new Mesh(mound, sand))
  const rng = random(37)
  for (let j = 0; j < 25; j++) {
    const a = rng() * pi * 2,
      r = Math.sqrt(rng()) * 0.58
    light(
      pile,
      j % 3 ? gold : cream,
      Math.sin(a) * r,
      0.764 - r * 0.742,
      Math.cos(a) * r,
      0.018 + rng() * 0.033,
    )
  }
  const last = group(grains)
  last.add(new Mesh(reserve, sand))
  for (let i = 0; i < 16; i++) {
    const a = rng() * pi * 2,
      h = 0.18 + 0.45 * rng()
    const r = 0.14 + (0.43 * (h - 0.18)) / 0.45
    light(last, cream, r * Math.sin(a), h, r * Math.cos(a), 0.025)
  }
  const stream = group(grains)
  for (let i = 0; i < 21; i++)
    light(
      stream,
      i % 2 ? gold : '#ffba3d',
      rng() * 0.046 - 0.023,
      -i * 0.021,
      0,
      0.021 + rng() * 0.024,
    )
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
      shine.material.opacity = 0.09 + 0.04 * Math.cos(3 * t) + 0.12 * Math.sin(pi * flip)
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
  spellbook(turn, -0.15, 0.14, 2.74, 0.32, mint)
  const model = result === 'timeout' ? hourglass(turn, play) : apprentice(turn, home.pet, play)
  const stars = []
  for (let i = 0; i < 9; i++) {
    const star = group(scene)
    const size = i % 3 ? 0.19 : 0.31
    for (const a of [0, pi / 2])
      jewel(star, i % 2 ? mint : gold, 0, 0, 0, size * 0.24, size, 0.053, 0, 0, a)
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
