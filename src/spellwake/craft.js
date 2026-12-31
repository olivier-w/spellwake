import {
  Group,
  Mesh,
  Float32BufferAttribute,
  BoxGeometry,
  Shape,
  ExtrudeGeometry,
  SphereGeometry,
  CylinderGeometry,
  TorusGeometry,
  OctahedronGeometry,
  PlaneGeometry,
  MeshLambertMaterial,
  MeshBasicMaterial,
  CanvasTexture,
  SRGBColorSpace,
  InstancedMesh,
  Color,
  Object3D,
  Sprite,
  SpriteMaterial,
  AdditiveBlending,
  DoubleSide,
} from 'three'

import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const bevel = new RoundedBoxGeometry(1, 1, 1, 1, 0.095)
const velvet = new RoundedBoxGeometry(1, 1, 1, 3, 0.32)
const block = new BoxGeometry()
const bead = new SphereGeometry(0.5, 14, 10)
const rod = new CylinderGeometry(0.5, 0.5, 1, 28)
const base = new CylinderGeometry(0.5, 0.5, 1, 80)
const tip = new CylinderGeometry(0, 0.5, 1, 10)
const pot = new CylinderGeometry(0.5, 0.33, 1, 14)
const ring = new TorusGeometry(0.46, 0.04, 6, 32)
const gem = new OctahedronGeometry(0.5)
const pennant = new CylinderGeometry(0, 0.5, 1, 4)
function prism(apex) {
  const shape = new Shape()
  shape.moveTo(-0.5, -0.5)
  shape.lineTo(apex, 0.5)
  shape.lineTo(0.5, -0.5)
  shape.closePath()
  const triangle = new ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false })
  return triangle.translate(0, 0, -0.5)
}
const gableShape = prism(0)
const sailShape = prism(0.5)
const plane = new PlaneGeometry()
// Add a soft reflected color to the underside of each carved piece.
for (const shape of [
  bevel,
  velvet,
  block,
  bead,
  rod,
  tip,
  pot,
  gem,
  ring,
  pennant,
  base,
  gableShape,
  sailShape,
]) {
  const pos = shape.attributes.position,
    colors = []
  for (let i = 0; i < pos.count; i++) {
    const f = Math.max(0, 0.5 - pos.getY(i))
    const shade = shape === block || shape === bevel ? 0.14 : 0.24
    colors.push(1 - f * shade, 1 - f * shade * 0.96, 1 - f * shade * 0.72)
  }
  shape.setAttribute('color', new Float32BufferAttribute(colors, 3))
}
const paint = new MeshLambertMaterial({ vertexColors: true })
const luminous = new MeshBasicMaterial()
const textures = new Map()
const pending = new Map()
const stamp = new Object3D()
export const pi = Math.PI,
  gold = '#efb557',
  cream = '#fff0d0',
  oak = '#ac6d50',
  umber = '#304258',
  walnut = '#734940'
export function group(p, x = 0, y = 0, z = 0) {
  const g = new Group()
  g.position.set(x, y, z)
  p.add(g)
  return g
}
// Batch the static pieces of each moving part. Small details share geometry and draw calls.
function put(p, shape, color, x, y, z, w, h = w, d = w, tilt = 0, turn = 0, roll = 0) {
  if (!pending.has(p)) pending.set(p, new Map())
  const set = pending.get(p)
  if (!set.has(shape)) set.set(shape, [])
  stamp.position.set(x, y, z)
  stamp.scale.set(w, h, d)
  stamp.rotation.set(tilt, turn, roll, 'YXZ')
  stamp.updateMatrix()
  set.get(shape).push([stamp.matrix.clone(), color])
}
export function finish() {
  for (const [p, batches] of pending)
    for (const [shape, list] of batches) {
      const node = new InstancedMesh(shape, shape === lit ? luminous : paint, list.length)
      list.forEach(([m, color], i) => {
        node.setMatrixAt(i, m)
        node.setColorAt(i, new Color(color))
      })
      node.castShadow = shape !== lit
      node.receiveShadow = shape !== lit
      p.add(node)
    }
  pending.clear()
}
const lit = new SphereGeometry(0.5, 10, 8)
export const box = (p, color, x, y, z, w, h = w, d = w, ...angles) =>
  put(p, Math.min(w, h, d) > 0.09 ? bevel : block, color, x, y, z, w, h, d, ...angles)
export const cushion = (p, ...args) => put(p, velvet, ...args)
export const ball = (p, ...args) => put(p, bead, ...args)
export const flag = (p, color, x, y, z) =>
  put(p, pennant, color, x, y, z, 0.57, 1.06, 0.12, 0, 0, -pi / 2 - 0.06)
export const cone = (p, ...args) => put(p, tip, ...args)
export const gable = (p, ...args) => put(p, gableShape, ...args)
export const sail = (p, ...args) => put(p, sailShape, ...args)
export const drum = (p, color, x, y, z, w, ...args) =>
  put(p, w >= 3 ? base : rod, color, x, y, z, w, ...args)
export const vase = (p, ...args) => put(p, pot, ...args)
export const hoop = (p, ...args) => put(p, ring, ...args)
export const jewel = (p, ...args) => put(p, gem, ...args)
export const light = (p, ...args) => put(p, lit, ...args)
export function texture(name, source) {
  if (!textures.has(name)) {
    const canvas = source()
    const map = new CanvasTexture(canvas)
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 4
    textures.set(name, map)
  }
  return textures.get(name)
}
export function draw(w, h, fn) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  fn(canvas.getContext('2d'))
  return canvas
}
export function decal(p, name, source, x, y, z, w, h, flat = false) {
  const mesh = new Mesh(
    plane,
    new MeshBasicMaterial({
      map: texture(name, source),
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
    }),
  )
  mesh.position.set(x, y, z)
  mesh.scale.set(w, h, 1)
  if (flat) mesh.rotation.x = -pi / 2
  p.add(mesh)
  return mesh
}
function radial() {
  return draw(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#ffffff')
    g.addColorStop(0.25, '#ffffff99')
    g.addColorStop(0.6, '#ffffff35')
    g.addColorStop(1, '#ffffff00')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
}
export function shadow(p, x, y, z, w, d, alpha = 0.8) {
  const m = decal(p, 'blur', radial, x, y, z, w, d, true)
  m.userData.shadow = true
  m.material.color.set('#2a3a48')
  m.material.opacity = alpha * 0.56
  return m
}
export function glow(p, x, y, z, w, color = '#ff982f', a = 0.46) {
  const sprite = new Sprite(
    new SpriteMaterial({
      map: texture('blur', radial),
      color,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      opacity: a * 0.36,
    }),
  )
  sprite.position.set(x, y, z)
  sprite.scale.setScalar(w)
  p.add(sprite)
  return sprite
}
// Scalloped crowns and pairs of carved leaves share the fruit tree's draw call.
export function canopy(g, x, y, z, r, pink, fruit = '#e35749') {
  const [base, mid, top] = pink
    ? ['#d67b85', '#f1a59f', '#ffc4b7']
    : ['#438474', '#63a37b', '#92bd7c']
  ball(g, base, x, y - r * 0.12, z, r * 1.75, r * 1.33, r * 1.71)
  for (let i = 0; i < 6; i++) {
    const a = (i * pi) / 3
    const u = Math.sin(a),
      v = Math.cos(a)
    const h = y - r * (i % 2 ? 0.06 : 0.19)
    ball(g, i % 2 ? mid : base, x + r * 0.58 * u, h, z + r * 0.58 * v, r * 0.98, r * 0.97, r * 0.94)
    const xx = x + r * 0.99 * u,
      zz = z + r * 0.99 * v
    ball(g, pink ? cream : fruit, xx, h + 0.11 * r, zz, r * 0.25)
    ball(g, pink ? mid : base, xx, h + r * 0.268, zz, r * 0.22, r * 0.092, r * 0.12, 0, a, 0.51)
  }
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * pi) / 3 + 0.65
    ball(
      g,
      i ? mid : top,
      x + Math.sin(a) * r * 0.36,
      y + r * 0.28,
      z + Math.cos(a) * r * 0.36,
      r * 1.08,
      r * 1.02,
      r * 1.05,
    )
    const xx = x + Math.sin(a) * r * 0.68,
      zz = z + Math.cos(a) * r * 0.68
    ball(g, pink ? cream : fruit, xx, y + r * 0.656, zz, r * 0.232)
    ball(g, base, xx, y + r * 0.778, zz, r * 0.245, r * 0.083, r * 0.116, 0, a, 0.45)
  }
}
export function clearModel(g) {
  g.traverse((m) => {
    if (m.isInstancedMesh) m.dispose()
    else if (m.material) m.material.dispose()
  })
  g.removeFromParent()
}
