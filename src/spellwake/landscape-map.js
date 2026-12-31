import { drawPlace, width, height } from './sky.js'
import { animateScene } from './weather.js'
import { circle } from '../landscape.js'

// Routes weave around the buildings and follow each valley uphill.
const routes = [
  [
    [144, 665],
    [291, 558],
    [132, 458],
    [251, 369],
    [180, 283],
  ],
  [
    [281, 654],
    [130, 556],
    [275, 464],
    [139, 352],
    [266, 250],
  ],
  [
    [119, 662],
    [291, 564],
    [166, 463],
    [285, 345],
    [170, 249],
  ],
  [
    [246, 670],
    [112, 575],
    [276, 477],
    [164, 385],
    [273, 307],
  ],
  [
    [286, 659],
    [118, 566],
    [259, 454],
    [126, 363],
    [263, 273],
  ],
  [
    [135, 659],
    [285, 559],
    [153, 461],
    [310, 362],
    [207, 270],
  ],
  [
    [270, 663],
    [135, 545],
    [290, 454],
    [133, 381],
    [242, 302],
  ],
  [
    [134, 670],
    [297, 578],
    [146, 466],
    [277, 386],
    [155, 274],
  ],
  [
    [270, 667],
    [132, 567],
    [252, 449],
    [121, 351],
    [279, 272],
  ],
  [
    [122, 660],
    [291, 568],
    [132, 469],
    [283, 373],
    [168, 305],
  ],
  [
    [260, 658],
    [138, 541],
    [296, 467],
    [155, 363],
    [268, 283],
  ],
  [
    [126, 662],
    [286, 566],
    [152, 468],
    [289, 361],
    [186, 288],
  ],
  [
    [295, 671],
    [143, 573],
    [289, 486],
    [139, 368],
    [225, 272],
  ],
  [
    [255, 672],
    [115, 566],
    [273, 475],
    [156, 386],
    [282, 289],
  ],
  [
    [124, 664],
    [280, 563],
    [130, 472],
    [280, 362],
    [174, 266],
  ],
  [
    [296, 655],
    [155, 557],
    [302, 481],
    [140, 351],
    [234, 259],
  ],
  [
    [141, 667],
    [303, 559],
    [139, 470],
    [286, 363],
    [175, 258],
  ],
  [
    [281, 668],
    [148, 565],
    [285, 486],
    [126, 397],
    [231, 333],
  ],
  [
    [135, 668],
    [285, 555],
    [145, 450],
    [300, 373],
    [218, 289],
  ],
  [
    [311, 652],
    [144, 556],
    [286, 447],
    [142, 352],
    [266, 262],
  ],
]
export function locations(page) {
  return routes[page]
}
export function position([x, y]) {
  return `left:${(100 * x) / width}%;top:${(100 * y) / height}%`
}

function road(points, medals, start) {
  const segments = []
  for (let i = 0; i < points.length; i++) {
    const [x, y] = points[i]
    const [a, b] = i ? points[i - 1] : [x < 222 ? 268 : 165, 835]
    const s = Math.sign(x - a)
    // Bézier endpoints turn up the hill, with the handles extending
    // outside the endpoints to round the bends at each waypoint.
    const p = [a - s * 24, b - (b - y) * 0.59, x + s * 24, y + (b - y) * 0.59]
    const line = new Path2D()
    line.moveTo(a, b)
    line.bezierCurveTo(...p, x, y)
    const lit = !!medals[start + i]
    const at = (f) => {
      const q = 1 - f
      return [
        a * q ** 3 + 3 * p[0] * q * q * f + 3 * p[2] * q * f * f + x * f ** 3,
        b * q ** 3 + 3 * p[1] * q * q * f + 3 * p[3] * q * f * f + y * f ** 3,
      ]
    }
    segments.push({ line, at, lit })
  }
  return segments
}
function drawPath(c, segments) {
  c.lineCap = 'round'
  for (const { line, lit } of segments) {
    const stroke = (width, color) => {
      c.lineWidth = width
      c.strokeStyle = color
      c.stroke(line)
    }
    stroke(14, '#23394a20')
    stroke(11, '#fff9e8')
    c.setLineDash([0.2, 11])
    stroke(4, lit ? '#22816e' : '#7e8c87')
    c.setLineDash([])
  }
}
export function landscape(el, page, medals) {
  const points = locations(page)
  const segments = road(points, medals, page * 5)
  const canvas = el.querySelector('.terrain')
  let paintedWidth
  function paint() {
    // Extend the landscape into the side margins without stretching the route.
    const span = Math.round((width * canvas.clientWidth) / el.clientWidth)
    if (!span || paintedWidth === span) return
    paintedWidth = span
    canvas.width = Math.min(3840, span * 2)
    canvas.height = height * 2
    const c = canvas.getContext('2d')
    const margin = (span - width) / 2
    c.scale(canvas.width / span, 2)
    c.translate(margin, 0)
    drawPlace(c, page, margin)
  }
  paint()
  const path = el.querySelector('.ribbon')
  path.width = width * 2
  path.height = height * 2
  const pen = path.getContext('2d')
  pen.scale(2, 2)
  drawPath(pen, segments)
  const fade = pen.createLinearGradient(0, 680, 0, 825)
  fade.addColorStop(0, '#0000')
  fade.addColorStop(1, '#000')
  pen.globalCompositeOperation = 'destination-out'
  pen.fillStyle = fade
  pen.fillRect(0, 680, width, 160)
  const route = el.querySelector('.route')
  let routeScale = 1
  const observer = new ResizeObserver(() => {
    paint()
    if (el.clientHeight) routeScale = route.clientHeight / el.clientHeight
  })
  observer.observe(canvas)
  observer.observe(route)
  observer.observe(el)
  const stop = animateScene(el.querySelector('.weather'), page, {
    trail(c, t) {
      if (el.classList.contains('scenic')) return
      c.save()
      c.scale(1, routeScale)
      for (const [k, { at, lit }] of segments.entries()) {
        if (!lit) continue
        const f = (t * 0.2 + k * 0.63) % 1
        const [x, y] = at(f)
        c.globalAlpha = Math.sin(f * Math.PI)
        circle(c, x, y, 4, '#22816e')
      }
      c.restore()
    },
  })
  return () => {
    stop()
    observer.disconnect()
  }
}
