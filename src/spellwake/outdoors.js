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
  const model = area ? district(scene, area, [id], style) : grounds(scene, id + 1, style)
  finish()
  // The first garden reward includes the lawn beneath the moon dial.
  const piece = !area && !id ? model.g : model.latest
  piece.removeFromParent()
  if (piece !== model.g) clearModel(model.g)
  piece.userData.tick = (time) => model.update(time, 0, 0)
  return piece
}
const snapshots = new Map()
export function souvenir(home, { area, id }) {
  const key = [area, id, gardenStyle(home, area)].join('/')
  if (snapshots.has(key)) return snapshots.get(key)
  const renderer = miniatureRenderer(192)
  const scene = new Scene()
  const obj = miniature(home, { area, id })
  scene.add(obj)
  const light = new DirectionalLight(0xffefdb, 2.24)
  light.position.set(-5, 9, 5)
  scene.add(light, new HemisphereLight(0xfffaff, 0xffc0bb, 1.74))
  const box = new Box3().setFromObject(obj)
  const center = box.getCenter(new Vector3())
  const size = box.getSize(new Vector3())
  const d = Math.max(size.x + 0.29 * size.z, size.y + 0.52 * size.z, size.z) * 0.54 || 1
  const camera = new OrthographicCamera(-d, d, d, -d, 0.1, 100)
  camera.position.copy(center).add(new Vector3(-6, 12, 21))
  camera.lookAt(center)
  renderer.render(scene, camera)
  const image = renderer.domElement.toDataURL()
  clearModel(obj)
  snapshots.set(key, image)
  return image
}
