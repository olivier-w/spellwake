import {
  BufferGeometry,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  Scene,
  OrthographicCamera,
  CanvasTexture,
  SRGBColorSpace,
  WebGLRenderer,
  SphereGeometry,
} from 'three'
import { range, mod, aligned } from './rules.js'
import { tileTexture, planet, radii } from './art.js'
import { surface } from './landscape.js'

const step = Math.PI / 3
export const angle = (x, y) => Math.atan2(x - 0.5, 0.5 - y) / step
export const ringOf = (x, y) =>
  Math.max(0, Math.min(2, Math.round((Math.hypot(x - 0.5, y - 0.5) - 0.154) / 0.131)))
export const orbitPoint = (r, k) => [0.5 + r * Math.sin(k * step), 0.5 - r * Math.cos(k * step)]
export const center = (i, n) => [((i % n) + 0.5) / n, (Math.floor(i / n) + 0.5) / n]
const nSides = 36
export function keycap(cove) {
  const geo = new BufferGeometry()
  const pos = [],
    uv = [],
    indices = [],
    colors = []
  const radius = cove ? 0.045 : 0.158
  const layers = cove
    ? [
        [0.493, 0, 0.52],
        [0.493, 0.055, 0.7],
        [0.478, 0.075, 1],
      ]
    : [
        [0.435, 0, 0.57],
        [0.46, 0.016, 0.72],
        [0.472, 0.049, 0.85],
        [0.471, 0.083, 0.95],
        [0.462, 0.11, 1],
        [0.439, 0.13, 1],
        [0.405, 0.137, 1],
      ]
  layers.forEach(([size, z, lum], layer) => {
    for (let i = 0; i < nSides; i++) {
      const sector = Math.floor(i / 9)
      const a = ((sector + (i % 9) / 8) * Math.PI) / 2
      const cx = Math.cos(a),
        cy = Math.sin(a)
      const radiusHere = Math.max(0.01, radius + size - 0.472)
      const x = (sector === 0 || sector === 3 ? 1 : -1) * (size - radiusHere) + cx * radiusHere
      const y = (sector < 2 ? 1 : -1) * (size - radiusHere) + cy * radiusHere
      const light = -cx * 0.44 + cy * 0.82
      const edge = layer === layers.length - 1
      const v = edge ? 1 : lum * (1 + light * (cove ? 0.25 : 0.21))
      colors.push(v, v * (edge ? 1 : 0.91), v * (edge ? 1 : 0.8))
      pos.push(x, y, z + (cove ? 0 : cy * 0.001))
      uv.push(0.5 + x, 0.5 + y)
      if (layer) {
        const j = layer * nSides + i
        const k = layer * nSides + ((i + 1) % nSides)
        indices.push(j - nSides, k - nSides, k, k, j, j - nSides)
        if (edge) indices.push(j, k, layers.length * nSides)
      }
    }
  })
  pos.push(0, 0, layers.at(-1)[1] + 0.004)
  uv.push(0.5, 0.5)
  colors.push(1, 1, 1)
  geo.setIndex(indices)
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
  return geo
}
let renderer
export function boardView(el, state, picture) {
  const { game } = state
  const n = state.n || 5
  const orbit = game === 1,
    cove = game === 2
  const root = new Scene()
  const camera = new OrthographicCamera(0, 1, 1, 0, 0.01, 10)
  camera.position.z = 4
  if (!renderer)
    renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  el.prepend(renderer.domElement)
  const geometry = orbit ? new SphereGeometry(0.053, 40, 24) : keycap(cove)
  if (orbit) {
    const { position, uv } = geometry.attributes
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, 0.5 + position.getX(i) / 0.108, 0.5 + position.getY(i) / 0.108)
  }
  const mats = range(orbit ? 3 : cove ? n * n : 4).map((id) => {
    let art
    if (cove) {
      const c = surface(384)
      c.drawImage(
        picture,
        ((id % n) * 1000) / n,
        (Math.floor(id / n) * 1000) / n,
        1000 / n,
        1000 / n,
        0,
        0,
        384,
        384,
      )
      art = c.canvas
    } else art = orbit ? planet(id) : tileTexture(id)
    const map = new CanvasTexture(art)
    map.colorSpace = SRGBColorSpace
    return new MeshBasicMaterial({ map, vertexColors: !orbit })
  })
  const pieces = range(state.board.length + (cove ? n : 0)).map(() => {
    const piece = new Mesh(geometry, mats[0])
    root.add(piece)
    return piece
  })
  const overlay = document.createElement('canvas')
  overlay.width = overlay.height = 1100
  el.append(overlay)
  const pen = overlay.getContext('2d')
  pen.scale(1100, 1100)
  function resize() {
    const size = Math.max(1, Math.min(1500, Math.ceil(el.clientWidth * Math.max(2, devicePixelRatio))))
    renderer.setSize(size, size, false)
  }
  resize()
  const observer = new ResizeObserver(() => {
    resize()
    renderer.render(root, camera)
  })
  observer.observe(el)
  function draw(
    s,
    {
      path = [],
      offset = 0,
      line,
      kind,
      drops = [],
      fall = 1,
      remove = [],
      shrink = 0,
      enter = 1,
      peek = false,
      wobble = 0,
    } = {},
  ) {
    const board = peek ? range(n * n) : s.board
    pen.clearRect(0, 0, 1, 1)
    for (const mesh of pieces) mesh.visible = false
    for (let i = 0; i < board.length; i++) {
      const p = pieces[i]
      const picked = path.includes(i)
      const moving = line?.includes(i)
      const scale = enter * (remove.includes(i) ? 1 - shrink : picked ? 0.91 : 1)
      p.visible = scale > 0
      p.material = mats[board[i]]
      if (orbit) {
        const r = radii[Math.floor(i / 6)]
        let theta = i % 6,
          radius = r
        if (moving && kind === 'ring') theta += offset
        if (moving && kind === 'spoke') {
          const next = radii[mod(Math.floor(i / 6) + Math.sign(offset), 3)]
          radius += (next - radius) * Math.abs(offset)
          if (Math.abs(next - r) > 0.2) theta += 0.55 * Math.sin(Math.abs(offset) * Math.PI)
        }
        const [x, y] = orbitPoint(radius, theta)
        p.position.set(x, 1 - y, moving ? 0.13 : 0)
        p.scale.setScalar(scale * (picked ? 1.13 : 1))
        const matched = !line && aligned(board, i % 6)
        pen.beginPath()
        pen.arc(x, y, 0.054 * p.scale.x, 0, 2 * Math.PI)
        pen.strokeStyle = matched ? '#fff9b5' : '#fbce8c'
        pen.lineWidth = matched ? 0.007 : 0.003
        pen.shadowColor = matched ? '#ffd65a' : '#050822'
        pen.shadowBlur = matched ? 22 : 9
        pen.stroke()
        pen.shadowBlur = 0
        continue
      }
      let [x, y] = center(i, n)
      if (cove && moving) {
        if (kind === 'row') x = mod(x + offset / n, 1)
        else y = mod(y + offset / n, 1)
      }
      if (drops[i]) y -= ((1 - fall) * drops[i]) / n
      p.scale.setScalar(scale / n)
      p.position.set(x, 1 - y + (picked ? 0.005 : 0), picked ? 0.045 : 0)
      p.rotation.set(0.137 + (picked ? 0.055 : 0), wobble, 0)
      if (cove && moving) {
        const copy = pieces[board.length + line.indexOf(i)]
        copy.visible = true
        copy.material = p.material
        copy.scale.copy(p.scale)
        copy.rotation.copy(p.rotation)
        copy.position.set(
          kind === 'row' ? x + (x < 0.5 ? 1 : -1) : x,
          kind === 'col' ? 1 - y + (y < 0.5 ? -1 : 1) : 1 - y,
          0,
        )
      }
    }
    if (game === 0 && path.length) {
      pen.lineWidth = 0.018
      pen.lineCap = 'round'
      pen.lineJoin = 'round'
      pen.strokeStyle = '#72371f82'
      pen.beginPath()
      for (const i of path) pen.lineTo(...center(i, 5))
      pen.stroke()
      pen.strokeStyle = '#fffcb2'
      pen.lineWidth = 0.01
      pen.stroke()
      for (const i of path) {
        const [x, y] = center(i, 5)
        pen.beginPath()
        pen.roundRect(x - 0.086, y - 0.091, 0.172, 0.172, 0.028)
        pen.strokeStyle = '#ffb72d'
        pen.lineWidth = 0.009
        pen.stroke()
        pen.strokeStyle = '#fffb9a'
        pen.lineWidth = 0.004
        pen.stroke()
      }
    }
    renderer.render(root, camera)
  }
  return {
    draw,
    dispose() {
      observer.disconnect()
      for (const m of mats) {
        m.map.dispose()
        m.dispose()
      }
      geometry.dispose()
      renderer.renderLists.dispose()
    },
  }
}
