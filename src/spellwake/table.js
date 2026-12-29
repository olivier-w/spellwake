import { towers } from './game.js'
import { trialMarkers } from './trials.js'
import { cord, spellColor } from './trail.js'
import { Scene, OrthographicCamera, WebGLRenderer } from 'three'
import { center, keycap } from '../board.js'
import { inlays } from './inlay.js'
import { range } from '../rules.js'
import { treasure, boxes, blasts } from './effects.js'
import { drawWalk } from './walk-board.js'
import { drawMarkers } from './marks.js'

const clamp = (x) => Math.min(1, Math.max(0, x))
const points = range(25).map((i) => center(i, 5).map((v) => v * 1000))
export function table(el, color) {
  const scene = new Scene(),
    camera = new OrthographicCamera(0, 1, 1, 0, 0.01, 10)
  camera.position.z = 4
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  const overlay = document.createElement('canvas')
  overlay.width = overlay.height = 1200
  renderer.domElement.setAttribute('aria-hidden', 'true')
  overlay.setAttribute('aria-hidden', 'true')
  el.append(renderer.domElement, overlay)
  const pen = overlay.getContext('2d')
  pen.scale(1.2, 1.2)
  const tiles = inlays(scene, keycap(false), renderer, camera)
  function size() {
    if (!el.clientWidth) return
    const width = Math.min(1440, Math.round(el.clientWidth * 2.7))
    if (renderer.domElement.width === width && renderer.domElement.height === width) return
    renderer.setSize(width, width, false)
    renderer.render(scene, camera)
  }
  renderer.domElement.addEventListener('webglcontextrestored', () => renderer.render(scene, camera))
  new ResizeObserver(size).observe(el)
  size()
  function draw(
    s,
    {
      path = [],
      hit = null,
      remove = 0,
      drop = 1,
      drops = [],
      spawn = [],
      changed = [],
      intro = 1,
      shake = [],
      recoil = 0,
      previous,
      gust = 1,
    } = {},
  ) {
    const chapter = Math.floor(s.tower / 5)
    const stroke = spellColor(hit, color())
    tiles.prepare(chapter)
    pen.clearRect(0, 0, 1000, 1000)
    const t = towers[s.tower]
    if (t.mode === 'cat') {
      scene.visible = false
      renderer.render(scene, camera)
      drawWalk(pen, t, s, { path, hit, remove, drop, previous, shake, recoil, intro })
      return
    }
    scene.visible = true
    const affected = previous ? [] : hit?.cleared || []
    const strong = hit?.count >= 7 || hit?.shape || hit?.charged
    for (let i = 0; i < 25; i++) {
      const [cx, cy] = points[i]
      const selected = path.includes(i)
      const p = tiles.piece(i, s.board[i], selected)
      const j = affected.indexOf(i)
      const transform = changed.includes(i) ? Math.sin(drop * Math.PI) : 0
      const pop = j < 0 || !remove ? 0 : clamp((remove - (0.32 * j) / affected.length) / 0.68)
      const lift = Math.sin(Math.PI * pop)
      p.material.uniforms.flash.value = lift
      const f = drops[i] ? clamp((drop - (i % 5) * 0.028) / 0.888) : 1
      const descent =
        f < 0.74 ? (f / 0.74) ** 2 : 1 + 0.032 * Math.sin(((f - 0.74) / 0.26) * Math.PI)
      const y = cy - (1 - descent) * (drops[i] || 0) * 200
      let x = cx + (shake.includes(i) ? recoil * 13 : 0)
      const a = clamp(intro * 1.56 - i * 0.022)
      let size = (1 + lift * 0.12 - pop ** 1.87) * (0.79 + 0.21 * (1 - (1 - a) ** 3))
      if (gust < 1 && hit.wind?.[i] !== undefined) {
        const shift = hit.wind[i] - i
        if (Math.abs(shift) > 2) size *= gust
        else x += shift * 200 * (1 - gust)
      }
      if (selected) size *= i === path.at(-1) ? 1.025 : 0.912
      if (transform) size *= 1 - 0.21 * transform
      if (spawn.includes(i)) size *= 1 + 0.048 * Math.sin(f * Math.PI)
      p.visible = size > 0.005 && !s.boxes?.[i]
      p.position.set(
        x / 1000,
        1 - y / 1000 + (selected ? 0.006 : 0) + lift * (strong ? 0.037 : 0.022),
        selected ? 0.09 : lift * 0.15,
      )
      p.scale.setScalar(size / 5)
      p.rotation.set(
        0.205 + (selected ? 0.092 : 0) + (1 - a) * 0.57 + pop * 0.59,
        (i % 2 ? 1 : -1) * (pop * (strong ? 1.47 : 0.89) + transform * 1.24),
        0,
      )
      if (transform) {
        pen.fillStyle = 'rgba(155,255,244,' + transform * 0.4 + ')'
        pen.beginPath()
        pen.roundRect(cx - 87, cy - 87, 174, 174, 26)
        pen.fill()
      }
      if (s.bonuses[i] && size > 0.02)
        treasure(pen, s.bonuses[i] + 7, x + 58 * size, y + 56 * size, 81 * size)
      if ((selected || j >= 0) && !remove) {
        const r = selected ? 86 : 91
        pen.beginPath()
        pen.roundRect(x - r, y - r - (selected ? 7 : 2), 2 * r, 2 * r - 3, 28)
        pen.lineWidth = selected ? 10 : 7
        pen.strokeStyle = j < 0 ? '#9b7dea' : selected ? stroke : s.charged ? '#2ae9f6' : '#fd56b5'
        pen.shadowColor = j < 0 ? '#9177fd' : stroke
        pen.shadowBlur = 14
        pen.stroke()
        pen.shadowBlur = 0
        if (!selected) {
          pen.fillStyle = '#f92b7738'
          pen.fill()
        }
        pen.lineWidth = 4
        pen.strokeStyle = j < 0 ? '#fff' : '#fffbb0'
        pen.stroke()
      }
    }
    boxes(pen, s, hit, remove, previous)
    if (towers[s.tower].plan) trialMarkers(pen, towers[s.tower], s, hit, remove, drop, previous)
    else drawMarkers(pen, s, hit, remove, drop, previous)
    if (path.length && !remove) cord(pen, path, hit, stroke)
    if (remove > 0 && hit) blasts(pen, hit, remove, points)
    renderer.render(scene, camera)
  }
  return draw
}
