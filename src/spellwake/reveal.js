import {
  Scene,
  OrthographicCamera,
  HemisphereLight,
  DirectionalLight,
  Box3,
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
  hoop,
  glow,
  draw,
  decal,
  finish,
  clearModel,
  pi,
  gold,
  cream,
} from './craft.js'
import { miniature, miniatureRenderer } from './outdoors.js'
import { furniture } from './collectibles.js'
import { lastSpell } from './last-spell.js'
import { random } from '../rules.js'

// Both halves meet at y = 0. The hinge is on the back rim.
function coffer(scene) {
  const base = group(scene, 0, -1.24, 0)
  base.rotation.set(0.24, -0.23, 0, 'XYZ')
  const lid = group(base, 0, 0, -0.64)
  const wood = '#491c54',
    enamel = '#763391',
    bronze = '#a45426'
  cushion(base, wood, 0, -0.39, 0, 2.35, 0.82, 1.32)
  box(base, gold, 0, -0.71, 0, 2.38, 0.1, 1.36)
  box(base, bronze, 0, -0.61, 0, 2.35, 0.05, 1.34)
  box(base, gold, 0, -0.07, 0, 2.41, 0.14, 1.38)
  box(base, '#ff9b36', 0, 0.002, 0, 2.19, 0.03, 1.14)
  box(lid, gold, 0, 0.06, 0.64, 2.41, 0.12, 1.38)
  box(lid, wood, 0, -0.01, 0.64, 2.21, 0.03, 1.21)
  for (const z of [0.12, 1.16]) box(lid, gold, 0, -0.028, z, 2.02, 0.015, 0.025)
  for (let i = -4; i <= 4; i++)
    jewel(lid, gold, i * 0.225, -0.04, 1.02, 0.067, 0.041, i % 2 ? 0.11 : 0.21)
  cushion(lid, enamel, 0, 0.31, 0.64, 2.36, 0.63, 1.33)
  for (const side of [-1, 1]) {
    const x = side * 0.91
    for (const z of [-0.47, 0.47]) ball(base, gold, x, -0.77, z, 0.29, 0.24, 0.29)
    for (let i = 0; i < 3; i++)
      box(base, enamel, side * 0.45, -0.215 - i * 0.164, 0.657, 0.76, 0.145, 0.035)
    cushion(lid, gold, x, 0.32, 0.64, 0.245, 0.68, 1.38)
    box(base, gold, x, -0.38, 0, 0.24, 0.69, 1.41)
    for (const y of [-0.56, -0.22, 0.24, 0.43])
      ball(y < 0 ? base : lid, cream, x, y, y < 0 ? 0.71 : 1.33, 0.074)
    for (const y of [-0.2, -0.57]) box(base, gold, 1.17 * side, y, 0, 0.046, 0.05, 1.26)
    jewel(base, gold, 1.18 * side, -0.38, 0, 0.12, 0.39, 0.5)
    jewel(base, gold, 0.55 * side, -0.38, 0.69, 0.3, 0.19, 0.08)
  }
  drum(base, bronze, 0, -0.3, 0.735, 0.68, 0.12, 0.68, pi / 2)
  hoop(base, gold, 0, -0.3, 0.815, 0.7)
  drum(base, wood, 0, -0.3, 0.804, 0.59, 0.04, 0.59, pi / 2)
  for (let i = 0; i < 4; i++)
    jewel(
      base,
      i % 2 ? gold : cream,
      0,
      -0.3,
      0.85,
      0.14,
      i % 2 ? 0.43 : 0.69,
      0.14,
      0,
      0,
      (i * pi) / 4,
    )
  ball(base, '#26ddee', 0, -0.3, 0.95, 0.19)
  const coins = group(base)
  const rng = random(76)
  for (let i = 0; i < 48; i++) {
    const x = 2 * rng() - 1
    drum(
      coins,
      i % 3 ? gold : cream,
      x,
      0.04 + 0.13 * rng() - 0.06 * x * x,
      rng() - 0.5,
      0.24,
      0.07,
      0.24,
      rng(),
      0,
      rng(),
    )
  }
  glow(coins, 0, 0.32, 0.45, 3.3, '#ffad33', 0.58)
  glow(coins, 0, 0.21, 0.57, 1.55, '#fff2a1', 0.68)
  return { base, lid, coins }
}

// Engrave a translucent celestial dial once, then turn it behind the prize.
function dial() {
  return draw(768, 768, (c) => {
    c.translate(384, 384)
    const haze = c.createRadialGradient(0, 0, 30, 0, 0, 380)
    for (const [r, tone] of [
      [0, '#fff9d9'],
      [0.34, '#ffd580'],
      [0.59, '#fe9f56a0'],
      [0.8, '#e05aff42'],
      [1, '#be53fb00'],
    ])
      haze.addColorStop(r, tone)
    c.fillStyle = haze
    c.fillRect(-384, -384, 768, 768)
    const rng = random(83)
    c.strokeStyle = '#ffde89bb'
    for (const r of [219, 225, 255]) {
      c.lineWidth = r === 225 ? 3 : 1.5
      c.beginPath()
      c.arc(0, 0, r, 0, 2 * pi)
      c.stroke()
    }
    const ray = c.createLinearGradient(0, -65, 0, -351)
    ray.addColorStop(0, '#fff6bbbf')
    ray.addColorStop(1, '#ffdd7800')
    for (let i = 0; i < 96; i++) {
      c.rotate(pi / 48)
      c.fillStyle = ray
      c.beginPath()
      c.moveTo(0, -45)
      c.lineTo(4 + 12 * rng(), -363)
      c.lineTo(-6 * rng(), -363)
      c.fill()
      c.fillStyle = '#fff4b0'
      c.fillRect(-1, -230, 2, i % 4 ? -6 : -16)
      if (i % 8) continue
      c.beginPath()
      c.moveTo(0, -279)
      c.lineTo(8, -255)
      c.lineTo(0, -234)
      c.lineTo(-8, -255)
      c.closePath()
      c.fill()
      c.stroke()
    }
  })
}

function trophy(parent) {
  const star = group(parent)
  drum(star, '#832e67', 0, 0, 0, 1.42, 0.24, 1.42, pi / 2)
  hoop(star, gold, 0, 0, 0, 1.59)
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * pi) / 5
    jewel(star, gold, 0.47 * Math.sin(a), 0.47 * Math.cos(a), 0.16, 0.69, 1.17, 0.43, 0, 0, -a)
  }
  jewel(star, cream, 0, 0, 0.36, 0.59, 0.77, 0.28)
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
  // Frame the solid parts, excluding floor shadows and oversized glow sprites.
  const bounds = new Box3()
  model.updateWorldMatrix(true, true)
  model.traverse((node) => {
    if (node.userData.shadow) node.visible = false
    else if (node.isMesh) bounds.expandByObject(node)
  })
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
  const dust = Array.from({ length: star ? 64 : 40 }, (_, i) => ({
    angle: rng() * 2 * pi,
    offset: rng(),
    radius: 128 + rng() * 114,
    size: i % 4 ? 1.3 + rng() * 2 : 5 + rng() * 8,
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
      c.fillStyle = size < 5 ? '#ffdd84' : '#fff8d7'
      c.globalAlpha = Math.min(1, 1.5 * Math.sin(pi * f)) * lift
      c.beginPath()
      c.moveTo(x, y - r)
      c.quadraticCurveTo(x, y, x + r * 0.8, y)
      c.quadraticCurveTo(x, y, x, y + r)
      c.quadraticCurveTo(x, y, x - r * 0.8, y)
      c.quadraticCurveTo(x, y, x, y - r)
      c.fill()
    }
    // Sparks follow two corkscrew paths out of the chest.
    for (let i = 0; i < 36; i++) {
      const f = (i / 36 + t * 0.57) % 1
      const angle = f * 5 + i * pi + t * 1.2
      const x = 256 + (26 + 140 * f) * Math.cos(angle)
      const y = 364 - 200 * f + Math.sin(angle) * 12
      c.globalAlpha = lift * Math.sin(pi * f) ** 2
      c.fillStyle = i % 3 ? '#ffd35f' : '#fffce1'
      c.beginPath()
      c.arc(x, y, i % 3 ? 1.4 : 3, 0, 2 * pi)
      c.fill()
    }
    map.needsUpdate = true
  }
}

const clamp = (x) => Math.min(1, Math.max(0, x))
function victory(scene, home, { item, plot, star }) {
  const ring = decal(scene, 'celestial', dial, 0, 0.51, -4, 4.79, 4.79)
  const { pivot, turn, scale, tick } = prizeModel(scene, home, item, plot)
  const { base, lid, coins } = coffer(scene)
  const flash = glow(scene, 0, 0, 2.4, 4.1, '#fff5b8')
  const shine = sparkles(scene, star)

  return {
    update(t, elapsed, turnBy) {
      const open = clamp((elapsed - 0.12) / 0.38)
      const rise = clamp((elapsed - 0.24) / 0.66)
      const lift = 1 - (1 - rise) ** 3
      const gleam = Math.sin(pi * clamp((elapsed - 0.18) / 0.52))
      base.rotation.y = -0.23 + 0.34 * (1 - lift)
      base.position.y = -1.24 + 0.77 * (1 - lift)
      lid.rotation.x = -2.76 * (1 - (1 - open) ** 3) - 0.19 * Math.sin(pi * open)
      coins.visible = open > 0.1
      pivot.visible = rise > 0
      pivot.position.y = -0.84 + 1.61 * lift + 0.14 * Math.sin(pi * rise) + 0.052 * Math.sin(t * 2)
      pivot.scale.setScalar(scale * lift)
      turn.rotation.y = -0.14 - 2.32 * (1 - lift) + 0.21 * Math.sin(t * 1.15) + turnBy
      tick?.(t, gleam)
      ring.rotation.z = lift * 0.53 + t * 0.073
      ring.material.opacity = 0.2 + lift * 0.8
      flash.position.y = base.position.y + 0.25 + lift
      flash.material.opacity = gleam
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
  const sun = new DirectionalLight(0xffeed1, 2.15)
  sun.position.set(-5, 7, 4)
  const rim = new DirectionalLight(0xffdeab, 3.4)
  rim.position.set(4, 3, -4)
  scene.add(sun, rim, new HemisphereLight(0xfffaff, 0xffc2cb, 1.77))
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
