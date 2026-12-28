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

// Isolate the same miniature that will be placed in the estate.
let renderer
const snapshots = new Map()
export function souvenir(home, { area, id }) {
  const key = [area, id, gardenStyle(home, area)].join('/')
  if (snapshots.has(key)) return snapshots.get(key)
  renderer ??= new WebGLRenderer({ alpha: true, antialias: true })
  renderer.setSize(192, 192, false)
  const scene = new Scene()
  const model = area
    ? district(scene, area, [id], gardenStyle(home, area))
    : grounds(scene, id + 1, gardenStyle(home, area))
  finish()
  const obj = model.latest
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
  model.g.visible = false
  renderer.render(scene, camera)
  const image = renderer.domElement.toDataURL()
  clearModel(obj)
  clearModel(model.g)
  snapshots.set(key, image)
  return image
}
