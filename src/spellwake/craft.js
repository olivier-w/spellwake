import {
  Group,
  Mesh,
  BoxGeometry,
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

const block = new BoxGeometry()
const bead = new SphereGeometry(0.5, 14, 10)
const rod = new CylinderGeometry(0.5, 0.5, 1, 16)
const tip = new CylinderGeometry(0, 0.5, 1, 10)
const pot = new CylinderGeometry(0.5, 0.33, 1, 14)
const ring = new TorusGeometry(0.46, 0.04, 6, 32)
const gem = new OctahedronGeometry(0.5)
const plane = new PlaneGeometry()
const paint = new MeshLambertMaterial()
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
export const box = (p, ...args) => put(p, block, ...args)
export const ball = (p, ...args) => put(p, bead, ...args)
export const cone = (p, ...args) => put(p, tip, ...args)
export const drum = (p, ...args) => put(p, rod, ...args)
export const vase = (p, ...args) => put(p, pot, ...args)
export const hoop = (p, ...args) => put(p, ring, ...args)
export const jewel = (p, ...args) => put(p, gem, ...args)
export const light = (p, ...args) => put(p, lit, ...args)
function texture(name, source) {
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
export function clearModel(g) {
  g.traverse((m) => {
    if (m.isInstancedMesh) m.dispose()
    else if (m.material) m.material.dispose()
  })
  g.removeFromParent()
}
