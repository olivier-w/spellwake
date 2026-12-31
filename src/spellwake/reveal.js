import {
  Scene,
  Shape,
  ExtrudeGeometry,
  Mesh,
  MeshLambertMaterial,
  OrthographicCamera,
  HemisphereLight,
  DirectionalLight,
  Vector3,
  LinearFilter,
} from 'three'
import {
  group,
  box,
  cushion,
  ball,
  drum,
  jewel,
  glow,
  draw,
  decal,
  finish,
  clearModel,
  pi,
  gold,
  cream,
} from './craft.js'
import { miniature, miniatureRenderer, prizeBounds } from './outdoors.js'
import { furniture } from './collectibles.js'
import { lastSpell } from './last-spell.js'
import { random } from '../rules.js'

// A cloth-bound book opens at its spine. The page block stays on the table.
function spellbook(scene) {
  const base = group(scene, 0, -1.24, 0)
  base.rotation.set(0.24, -0.23, 0, 'XYZ')
  const lid = group(base, 0, 0, -0.64)
  const indigo = '#385581'
  const cloth = '#2b837b'
  box(base, indigo, 0, -0.76, 0, 2.68, 0.17, 1.56)
  box(base, cream, 0, -0.43, 0, 2.51, 0.57, 1.41)
  box(base, '#ddb47e', 0, -0.43, 0, 2.52, 0.026, 1.42)
  box(base, indigo, 0, -0.11, 0, 2.68, 0.16, 1.56)
  cushion(base, indigo, 0, -0.42, -0.67, 2.69, 0.8, 0.38)
  box(base, cloth, 0, -0.01, 0, 2.44, 0.09, 1.32)
  box(lid, indigo, 0, 0.075, 0.64, 2.68, 0.17, 1.56)
  box(lid, cloth, 0, -0.006, 0.64, 2.44, 0.08, 1.32)
  for (const [x, z, size] of [
    [0, 0.67, 0.63],
    [-0.52, 0.49, 0.19],
    [0.52, 0.82, 0.19],
  ]) {
    for (const a of [0, pi / 2]) jewel(lid, cream, x, -0.058, z, size * 0.28, size, 0.05, pi / 2, a)
  }
  // A ribbon and a four-point star repeat the wizard's colors.
  box(base, '#e85849', 0.65, -0.49, 0.734, 0.29, 0.46, 0.04)
  for (const a of [0, pi / 2]) {
    jewel(base, gold, 0.65, -0.48, 0.76, 0.062, 0.236, 0.04, 0, 0, a)
    jewel(lid, gold, 0, 0.164, 0.64, 0.29, 0.97, 0.07, pi / 2, a)
  }
  for (const side of [-1, 1]) {
    drum(base, gold, side * 0.89, 0, -0.65, 0.26, 0.29, 0.26, 0, 0, pi / 2)
  }
  return { base, lid }
}

// A paper sun behind the prize. The cut rays rotate with the reveal.
function dial() {
  return draw(512, 512, (c) => {
    c.translate(256, 256)
    c.fillStyle = '#ffebbb'
    c.beginPath()
    c.arc(0, 0, 177, 0, 2 * pi)
    c.fill()
    c.strokeStyle = '#f4b050'
    c.lineWidth = 9
    c.lineCap = 'round'
    for (let i = 0; i < 16; i++) {
      c.rotate(pi / 8)
      c.beginPath()
      c.moveTo(0, -199)
      c.lineTo(0, i % 2 ? -214 : -231)
      c.stroke()
    }
  })
}

// A wooden version of the smiling star on the board.
const outline = new Shape()
const tips = Array.from({ length: 10 }, (_, i) => {
  const a = (i * pi) / 5
  const r = i % 2 ? 0.6 : 1.13
  return [r * Math.sin(a), r * Math.cos(a)]
})
for (let i = 0; i < 10; i++) {
  const [x, y] = tips[i]
  const [a, b] = tips[(i + 9) % 10]
  const [u, v] = tips[(i + 1) % 10]
  const inset = i % 2 ? 0.12 : 0.22
  const startX = x + (a - x) * inset,
    startY = y + (b - y) * inset
  if (i === 0) outline.moveTo(startX, startY)
  else outline.lineTo(startX, startY)
  outline.quadraticCurveTo(x, y, x + (u - x) * inset, y + (v - y) * inset)
}
outline.closePath()
const cutout = new ExtrudeGeometry(outline, {
  depth: 0.2,
  bevelThickness: 0.09,
  bevelSize: 0.055,
  bevelSegments: 4,
  curveSegments: 4,
})

function trophy(parent) {
  const star = group(parent)
  const model = new Mesh(cutout, new MeshLambertMaterial({ color: '#ffbd36' }))
  model.position.z = -0.1
  star.add(model)
  for (const side of [-1, 1]) {
    const x = side * 0.29
    ball(star, '#23394a', x, -0.01, 0.19, 0.145, 0.23, 0.083)
    ball(star, '#ee7952', side * 0.44, -0.17, 0.19, 0.189, 0.11, 0.07)
  }
  ball(star, '#23394a', 0, -0.151, 0.19, 0.168, 0.147, 0.093)
  return star
}

function prizeModel(scene, home, item, plot) {
  const pivot = group(scene)
  const turn = group(pivot)
  const center = group(turn)
  const model = plot
    ? miniature(home, plot)
    : item !== null
      ? furniture(center, item)
      : trophy(center)
  if (plot) center.add(model)
  finish()
  const bounds = prizeBounds(model)
  const size = bounds.getSize(new Vector3())
  center.position.sub(bounds.getCenter(new Vector3()))
  const flat = size.y < size.z * 0.45
  pivot.rotation.x = flat ? 0.91 : plot ? 0.32 : 0.11
  const h = size.y * Math.cos(pivot.rotation.x) + size.z * Math.sin(pivot.rotation.x)
  const scale = Math.min(2.48 / Math.max(size.x, size.z), 2.14 / h)
  return { pivot, turn, scale, tick: model.userData.tick }
}

// One transparent sheet of sparks in front of the miniature.
function sparkles(scene, star) {
  const rng = random(247)
  const dust = Array.from({ length: star ? 23 : 14 }, (_, i) => ({
    angle: rng() * 2 * pi,
    offset: rng(),
    radius: 155 + rng() * 81,
    size: i % 4 ? 3 + rng() * 2 : 8 + rng() * 9,
  }))
  const sheet = decal(scene, 'stardust', () => draw(512, 512, () => {}), 0, 0, 3, 5, 5)
  const map = sheet.material.map
  map.generateMipmaps = false
  map.minFilter = LinearFilter
  map.anisotropy = 1
  const c = map.image.getContext('2d')
  return (t, lift) => {
    c.clearRect(0, 0, 512, 512)
    for (const { angle, offset, radius, size } of dust) {
      const f = (offset + t * 0.27) % 1
      const a = angle + t * 0.12
      const d = radius * (0.91 + 0.09 * f) * lift
      const x = 256 + Math.cos(a) * d
      const y = 374 + (Math.sin(a) * d * 0.74 - f * 58 - 141) * lift
      const r = size * Math.sin(pi * f)
      c.fillStyle = size < 5 ? '#278c79' : '#ee9950'
      c.globalAlpha = Math.min(1, 1.5 * Math.sin(pi * f)) * lift
      c.beginPath()
      c.moveTo(x, y - r)
      c.quadraticCurveTo(x, y, x + r * 0.8, y)
      c.quadraticCurveTo(x, y, x, y + r)
      c.quadraticCurveTo(x, y, x - r * 0.8, y)
      c.quadraticCurveTo(x, y, x, y - r)
      c.fill()
    }
    // The sparks rise in two spirals from the open book.
    for (let i = 0; i < 12; i++) {
      const f = (i / 12 + t * 0.57) % 1
      const angle = f * 5 + i * pi + t * 1.2
      const x = 256 + (26 + 140 * f) * Math.cos(angle)
      const y = 364 - 200 * f + Math.sin(angle) * 12
      c.globalAlpha = lift * Math.sin(pi * f) ** 2
      c.fillStyle = i % 3 ? '#f5b244' : '#e85849'
      c.beginPath()
      c.arc(x, y, i % 3 ? 2 : 3.5, 0, 2 * pi)
      c.fill()
    }
    map.needsUpdate = true
  }
}

const clamp = (x) => Math.min(1, Math.max(0, x))
function victory(scene, home, { item, plot, star }) {
  const ring = decal(scene, 'celestial', dial, 0, 0.54, -4, 4.07, 4.07)
  const { pivot, turn, scale, tick } = prizeModel(scene, home, item, plot)
  const { base, lid } = spellbook(scene)
  const flash = glow(scene, 0, 0, 2.4, 4.1, '#fff5b8')
  const shine = sparkles(scene, star)

  return {
    update(t, elapsed, turnBy) {
      const open = clamp((elapsed - 0.12) / 0.38)
      const rise = clamp((elapsed - 0.24) / 0.66)
      const lift = 1 - (1 - rise) ** 3
      const gleam = Math.sin(pi * clamp((elapsed - 0.18) / 0.52))
      base.rotation.y = -0.23 + 0.34 * (1 - lift)
      base.position.y = -1.38 + 0.77 * (1 - lift)
      lid.rotation.x = -2.76 * (1 - (1 - open) ** 3) - 0.19 * Math.sin(pi * open)
      pivot.visible = rise > 0
      pivot.position.y = -0.84 + 1.61 * lift + 0.14 * Math.sin(pi * rise) + 0.052 * Math.sin(t * 2)
      pivot.scale.setScalar(scale * lift)
      turn.rotation.y = -0.14 - 2.32 * (1 - lift) + 0.21 * Math.sin(t * 1.15) + turnBy
      tick?.(t, gleam)
      ring.rotation.z = lift * 0.53 + t * 0.073
      ring.material.opacity = 0.2 + lift * 0.8
      flash.position.y = base.position.y + 0.25 + lift
      flash.material.opacity = 0.24 * gleam
      shine(t, lift)
    },
  }
}

// Both results share one WebGL canvas, motion settings and drag controls.
export function reveal(host, home, options) {
  const { celebrate, reduced, play, result } = options
  const renderer = miniatureRenderer(Math.min(896, Math.round(520 * devicePixelRatio)))
  const canvas = renderer.domElement
  host.append(canvas)
  const scene = new Scene()
  const camera = new OrthographicCamera(-2.5, 2.5, 2.5, -2.5, 0.1, 40)
  camera.position.z = 10
  const sun = new DirectionalLight(0xfff4e0, 2.05)
  sun.position.set(-5, 7, 4)
  const rim = new DirectionalLight(0xe7f0fb, 0.54)
  rim.position.set(4, 3, -4)
  scene.add(sun, rim, new HemisphereLight(0xfff9ef, 0xb7cde4, 2.14))
  const model = result ? lastSpell(scene, home, result, play) : victory(scene, home, options)
  finish()
  let distance = 0,
    lastY,
    clock = 0
  let start,
    frame,
    turnBy = 0,
    pointer,
    lastX,
    previous = -Infinity
  const estate = document.querySelector('#estate')
  function render(now) {
    if (estate.open) return
    if (!reduced.matches) frame = requestAnimationFrame(render)
    start ??= now
    const t = reduced.matches ? 0 : (now - start) / 1000
    const elapsed = celebrate && !reduced.matches ? t : 4
    if (!reduced.matches && elapsed > 1 && pointer === undefined && now - previous < 32) return
    if (pointer === undefined && !reduced.matches) turnBy *= Math.exp((previous - now) / 330)
    previous = now
    clock = t
    model.update(t, elapsed, turnBy)
    renderer.render(scene, camera)
  }
  host.onkeydown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'Home') turnBy = 0
    else if (event.key === 'ArrowRight') turnBy += pi / 6
    else if (event.key === 'ArrowLeft') turnBy -= pi / 6
    else return
    event.preventDefault()
    if (reduced.matches) render(performance.now())
  }
  host.onclick = (event) => {
    if (event.detail === 0) model.tap?.(clock, reduced.matches)
  }
  host.onpointerdown = (e) => {
    if (e.button || pointer !== undefined) return
    host.setPointerCapture(e.pointerId)
    pointer = e.pointerId
    lastX = e.clientX
    lastY = e.clientY
    distance = 0
  }
  host.onpointerup = (e) => {
    if (e.pointerId === pointer && distance + Math.hypot(e.clientX - lastX, e.clientY - lastY) < 9)
      model.tap?.(clock, reduced.matches)
  }
  host.onpointercancel = host.onlostpointercapture = (e) => {
    if (e.pointerId !== pointer) return
    pointer = undefined
    turnBy = Math.atan2(Math.sin(turnBy), Math.cos(turnBy))
  }
  host.onpointermove = (e) => {
    if (e.pointerId !== pointer) return
    distance += Math.hypot(e.clientX - lastX, e.clientY - lastY)
    lastY = e.clientY
    turnBy += ((e.clientX - lastX) * 2 * pi) / canvas.clientWidth
    lastX = e.clientX
    if (reduced.matches) render(performance.now())
  }
  const refresh = () => {
    cancelAnimationFrame(frame)
    previous = -Infinity
    render(performance.now())
  }
  estate.addEventListener('close', refresh)
  reduced.addEventListener('change', refresh)
  frame = requestAnimationFrame((now) => {
    if (!result && celebrate && !reduced.matches) play('reveal')
    render(now)
  })
  return () => {
    estate.removeEventListener('close', refresh)
    reduced.removeEventListener('change', refresh)
    cancelAnimationFrame(frame)
    host.onpointercancel = host.onkeydown = host.onclick = null
    host.onpointerdown = host.onpointerup = host.onpointermove = host.onlostpointercapture = null
    canvas.remove()
    clearModel(scene)
  }
}
