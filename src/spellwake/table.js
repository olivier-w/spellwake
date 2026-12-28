import { towers } from './game.js'
import { trialMarkers } from './trials.js'
import { shapes } from './weaving.js'
import { Scene, OrthographicCamera, WebGLRenderer } from 'three'
import { center, keycap } from '../board.js'
import { inlays } from './inlay.js'
import { range } from '../rules.js'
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
  el.append(renderer.domElement, overlay)
  const pen = overlay.getContext('2d')
  pen.scale(1.2, 1.2)
  const tiles = inlays(scene, keycap(false), renderer, camera)
  function size() {
    const width = Math.min(1440, Math.max(1, el.clientWidth * 2.7))
    renderer.setSize(width, width, false)
    renderer.render(scene, camera)
  }
  new ResizeObserver(size).observe(el)
  size()
  function charm(x, y, type, scale) {
    pen.save()
    pen.translate(x + 62 * scale, y + 58 * scale)
    pen.scale(scale, scale)
    pen.beginPath()
    pen.arc(0, 0, 31, 0, 2 * Math.PI)
    const enamel = pen.createRadialGradient(-8, -18, 1, 0, 0, 36)
    enamel.addColorStop(0, ['', '#9cfaff', '#ffb1d5', '#8affdf'][type])
    enamel.addColorStop(0.55, ['', '#1488d9', '#dc2371', '#14826f'][type])
    enamel.addColorStop(1, ['', '#1c246b', '#660749', '#052e39'][type])
    pen.fillStyle = enamel
    const rim = pen.createLinearGradient(-8, -31, 8, 31)
    rim.addColorStop(0, '#ffface')
    rim.addColorStop(0.32, '#f6ad34')
    rim.addColorStop(0.7, '#ffe797')
    rim.addColorStop(1, '#b15e1c')
    pen.strokeStyle = rim
    pen.lineWidth = 5
    pen.shadowColor = '#3a122984'
    pen.shadowBlur = 9
    pen.shadowOffsetY = 5
    pen.fill()
    pen.shadowBlur = 0
    pen.shadowOffsetY = 0
    pen.stroke()
    pen.shadowColor = '#250632cc'
    pen.shadowOffsetY = 2
    pen.shadowBlur = 3
    pen.fillStyle = '#fffadc'
    pen.fill(
      new Path2D(
        [
          '',
          'M-23 0 -9 -14 V-5 H9 V-14 L23 0 9 14 V5 H-9 V14Z',
          'M0 -23 6 -9 19 -16 11 -3 23 3 9 7 14 20 0 11 -14 20 -9 7 -23 3 -11 -3 -19 -16 -6 -9Z',
          'M-12 -19H12V-13H10Q10 -5 4 0Q10 5 10 13H12V19H-12V13H-10Q-10 5 -4 0Q-10 -5 -10 -13H-12Z',
        ][type],
      ),
    )
    pen.restore()
  }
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
    } = {},
  ) {
    const chapter = Math.floor(s.tower / 5)
    const stroke = shapes[hit?.shape]?.color ?? (hit?.count >= 7 ? '#2af5ee' : color())
    tiles.prepare(chapter)
    pen.clearRect(0, 0, 1000, 1000)
    const affected = previous ? [] : hit?.cleared || []
    for (let i = 0; i < 25; i++) {
      const [cx, cy] = points[i]
      const selected = path.includes(i)
      const p = tiles.piece(i, s.board[i], selected)
      const j = affected.indexOf(i)
      const transform = changed.includes(i) ? Math.sin(drop * Math.PI) : 0
      const pop = j < 0 || !remove ? 0 : clamp((remove - (0.32 * j) / affected.length) / 0.68)
      const f = drops[i] ? clamp((drop - (i % 5) * 0.028) / 0.888) : 1
      const descent = f < 0.74 ? (f / 0.74) ** 2 : 1 + 0.032 * Math.sin(((f - 0.74) / 0.26) * Math.PI)
      const y = cy - (1 - descent) * (drops[i] || 0) * 200
      const x = cx + (shake.includes(i) ? recoil * 13 : 0)
      const a = clamp(intro * 1.56 - i * 0.022)
      let size = (1 - pop ** 1.75) * (0.79 + 0.21 * (1 - (1 - a) ** 3))
      if (selected) size *= i === path.at(-1) ? 1.025 : 0.912
      if (transform) size *= 1 - 0.21 * transform
      if (spawn.includes(i)) size *= 1 + 0.048 * Math.sin(f * Math.PI)
      p.visible = size > 0.005
      p.position.set(x / 1000, 1 - y / 1000 + (selected ? 0.006 : 0), selected ? 0.09 : 0)
      p.scale.setScalar(size / 5)
      p.rotation.set(
        0.205 + (selected ? 0.092 : 0) + (1 - a) * 0.57 + pop * 0.59,
        (i % 2 ? 1 : -1) * (pop * 0.56 + transform * 1.24),
        0,
      )
      if (transform) {
        pen.fillStyle = 'rgba(155,255,244,' + transform * 0.4 + ')'
        pen.beginPath()
        pen.roundRect(cx - 87, cy - 87, 174, 174, 26)
        pen.fill()
      }
      if (s.bonuses[i] && size > 0.02) charm(x, y, s.bonuses[i], size)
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
    if (towers[s.tower].plan) trialMarkers(pen, towers[s.tower], s, hit, remove, drop, previous)
    else drawMarkers(pen, s, hit, remove, drop, previous)
    if (path.length > 1 && !remove) {
      pen.lineJoin = 'round'
      pen.lineCap = 'round'
      pen.beginPath()
      for (const i of path) pen.lineTo(points[i][0], points[i][1] - 6)
      for (const [color, w] of [
        ['#8b401487', 27],
        [stroke, 19],
        ['#ffffd2', 10],
      ]) {
        pen.lineWidth = w
        pen.strokeStyle = color
        pen.stroke()
      }
      for (const i of path) {
        const [x, y] = points[i]
        pen.beginPath()
        pen.arc(x, y - 6, 14, 0, 2 * Math.PI)
        pen.fillStyle = '#fffec1'
        pen.fill()
        pen.lineWidth = 4
        pen.strokeStyle = stroke
        pen.stroke()
      }
    }
    if (remove > 0 && hit) {
      for (const { i, type } of hit.magic) {
        const [x, y] = points[i]
        pen.save()
        pen.globalAlpha = Math.sin(Math.PI * remove)
        pen.strokeStyle = type === 1 ? '#91edff' : type === 2 ? '#ff92da' : '#75ffbd'
        pen.shadowColor = pen.strokeStyle
        pen.shadowBlur = 29
        pen.lineWidth = 29 * (1 - remove) + 10
        pen.beginPath()
        if (type === 1) {
          pen.moveTo(x - remove * 1370, y)
          pen.lineTo(x + remove * 1370, y)
        } else pen.arc(x, y, remove * (type === 2 ? 381 : 117), 0, Math.PI * 2)
        pen.stroke()
        pen.lineWidth = 8
        pen.strokeStyle = 'white'
        pen.stroke()
        pen.restore()
      }
    }
    renderer.render(scene, camera)
  }
  return draw
}
