import {
  Group,
  Mesh,
  Float32BufferAttribute,
  BoxGeometry,
  SphereGeometry,
  CylinderGeometry,
  TorusGeometry,
  OctahedronGeometry,
  PlaneGeometry,
  MeshPhongMaterial,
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
const tip = new CylinderGeometry(0, 0.5, 1, 10)
const pot = new CylinderGeometry(0.5, 0.33, 1, 14)
const ring = new TorusGeometry(0.46, 0.04, 6, 32)
const gem = new OctahedronGeometry(0.5)
const plane = new PlaneGeometry()
// Add a soft reflected color to the underside of each carved piece.
for (const shape of [bevel, velvet, block, bead, rod, tip, pot, gem, ring]) {
  const pos = shape.attributes.position,
    colors = []
  for (let i = 0; i < pos.count; i++) {
    const f = Math.max(0, 0.5 - pos.getY(i))
    const shade = shape === block || shape === bevel ? 0.29 : 0.5
    colors.push(1 - f * shade, 1 - f * shade * 1.22, 1 - f * shade * 0.8)
  }
  shape.setAttribute('color', new Float32BufferAttribute(colors, 3))
}
const paint = new MeshPhongMaterial({ vertexColors: true, specular: 0x231c26, shininess: 22 })
const brass = new MeshPhongMaterial({ vertexColors: true, specular: 0xffd484, shininess: 28 })
const metals = new Map()
const luminous = new MeshBasicMaterial()
const textures = new Map()
const pending = new Map()
const stamp = new Object3D()
export const pi = Math.PI,
  gold = '#f3ac49',
  cream = '#fff1aa',
  oak = '#7a3945',
  umber = '#391e36',
  walnut = '#522537'
export function group(p, x = 0, y = 0, z = 0) {
  const g = new Group()
  g.position.set(x, y, z)
  p.add(g)
  return g
}
// Batch the static pieces of each moving part. Small details share geometry and draw calls.
function put(p, shape, color, x, y, z, w, h = w, d = w, tilt = 0, turn = 0, roll = 0) {
  let batch = shape
  if (shape !== lit && (color === gold || color === cream || shape === gem || shape === ring)) {
    if (!metals.has(shape)) metals.set(shape, { geometry: shape })
    batch = metals.get(shape)
  }
  if (!pending.has(p)) pending.set(p, new Map())
  const set = pending.get(p)
  if (!set.has(batch)) set.set(batch, [])
  stamp.position.set(x, y, z)
  stamp.scale.set(w, h, d)
  stamp.rotation.set(tilt, turn, roll, 'YXZ')
  stamp.updateMatrix()
  set.get(batch).push([stamp.matrix.clone(), color])
}
export function finish() {
  for (const [p, batches] of pending)
    for (const [batch, list] of batches) {
      const shape = batch.geometry ?? batch
      const node = new InstancedMesh(
        shape,
        shape === lit ? luminous : batch.geometry ? brass : paint,
        list.length,
      )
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
export const cone = (p, ...args) => put(p, tip, ...args)
export const drum = (p, ...args) => put(p, rod, ...args)
export const vase = (p, ...args) => put(p, pot, ...args)
export const hoop = (p, ...args) => put(p, ring, ...args)
export const jewel = (p, ...args) => put(p, gem, ...args)
export const light = (p, ...args) => put(p, lit, ...args)
export function texture(name, source) {
  if (!textures.has(name)) {
    let canvas = source()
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
  m.material.color.set('#190d2b')
  m.material.opacity = alpha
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
      opacity: a,
    }),
  )
  sprite.position.set(x, y, z)
  sprite.scale.setScalar(w)
  p.add(sprite)
  return sprite
}
// Low polygon leaf clusters share a draw call with the other small details.
export function canopy(g, x, y, z, r, pink) {
  const shades = pink
    ? ['#ef6998', '#ff9eaf', '#ffbbce', '#fc85a7']
    : ['#298056', '#6caa3a', '#a4cb45', '#369859']
  for (let i = 0; i < 68; i++) {
    const a = i * 2.4,
      v = i / 68,
      d = Math.sqrt(1 - v * v)
    const sx = Math.sin(a),
      sz = Math.cos(a)
    const u = r * (0.8 + 0.16 * Math.sin(17 * i)) * d
    const h = y + r * (v * 0.83 - 0.16 + 0.06 * Math.sin(i * 7))
    const col = shades[(i + Math.floor(v * 2)) % 4]
    ball(g, col, x + sx * u, h, z + sz * u, r * 0.33, r * 0.45, r * 0.28, 1.06, a, 0.49 * Math.sin(i))
    if (i % 6 === 0)
      ball(g, pink ? cream : '#e7f888', x + sx * u * 1.08, h + 0.15 * r, z + sz * u * 1.08, r * 0.104)
  }
}
export function clearModel(g) {
  g.traverse((m) => {
    if (m.isInstancedMesh) m.dispose()
    else if (m.material) m.material.dispose()
  })
  g.removeFromParent()
}
