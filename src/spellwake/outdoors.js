import {
  Scene,
  WebGLRenderer,
  OrthographicCamera,
  DirectionalLight,
  HemisphereLight,
  Box3,
  Vector3,
} from 'three'
import { plots, land, gardenStyle } from './manor.js'
import { grounds } from './grounds.js'
import { district } from './district.js'
import { finish, clearModel } from './craft.js'

export function buildPlot(scene, home, area, id, full = false) {
  const items = full ? plots[area].items.map((_, k) => k) : land(home, area).items
  if (id !== undefined && !items.includes(id)) items.push(id)
  const style = gardenStyle(home, area)
  return area ? district(scene, area, items, style) : grounds(scene, items.length, style)
}

// The map and the victory screen never draw at the same time.
let renderer
export function miniatureRenderer(size) {
  renderer ??= new WebGLRenderer({ alpha: true, antialias: true })
  renderer.setSize(size, size, false)
  return renderer
}
export function miniature(home, { area, id }) {
  const scene = new Scene()
  const style = gardenStyle(home, area)
  const model = area
    ? district(scene, area, [id], style, true)
    : grounds(scene, id + 1, style, true)
  finish()
  // The first garden reward includes the lawn beneath the moon dial.
  const piece = !area && !id ? model.g : model.latest
  piece.removeFromParent()
  if (piece !== model.g) clearModel(model.g)
  piece.userData.tick = (time) => model.update(time, 0, 0)
  return piece
}
// Use the same silhouette in the spellbook and on the map. Glow and floor shadows
// can be several times wider than the object.
export function prizeBounds(model) {
  const bounds = new Box3()
  model.updateWorldMatrix(true, true)
  model.traverse((node) => {
    if (node.userData.shadow) node.visible = false
    else if (node.isMesh) bounds.expandByObject(node)
  })
  return bounds
}
const snapshots = new Map()
export function souvenir(home, { area, id }) {
  const key = [area, id, gardenStyle(home, area)].join('/')
  if (snapshots.has(key)) return snapshots.get(key)
  const renderer = miniatureRenderer(192)
  const scene = new Scene()
  const obj = miniature(home, { area, id })
  scene.add(obj)
  const light = new DirectionalLight(0xfff4e0, 2.16)
  light.position.set(-5, 9, 5)
  scene.add(light, new HemisphereLight(0xfff9ef, 0xb7cde4, 1.97))
  const box = prizeBounds(obj)
  const center = box.getCenter(new Vector3())
  const size = box.getSize(new Vector3())
  const flat = size.y < size.z * 0.45
  const d = Math.max(size.x + 0.24 * size.z, size.y + 0.47 * size.z, size.z) * 0.52 || 1
  const camera = new OrthographicCamera(-d, d, d, -d, 0.1, 100)
  camera.position.copy(center).add(new Vector3(-5, flat ? 24 : 9, 21))
  camera.lookAt(center)
  renderer.render(scene, camera)
  const image = renderer.domElement.toDataURL()
  clearModel(obj)
  snapshots.set(key, image)
  return image
}
