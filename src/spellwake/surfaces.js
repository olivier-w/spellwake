import { Mesh, MeshLambertMaterial, PlaneGeometry, CircleGeometry, RepeatWrapping } from 'three'
import { texture, pi, drum, ball, shadow, group } from './craft.js'
import { finishSample } from './interior.js'

const panel = new PlaneGeometry()
const disk = new CircleGeometry(0.5, 48)

function pattern(cell) {
  const map = texture('finish' + cell, () => finishSample(cell))
  map.wrapS = map.wrapT = RepeatWrapping
  const repeats = cell < 8 ? [3, 2] : cell === 10 ? [1, 1] : [2, 2]
  map.repeat.set(...repeats)
  return map
}

export function surface(p, cell, x, y, z, w, h, round = false) {
  const mat = new MeshLambertMaterial({ map: pattern(cell) })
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

// Each miniature sits on a painted round base with a narrow birch edge.
export function landscapeBase(g, area, style, dance) {
  const water = area === 4
  const cell = water ? 10 : area === 6 ? 11 : area === 7 ? 9 : 8
  const mat = surface(g, cell, 0, area ? 0.005 : 0.024, 0, 9.34, 9.34, true).material
  const grass = ['#a4c585', '#c4b5d7', '#e5bd79'][style]
  const edge = ['#457e72', '#8776a9', '#c97550'][style]
  if (cell === 8) mat.color.set(grass)
  shadow(g, 0, -0.9, 0, 12.5, 12.5, 0.62)
  drum(g, edge, 0, -0.71, 0, 9.21, 0.27)
  drum(g, '#d69e6c', 0, -0.45, 0, 9.46, 0.31)
  drum(g, '#f6d29e', 0, -0.31, 0, 9.49, 0.13)
  drum(g, cell === 8 ? grass : water ? '#63a9bf' : edge, 0, -0.13, 0, 9.45, 0.26)
  if (!water) return
  const ripples = group(g)
  for (let j = 0; j < 24; j++) {
    const a = (j * pi) / 12,
      d = 1.32 + (j % 5) * 0.74
    ball(
      ripples,
      '#c7e8e4',
      d * Math.sin(a),
      0.014,
      d * Math.cos(a),
      0.18 + (j % 4) * 0.17,
      0.016,
      0.046,
    )
  }
  dance.push((t) => (ripples.rotation.y = t * 0.042))
}
