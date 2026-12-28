import { Mesh, MeshPhongMaterial, PlaneGeometry, CircleGeometry, MirroredRepeatWrapping } from 'three'
import { texture, pi, drum, box, ball, jewel, glow, light, gold, cream, group } from './craft.js'
import { sample } from './interior.js'

const panel = new PlaneGeometry()
const disk = new CircleGeometry(0.5, 48)

function pattern(cell) {
  const map = texture('finish' + cell, () => sample('materials', cell))
  map.wrapS = map.wrapT = MirroredRepeatWrapping
  const repeats = cell < 8 ? [3, 2] : cell === 10 ? [1, 1] : [3, 3]
  map.repeat.set(...repeats)
  return map
}

export function surface(p, cell, x, y, z, w, h, round = false) {
  const mat = new MeshPhongMaterial({
    map: pattern(cell),
    specular: cell === 10 ? 0x72d7ff : 0x242033,
    shininess: cell === 10 ? 55 : 22,
  })
  const mesh = new Mesh(round ? disk : panel, mat)
  mesh.scale.set(w, h, 1)
  mesh.position.set(x, y, z)
  if (cell >= 4) mesh.rotation.x = -pi / 2
  mesh.receiveShadow = true
  p.add(mesh)
  return mesh
}

export function lining(g, wings, index) {
  const floor = surface(g, 4 + index, 0, 0, 0, 7.86, 5.27)
  const walls = [surface(g, index, 0, 2.97, -2.418, 7.84, 3.86)]
  for (const [i, wing] of wings.entries()) {
    const side = surface(wing, index, i ? -0.102 : 0.102, 2.97, 0, 5.15, 3.85)
    side.rotation.y = i ? -pi / 2 : pi / 2
    walls.push(side)
  }
  return ([paper, wood]) => {
    for (const wall of walls) wall.material.map = pattern(paper)
    floor.material.map = pattern(4 + wood)
  }
}

// The rim sits below all unlockable rewards. Its moving lights stay on the plinth.
export function landscapeBase(g, area, style, dance) {
  const water = area === 4
  const cell = water ? 10 : area === 6 ? 11 : area === 7 ? 9 : 8
  const mat = surface(g, cell, 0, area ? 0.005 : 0.024, 0, 9.38, 9.38, true).material
  const tint = ['#95e496', '#ebb3ff', '#ffd081'][style]
  if (cell === 8) mat.color.set(tint)
  const enamel = ['#11686e', '#612578', '#b04824'][style]
  drum(g, enamel, 0, -0.41, 0, 9.51, 0.235)
  for (const y of [-0.295, -0.53]) drum(g, gold, 0, y, 0, 9.55, 0.045)
  const ripples = water ? group(g) : null
  const bloom = ['#fff4a5', '#efadff', '#ffbb79'][style]
  for (let j = 0; j < 48; j++) {
    const a = (j * pi) / 24,
      x = Math.sin(a),
      z = Math.cos(a)
    if (j % 2 === 0) jewel(g, j % 4 ? gold : cream, x * 4.77, -0.41, z * 4.77, 0.14, 0.18, 0.073, 0, a)
    if (ripples) {
      light(
        ripples,
        '#a4f9ff',
        x * (2 + (j % 5) * 0.48),
        0.018,
        z * (2 + (j % 5) * 0.48),
        0.07 + (j % 4) * 0.06,
        0.012,
        0.037,
      )
      continue
    }
    if (j % 12 === 0 || z > 0.84) continue
    const base = area ? 0.34 : 0.18
    for (let k = -1; k <= 1; k++) {
      const r = 4.1 + 0.21 * k
      ball(
        g,
        k === 1 ? '#328558' : '#699b44',
        r * x,
        base + 0.15,
        z * r,
        0.19,
        0.56,
        0.16,
        0.65 * k,
        a,
        j * 0.9,
      )
    }
    if (j % 3 === 0) ball(g, bloom, x * 4.09, base + 0.4, z * 4.09, 0.144)
  }
  for (const side of [-1, 1]) {
    const x = 3.48 * side,
      z = 2.74
    drum(g, enamel, x, 0.365, z, 0.16, 0.61)
    for (const y of [0.16, 0.63, 1.06]) drum(g, gold, x, y, z, 0.36, 0.083)
    light(g, cream, x, 0.846, z, 0.23, 0.38, 0.23)
    for (const q of [-1, 1]) box(g, gold, x + q * 0.135, 0.84, z, 0.039, 0.4, 0.039)
    jewel(g, gold, x, 1.18, z, 0.195, 0.26, 0.195)
    glow(g, x, 0.85, z, 0.98, '#ffab3a', 0.6)
  }
  if (ripples) dance.push((t) => (ripples.rotation.y = t * 0.067))
}
