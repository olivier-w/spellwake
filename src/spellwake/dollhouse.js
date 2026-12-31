import { finishes, gardenStyle } from './manor.js'
import { buildPlot } from './outdoors.js'
import {
  PCFShadowMap,
  WebGLRenderer,
  Scene,
  OrthographicCamera,
  PointLight,
  HemisphereLight,
  DirectionalLight,
  Vector3,
  Vector2,
  Raycaster,
  InstancedMesh,
  MeshBasicMaterial,
  OctahedronGeometry,
  Object3D,
  Color,
} from 'three'
import {
  group,
  box,
  hoop,
  ball,
  glow,
  finish,
  clearModel,
  cream,
  umber,
  gold,
  pi,
} from './craft.js'
import { furniture, kitten, anchors } from './collectibles.js'
import { chamber, facade } from './rooms.js'
import { random } from '../rules.js'

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const cap = (n, l = 0, h = 1) => Math.min(h, Math.max(l, n))
const settle = (n) => 1 - (1 - n) ** 3
const zero = () => ({ x: 0, y: 0 })
function lockModel(g) {
  const lock = group(g, 0, 1.39, 2.34)
  const bow = group(lock, 0, 0.25, 0)
  hoop(bow, gold, 0, 0.06, 0, 0.946, 1.151, 0.932)
  box(lock, umber, 0, -0.163, 0, 1.31, 0.95, 0.35)
  box(lock, gold, 0, -0.149, 0.045, 1.275, 0.916, 0.362)
  box(lock, '#d5843c', 0, -0.159, 0.239, 1.094, 0.723, 0.066)
  ball(lock, umber, 0, -0.067, 0.277, 0.28, 0.28, 0.045)
  box(lock, umber, 0, -0.229, 0.28, 0.139, 0.269, 0.046)
  for (const s of [-1, 1]) ball(lock, cream, s * 0.451, -0.132, 0.291, 0.091)
  const spark = glow(lock, 0, 0, 0.36, 1.9, '#ffb531', 0.32)
  const key = group(lock, 0, 0, 0.58)
  hoop(key, cream, 0, 0.727, 0, 0.59)
  box(key, gold, 0, 0.19, 0, 0.127, 0.669, 0.141)
  box(key, cream, 0.119, -0.093, 0, 0.291, 0.119, 0.133)
  box(key, cream, 0.098, 0.086, 0, 0.278, 0.119, 0.133)
  const shine = glow(lock, 0, 0, 0.64, 5.9, '#ffe27c', 0)
  return { lock, bow, spark, key, shine }
}
function sparks(scene) {
  const n = 24
  const star = new InstancedMesh(
    new OctahedronGeometry(0.5),
    new MeshBasicMaterial({ depthTest: false }),
    n * 2,
  )
  star.renderOrder = 9
  star.frustumCulled = false
  scene.add(star)
  const rng = random(819)
  const obj = new Object3D()
  const dots = Array.from({ length: n }, (_, i) => {
    const color = new Color(['#ffdf70', '#fffbd8', '#ffa035', '#ffd6d3'][i % 4])
    star.setColorAt(i * 2, color)
    star.setColorAt(i * 2 + 1, color)
    return [rng() * pi * 2, 0.3 + rng() * 0.82, 0.32 + rng() * 0.68]
  })
  return (time, x, y, z, r) => {
    star.visible = time < 1
    if (!star.visible) return
    dots.forEach(([a, b, v], i) => {
      const t = cap(time / v)
      const dist = (0.26 + settle(t)) * b * r
      obj.position.set(
        x + Math.sin(a) * dist,
        y + Math.cos(a) * dist * 0.67 + t * (1.4 - t) * r * 0.48,
        z + Math.sin(i) * 0.21,
      )
      const h = (0.031 + 0.274 * b) * Math.sin(pi * t) ** 0.57
      for (let j = 0; j < 2; j++) {
        obj.rotation.z = t * 1.72 + (j * pi) / 2
        obj.scale.set(h * 0.23, h * (1 - 0.31 * j), h * 0.24)
        obj.updateMatrix()
        star.setMatrixAt(i * 2 + j, obj.matrix)
      }
    })
    star.instanceMatrix.needsUpdate = true
  }
}
export function dollhouse(view, home, action) {
  const canvas = view.querySelector('canvas')
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
  })
  const scene = new Scene()
  const camera = new OrthographicCamera(-10, 10, 10, -10, 0.1, 160)
  const sky = new HemisphereLight(0xfff9ef, 0xb7cde4, 2.03)
  const sun = new DirectionalLight(0xfff4e0, 2.05)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.normalBias = 0.024
  sun.shadow.bias = -0.00014
  sun.shadow.radius = 2.15
  sun.shadow.intensity = 0.88
  scene.add(sun.target)
  let shadows = ''
  const fill = new DirectionalLight(0xd2e5f7, 0.76)
  fill.position.set(4, 3, 2)
  const lamp = new PointLight(0xffdfa4, 0, 7, 1.65)
  const rim = new DirectionalLight(0xe7f0fb, 0.49)
  rim.position.set(4, 7, -6)
  scene.add(sky, sun, fill, lamp, rim)
  const rooms = home.rooms.map((_, i) => {
    const room = chamber(scene, i)
    room.g.userData.room = i
    return Object.assign(room, lockModel(room.g))
  })
  const outside = facade(scene)
  const stray = kitten(outside.g, 0, 0, -0.937, 3.525)
  stray.g.scale.setScalar(1.31)
  const spray = sparks(scene)
  const dust = new InstancedMesh(
    new OctahedronGeometry(1),
    new MeshBasicMaterial({ color: 0xffefa2 }),
    15,
  )
  dust.frustumCulled = false
  scene.add(dust)
  const seed = random(52)
  const lights = Array.from({ length: 15 }, () => [seed(), seed(), seed(), seed()])
  const mote = new Object3D()
  const arrival = glow(scene, 0, 0, 0, 2.55, '#ffdd5b', 0)
  const now = () => performance.now() * 0.001
  let width = 1,
    height = 1,
    frame,
    active = false,
    index = null,
    edit = false,
    unlock,
    drop,
    reaction
  let magic = -20
  let zoom = 1,
    yaw = 0,
    pitch = 0,
    pan = zero(),
    velocity = zero(),
    previous = 0
  let pose,
    travel,
    dirty = true
  const hands = new Map()
  let garden,
    planted = -10
  function sync(preview) {
    if (index === 4) {
      const key = [
        preview.area,
        preview.id,
        preview.full,
        home.grounds.length,
        gardenStyle(home, preview.area),
      ].join('/')
      if (garden?.key !== key) {
        if (garden?.area !== preview.area) rest()
        if (garden) clearModel(garden.g)
        garden = buildPlot(scene, home, preview.area, preview.id, preview.full)
        garden.key = key
        garden.area = preview.area
      }
    }
    rooms.forEach((room, i) => {
      room.finish(i === index && preview?.finishes ? preview.finishes : finishes(home, i))
      const ids = i === index && Array.isArray(preview) ? preview : home.rooms[i]
      room.furnished = !!ids
      for (let j = 0; j < 4; j++) {
        const id = ids?.[j]
        const before = room.items[j]
        if (before?.id === id) continue
        if (before) clearModel(before.g)
        room.items[j] = id == null ? null : { id, g: furniture(room.g, id) }
      }
      if (home.cats.includes(i) && !room.cat) {
        room.cat = kitten(room.g, i, 0.37, 0.061, 1.48)
      }
    })
    finish()
    for (const r of rooms) {
      for (const moving of [r.lock, r.cat?.g, r.orbit, ...r.flames])
        moving?.traverse((m) => (m.castShadow = false))
    }
    stray.g.traverse((m) => (m.castShadow = false))
  }
  function dimensions() {
    const w = view.clientWidth,
      h = view.clientHeight
    if (w < 1 || h < 1) return
    // Keep the drawing buffer stable when a room's controls change height.
    // WebKit can drop the canvas after a resize. The camera fits the visible area.
    const surface = view.parentElement.clientHeight
    const ratio = Math.min(devicePixelRatio, 2.4, 1740 / Math.max(w, surface))
    const resize =
      canvas.width !== Math.floor(w * ratio) || canvas.height !== Math.floor(surface * ratio)
    if (w === width && h === height && !resize) return
    width = w
    height = h
    if (resize) renderer.setDrawingBufferSize(w, surface, ratio)
    dirty = true
  }
  new ResizeObserver(dimensions).observe(view)
  reduced.addEventListener('change', () => {
    dirty = true
  })
  function rest() {
    yaw = index === null ? -0.05 : index === 4 ? -0.36 : -0.24
    pitch = index === null ? 0.18 : index === 4 ? 0.6 : 0.34
    zoom = 1
    pan = zero()
    velocity = zero()
  }
  function bounds() {
    const wide = index === null
    const span =
      index === 4
        ? Math.max(10.56, (10.22 * width) / height)
        : wide
          ? Math.max(19.4, (21.7 * width) / height)
          : Math.max(9.65, (7.91 * width) / height)
    return span / zoom
  }
  function target() {
    const center = rooms[index]?.g.position
    return {
      x: center?.x ?? 0,
      y: index === 4 ? 0.89 : center ? center.y + 2.31 : 7.53,
      yaw,
      pitch,
      w: bounds(),
    }
  }
  function change(next, decorating, preview, effect) {
    const moving = next !== index
    if (!active) {
      active = true
      pose = null
      frame = requestAnimationFrame(loop)
    }
    if (moving || !pose) {
      rooms[index]?.cat?.reset()
      magic = -20
      index = next
      hands.clear()
      rest()
      travel = pose && !reduced.matches ? { start: now(), from: pose } : null
      unlock = drop = reaction = null
    }
    if (!moving && edit !== decorating && decorating) {
      rest()
      rooms[next]?.cat?.reset()
    }
    edit = decorating
    sync(preview)
    planted = effect === 'grow' ? now() : -10
    if (index === 4) travel = null
    shadows = ''
    if (effect === 'unlock' && !reduced.matches) {
      rest()
      unlock = now()
    }
    drop = null
    if (effect?.slot >= 0 && !reduced.matches) {
      const slot = effect.slot
      rest()
      drop = { slot, start: now(), cat: effect.cat }
    }
    dimensions()
    paint(now(), 0)
  }
  function stop() {
    active = false
    cancelAnimationFrame(frame)
    hands.clear()
    velocity = zero()
    travel = pose = unlock = drop = reaction = null
  }
  function paint(time, dt) {
    const wide = index === null
    const idle = !reduced.matches
    if (!idle) {
      travel = null
      reaction = null
      velocity = zero()
    }
    if (!hands.size && idle && dt) {
      if (zoom === 1) {
        yaw = cap(yaw + velocity.x * dt, wide ? -0.43 : -1, wide ? 0.43 : 1)
        pitch = cap(pitch + velocity.y * dt, 0.025, wide ? 0.41 : 1.01)
      } else {
        pan.x += velocity.x * dt
        pan.y += velocity.y * dt
      }
      const drag = Math.exp(-11 * dt)
      velocity.x *= drag
      velocity.y *= drag
    }
    const goal = target()
    let opening = 1
    if (travel && idle) {
      const f = cap((time - travel.start) / 0.44)
      opening = f * f * (3 - 2 * f)
      for (const k of Object.keys(goal))
        goal[k] = travel.from[k] + opening * (goal[k] - travel.from[k])
      if (f === 1) travel = null
    }
    pose = goal
    const half = goal.w * 0.5,
      halfHeight = (half * height) / width
    const limit = (zoom - 1) / 2
    pan.x = cap(pan.x, -width * limit, width * limit)
    const vertical = Math.min(
      height * limit,
      Math.max(0, ((wide ? 10.9 : 4.55) * width) / goal.w - height / 2 + 28),
    )
    pan.y = cap(pan.y, -vertical, vertical)
    const dx = (pan.x * goal.w) / width,
      dy = (pan.y * goal.w) / width
    camera.left = -half - dx
    camera.right = half - dx
    camera.top = halfHeight + dy
    camera.bottom = -halfHeight + dy
    camera.updateProjectionMatrix()
    camera.position.setFromSphericalCoords(52, pi / 2 - goal.pitch, goal.yaw)
    camera.position.x += goal.x
    camera.position.y += goal.y
    camera.lookAt(goal.x, goal.y, 0)
    camera.updateMatrixWorld()
    const unlocked = unlock !== null && idle ? cap((time - unlock) / 1.05) : 1
    if (unlocked === 1) unlock = null
    const night =
      !wide && index !== 4 && !rooms[index].furnished ? 0 : settle(cap((unlocked - 0.21) / 0.57))
    sky.intensity = 1.13 + night * 0.51
    sun.intensity = 0.89 + night * 1.25
    fill.intensity = 0.99 - night * 0.23
    lamp.intensity = 0
    if (rooms[index]) {
      lamp.position.copy(rooms[index].g.position)
      lamp.position.y += index === 3 ? 1.05 : 3.35
      lamp.position.z = index === 3 ? -0.62 : 1.23
      lamp.color.set([0xffdeb2, 0xfff1c6, 0xc3e9ff, 0xffae69][index])
      lamp.intensity =
        night * (1.8 + (idle ? 0.18 * Math.sin(time * 4.5) + 0.08 * Math.sin(time * 7) : 0))
    }
    outside.g.visible = wide || (opening < 0.32 && index !== 4)
    const clock = idle ? time : 0
    const spell = idle ? cap((time - magic) / 1.85) : 1
    if (outside.g.visible) {
      outside.tick(clock)
      stray.update(clock, idle)
    }
    dust.visible = idle && !!rooms[index]
    if (dust.visible) {
      const room = rooms[index].g.position
      lights.forEach(([u, v, w, k], i) => {
        const y = (v + clock * 0.039) % 1
        const blink = Math.sin(y * pi) * (0.5 + 0.5 * Math.sin(clock * 2.51 + 47 * k))
        mote.position.set(
          room.x + (u - 0.5) * 7 + 0.245 * Math.cos(k * 37 + clock),
          room.y + y * 5,
          3.18 - w * 4.3,
        )
        mote.scale.setScalar(0.026 * blink)
        mote.updateMatrix()
        dust.setMatrixAt(i, mote.matrix)
      })
      dust.instanceMatrix.needsUpdate = true
    }
    arrival.visible = false
    spray(1)
    if (garden) {
      garden.g.visible = index === 4
      if (index === 4) {
        const f = idle ? cap((time - planted) / 0.82) : 1
        garden.update(clock, Math.sin(pi * spell), (1 - f) ** 3 - 0.062 * Math.sin(f * pi * 2))
        if (f < 1 && f > 0.36) spray((f - 0.36) / 0.64, 0, 1.16, 0, 4.28)
      }
    }
    const fall = drop && idle ? cap((time - drop.start) / 0.725) : 1
    if (fall === 1) drop = null
    for (const [i, r] of rooms.entries()) {
      const here = i === index
      r.g.visible = wide || here || (opening < 0.32 && index !== 4)
      r.lock.visible = here && (!r.furnished || unlock !== null)
      if (!r.g.visible) continue
      if (r.lock.visible) {
        const f = unlock === null ? 0 : unlocked
        r.key.visible = f > 0 && f < 0.44
        const insert = settle(cap(f / 0.232))
        r.key.position.set((1 - insert) * 2.89, (1 - insert) * 3.96, 0.58)
        r.key.rotation.z = (1 - insert) * 1.39 - 0.72
        r.key.rotation.y = settle(cap((f - 0.22) * 5.2)) * pi
        r.key.scale.setScalar(1 - 0.97 * settle(cap((f - 0.34) * 10)))
        const click = settle(cap((f - 0.261) / 0.163))
        r.bow.position.y = 0.25 + 0.297 * click
        r.bow.position.x = 0.16 * click
        r.shine.material.opacity = Math.sin(pi * cap((f - 0.23) / 0.36)) * 0.93
        r.lock.rotation.y = cap((f - 0.39) * 2.77) * pi * 1.92
        r.lock.position.y = 1.29 + 0.07 * Math.sin(clock * 2) + f * 0.92
        r.lock.scale.setScalar(Math.max(0.001, 1 - settle(cap((f - 0.39) * 2.9))))
        r.spark.material.opacity = 0.08 + 0.46 * Math.sin(f * pi)
        if (f > 0.32) spray((f - 0.32) / 0.68, r.g.position.x, r.g.position.y + 1.74, 2.1, 3.75)
      }
      r.wings[0].visible = wide || pose.yaw >= 0
      r.wings[1].visible = wide || pose.yaw < 0
      const energy = r.enchant(here ? spell : 1)
      if (r.orbit) r.orbit.rotation.y = clock * 0.61 + (here ? spell * 2 * pi : 0)
      r.flames.forEach(
        (m, n) =>
          (m.scale.y =
            0.78 +
            energy * 1.05 +
            0.29 * Math.sin(n * 2.69 + clock * 8.3) +
            0.14 * Math.sin(n * 19 + clock * 14)),
      )
      if (r.cat) {
        r.cat.update(clock, idle)
        r.cat.g.scale.setScalar(
          drop?.cat && here ? Math.max(0.001, settle(cap((fall - 0.39) / 0.42))) : 1,
        )
      }
      for (const [k, object] of r.items.entries()) {
        if (!object) continue
        const g = object.g
        g.position.set(...anchors[k])
        g.rotation.set(0, k === 0 ? 0.33 : 0, 0)
        g.scale.setScalar(1)
        g.userData.tick?.(clock, energy)
        if (drop?.slot === k && here) {
          const lift = cap(fall / 0.235),
            land = cap((fall - 0.235) / 0.306),
            bounce = Math.sin(pi * cap((fall - 0.541) / 0.34))
          const up = settle(lift) * (1 - land * land)
          if (k === 3) {
            g.scale.x = 1 - 0.68 * up
            g.position.y = 0.029 + up * 0.264
          } else {
            g.position.y += up * (k === 1 ? 0.5 : 0.89) + bounce * 0.129
            g.rotation.y += up * 0.34
            g.rotation.z = k === 1 ? Math.sin(fall * 13) * (1 - fall) * 0.31 : 0
            g.scale.y = 1 - 0.089 * Math.sin(pi * cap((fall - 0.49) / 0.14))
          }
          arrival.visible = true
          arrival.position.copy(g.position).add(r.g.position)
          arrival.position.y += 0.32
          arrival.position.z += 0.43
          arrival.material.opacity = 0.74 * Math.sin(pi * cap((fall - 0.31) / 0.51))
          if (fall > 0.42)
            spray(
              (fall - 0.42) / 0.58,
              g.position.x + r.g.position.x,
              g.position.y + r.g.position.y + 0.25,
              g.position.z,
              1.58,
            )
        }
      }
    }
    if (reaction && idle) {
      const t = (time - reaction.start) / 0.76
      if (t >= 1) reaction = null
      else spray(t, reaction.x, reaction.y, reaction.z, 0.95)
    }
    if (wide) {
      for (const [i, b] of Array.from(view.querySelectorAll('[data-room]')).entries()) {
        const v = rooms[i].g.position
          .clone()
          .add(new Vector3(0, -0.27, 2.78))
          .project(camera)
        b.style.transform =
          'translate(' +
          Math.round(((1 + v.x) * width) / 2) +
          'px,' +
          Math.round(((1 - v.y) * height) / 2) +
          'px) translate(-50%,-50%)'
      }
    }
    // Refresh the shadow map only when the room or its contents change.
    const shadowKey = [
      index,
      wide,
      opening < 0.32,
      pose.yaw > 0,
      Boolean(drop),
      Boolean(unlock),
    ].join()
    if (shadowKey !== shadows) {
      shadows = shadowKey
      sun.target.position.set(
        rooms[index]?.g.position.x ?? 0,
        wide ? 7.4 : index === 4 ? 1 : rooms[index].g.position.y + 2,
        0,
      )
      sun.position.copy(sun.target.position).add(new Vector3(-8, 16, 12))
      const span = wide ? 14 : 6.59
      Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span })
      sun.shadow.camera.updateProjectionMatrix()
      renderer.shadowMap.needsUpdate = true
    }
    renderer.render(scene, camera)
    dirty = false
  }
  function loop(ms) {
    if (!active) return
    frame = requestAnimationFrame(loop)
    const time = ms / 1000
    if (
      document.hidden ||
      (!dirty && (reduced.matches || (time - previous < 0.03 && !travel && !drop && !unlock)))
    )
      return
    paint(time, Math.min(0.04, time - previous))
    previous = time
  }

  const cast = new Raycaster()
  function tap(x, y) {
    cast.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera)
    const pool =
      index === 4
        ? [garden.g]
        : index === null
          ? [outside.g, ...rooms.map((r) => r.g)]
          : [rooms[index].g]
    const hit = cast.intersectObjects(pool).find((hit) => {
      let node = hit.object
      if (node.isSprite || node.material.transparent) return false
      while (node) {
        if (!node.visible) return false
        node = node.parent
      }
      return true
    })
    if (!hit) return
    if (index === 4) {
      magic = now()
      reaction = { ...hit.point, start: magic }
      action('charm')
      return
    }
    let current = hit.object
    while (current) {
      const { room, cat, slot } = current.userData
      if (cat != null && (index !== null || current === stray.g)) {
        const animal = current === stray.g ? stray : rooms[index].cat
        animal.pet(now())
        reaction = { ...animal.g.getWorldPosition(new Vector3()), start: now() }
        reaction.y += 1.25
        dirty = true
        action('cat', cat)
        return
      }
      if (room != null && index === null) {
        action('room', room)
        return
      }
      if (slot === 3 && !edit && rooms[index]?.cat) break
      if (slot != null && index !== null && home.rooms[index]) {
        action('slot', slot)
        return
      }
      current = current.parent
    }
    if (index !== null) {
      const room = rooms[index]
      const point = hit.point.clone().sub(room.g.position)
      if (room.lock.visible && Math.abs(point.x) < 0.78 && point.y < 2.22 && point.z > 2) {
        action('lock')
        return
      }
      if (room.cat && point.y < 0.16 && !edit) {
        room.cat.walk(now(), {
          x: cap(point.x, -1.03, index === 2 ? 1 : 2.44),
          z: cap(point.z, 0.38, 2.01),
        })
      } else magic = now()
      action('charm')
      reaction = { ...hit.point, start: now() }
      dirty = true
    }
  }
  function magnify(factor, x = width / 2, y = height / 2) {
    const before = zoom
    travel = null
    zoom = cap(zoom * factor, 1, 3)
    pan.x = ((pan.x - x + width / 2) * zoom) / before + x - width / 2
    pan.y = ((pan.y - y + height / 2) * zoom) / before + y - height / 2
    if (zoom === 1) pan = zero()
    velocity = zero()
    dirty = true
  }
  function pinch() {
    const [a, b] = hands.values()
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
    }
  }
  function locate(e) {
    const r = canvas.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || hands.size >= 2) return
    canvas.setPointerCapture(e.pointerId)
    const pt = locate(e)
    hands.set(e.pointerId, { ...pt, origin: pt, time: now(), dragged: false })
    if (hands.size === 2) hands.forEach((v) => (v.dragged = true))
    velocity = zero()
    travel = null
  }
  canvas.onpointermove = (e) => {
    const last = hands.get(e.pointerId)
    if (!last) return
    const value = locate(e)
    const before = hands.size === 2 ? pinch() : null
    const dx = value.x - last.x,
      dy = value.y - last.y
    const t = now(),
      dt = Math.max(1 / 120, t - last.time)
    const distance = Math.hypot(value.x - last.origin.x, value.y - last.origin.y)
    if (!last.dragged && distance < 5) return
    Object.assign(last, value, { time: t, dragged: true })
    if (before) {
      const after = pinch()
      magnify(after.d / before.d, before.x, before.y)
      pan.x += after.x - before.x
      pan.y += after.y - before.y
    } else {
      const angle = 2.21 / width
      const wide = index === null
      const vx = zoom === 1 ? -dx * angle : dx,
        vy = zoom === 1 ? dy * angle : dy
      if (zoom === 1) {
        yaw = cap(yaw + vx, wide ? -0.43 : -1, wide ? 0.43 : 1)
        pitch = cap(pitch + vy, 0.025, wide ? 0.41 : 1.01)
      } else {
        pan.x += dx
        pan.y += dy
      }
      velocity.x = 0.48 * velocity.x + (0.52 * vx) / dt
      velocity.y = 0.48 * velocity.y + (0.52 * vy) / dt
    }
    dirty = true
  }
  canvas.onpointerup =
    canvas.onpointercancel =
    canvas.onlostpointercapture =
      (e) => {
        const last = hands.get(e.pointerId)
        if (!last) return
        hands.delete(e.pointerId)
        if (e.type !== 'pointerup' || now() - last.time > 0.08 || reduced.matches) velocity = zero()
        if (e.type === 'pointerup' && !last.dragged) {
          const point = locate(e)
          if (Math.hypot(point.x - last.origin.x, point.y - last.origin.y) < 5)
            tap(point.x, point.y)
        }
      }
  canvas.onwheel = (e) => {
    if (e.ctrlKey || e.metaKey || !e.deltaY) return
    e.preventDefault()
    const pt = locate(e)
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? height : 1
    magnify(Math.exp(cap(-e.deltaY * unit * 0.002, -1, 1)), pt.x, pt.y)
  }
  return {
    change,
    stop,
    adjust(dx, dy) {
      velocity = zero()
      travel = null
      const wide = index === null
      if (zoom === 1) {
        yaw = cap(yaw - dx * 0.12, wide ? -0.43 : -1, wide ? 0.43 : 1)
        pitch = cap(pitch + dy * 0.08, 0.025, wide ? 0.41 : 1.01)
      } else {
        pan.x += dx * width * 0.08
        pan.y += dy * height * 0.08
      }
      dirty = true
    },
    zoom(factor) {
      travel = null
      if (!factor) rest()
      else magnify(factor)
      dirty = true
    },
    pet() {
      rooms[index]?.cat?.pet(now())
      dirty = true
    },
  }
}
