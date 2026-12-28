// A single overlay keeps the particle count independent of the number of cleared tiles.
export function nova(tray, [x, y], count) {
  const rank = count >= 10 ? 3 : count >= 7 ? 2 : 1
  const layer = document.createElement('canvas')
  layer.width = layer.height = 840
  layer.className = 'nova'
  layer.style.left = x * 93.2 + 3.4 + '%'
  layer.style.top = y * 93.2 + 3.4 + '%'
  tray.append(layer)
  const c = layer.getContext('2d')
  c.translate(420, 420)
  const sparks = Array.from({ length: 14 + rank * 11 }, (_, i) => [
    ((i + Math.random() * 0.6) * Math.PI * 2) / (14 + rank * 11),
    (0.44 + Math.random() * 0.55) * (144 + rank * 86),
    Math.random() * 6 + 4,
  ])
  const start = performance.now()
  const flash = c.createRadialGradient(0, 0, 0, 0, 0, 185)
  flash.addColorStop(0, '#ffffea')
  flash.addColorStop(0.32, '#ffe57abd')
  flash.addColorStop(1, '#ff8c2200')
  function frame(now) {
    const t = Math.max(0, (now - start) / (500 + rank * 70))
    if (t >= 1) {
      layer.remove()
      return
    }
    c.clearRect(-420, -420, 840, 840)
    c.globalAlpha = Math.max(0, 1 - t * 2.4)
    c.fillStyle = flash
    c.fillRect(-190, -190, 380, 380)
    const reach = 1 - (1 - t) ** 3
    for (let i = 0; i < rank; i++) {
      const r = reach * (102 + rank * 67 - i * 33)
      c.globalAlpha = (1 - t) ** 2
      c.lineWidth = (1 - t) * 9
      c.strokeStyle = i === 0 ? '#fffbd3' : i === 1 ? '#78fff9' : '#e6a4ff'
      c.beginPath()
      c.arc(0, 0, r, 0, 2 * Math.PI)
      c.stroke()
    }
    c.globalAlpha = 1 - t * t
    for (const [a, r, size] of sparks) {
      c.save()
      c.translate(0, 44 * t * t)
      c.rotate(a)
      c.translate(r * reach, 0)
      c.fillStyle = size > 8 ? '#ffffe7' : rank > 1 && size < 6 ? '#6bfffa' : '#ffcf4a'
      c.scale(size * (1 - t * t), size * (1 - t * t))
      c.beginPath()
      c.moveTo(-1 - (1 - t) ** 3 * 7, 0)
      c.lineTo(0, -0.5)
      c.lineTo(1.2, 0)
      c.lineTo(0, 0.5)
      c.fill()
      c.restore()
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
