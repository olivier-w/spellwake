import { runLength } from '../rules.js'
import { circle } from '../landscape.js'
import { towers } from './game.js'
import { thread } from './weaving.js'
import { itemTexture } from './paint.js'
import { treasure } from './effects.js'
import { cord, ink } from './trail.js'
import { knot } from './nova.js'
import { cursorStep, position } from './controls.js'
import { names, sets } from './relics.js'
import { emblem } from './insignia.js'

// Five columns let this practice board use the game's path and keyboard controls.
const examples = {
  chain: {
    board: [1, 3, 2, 1, 3, 0, 0, 0, 3, 1, 1, 3, 2, 2, 2],
    route: [5, 6, 7, 12, 13, 14],
  },
  tide: {
    board: [3, 2, 1, 3, 2, 1, 0, 0, 2, 1, 2, 3, 0, 1, 3],
    route: [6, 7, 12],
  },
  duet: {
    board: [3, 2, 1, 3, 0, 0, 0, 2, 2, 1, 2, 3, 1, 3, 0],
    route: [5, 6, 7, 8],
  },
}
const unit = (n) => Math.max(0, Math.min(n, 1))

function tiles(canvas, chapter, example, tide) {
  const c = canvas.getContext('2d')
  const items = [0, 1, 2, 3].map((id) => itemTexture(id, chapter))
  const { board } = example
  c.lineCap = c.lineJoin = 'round'

  function tile(i, y, size, selected, focused) {
    if (!size) return
    const [x] = knot(i)
    c.save()
    c.translate(x, y)
    c.scale(size, size)
    c.fillStyle = '#d9ded4'
    c.beginPath()
    c.roundRect(-93, -78, 186, 174, 30)
    c.fill()
    c.fillStyle = '#fffef8'
    c.beginPath()
    c.roundRect(-93, -89, 186, 174, 30)
    c.fill()
    if (selected || focused) {
      c.lineWidth = 11
      c.strokeStyle = focused ? '#23394a' : '#147466'
      c.stroke()
    }
    c.drawImage(items[board[i]], -76, -76, 152, 152)
    if (tide && i === 2) treasure(c, 0, -44, -40, 116)
    c.restore()
  }

  return (path, { cursor, tip, pop = 0, drop = 0 } = {}) => {
    c.clearRect(0, 0, 1000, 600)
    for (const i of board.keys()) {
      const below = drop ? path.filter((j) => j > i && j % 5 === i % 5).length : 0
      const linked = path.includes(i)
      tile(i, knot(i)[1] + 200 * below * drop, linked ? 1 - pop : 1, linked && !pop, i === cursor)
    }
    if (drop > 0.29 && tide) {
      const y = 400 * drop
      c.strokeStyle = '#407ba4'
      c.lineWidth = 11
      c.beginPath()
      c.moveTo(456, 56)
      c.lineTo(456, y - 16)
      c.moveTo(428, y - 42)
      c.lineTo(456, y - 14)
      c.lineTo(484, y - 42)
      c.stroke()
    }
    if (pop || !path.length) return
    if (tip) {
      c.beginPath()
      c.moveTo(...knot(path.at(-1)))
      c.lineTo(...tip)
      c.lineWidth = 22
      c.strokeStyle = '#23394a'
      c.stroke()
      c.lineWidth = 14
      c.strokeStyle = ink()
      c.stroke()
    }
    cord(c, path, null, ink())
    if (tip) {
      circle(c, ...tip, 38, '#23394a80')
      circle(c, ...tip, 28, '#fffef8')
    }
  }
}

export function lesson(container, state, tap) {
  const chapter = Math.floor(state.tower / 5)
  const mode = towers[state.tower].mode
  const tide = mode === 'tide'
  const duet = mode === 'duet'
  const count = duet ? 2 : 3
  const example = tide ? examples.tide : duet ? examples.duet : examples.chain
  const { board, route } = example
  const prompt = tide ? 'Link 3 tiles below the pearl.' : `Drag through ${count} matching tiles.`
  const guide = tide ? prompt : `Link ${count}, then ${count} of a new color.`
  const practice = tide
    ? 'Try it. Link 3 below the pearl.'
    : `Try it. Link ${count}, then switch colors.`
  container.innerHTML = `<div class="lesson">
    <span class="lesson-cue"></span>
    <button type="button" aria-label="Replay example" title="Replay example">
      ${emblem('restart')}${emblem('play')}
    </button>
    <canvas width="1000" height="600" tabindex="0" role="application"
      aria-label="Practice board. ${guide} Use arrows to move, Space to link and Enter to cast."></canvas>
    <span class="spoken" role="status"></span>
  </div>`
  const canvas = container.querySelector('canvas')
  const replay = container.querySelector('button')
  const status = container.querySelector('.spoken')
  const cue = container.querySelector('.lesson-cue')
  const draw = tiles(canvas, chapter, example, tide)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const controls = new AbortController()
  const { signal } = controls
  let path = [],
    cursor = route[0],
    pointer
  let frame,
    previous,
    elapsed,
    visible = false,
    playing = false,
    demo = true,
    result = false
  const message = (text) => {
    if (cue.textContent !== text) cue.textContent = text
  }
  const outcome = () =>
    tide ? 'The pearl drops 2 rows.' : `${path.length} tiles clear in one move.`

  function pause() {
    cancelAnimationFrame(frame)
    previous = undefined
  }
  function ready() {
    pause()
    playing = false
    path = []
    result = false
    replay.classList.toggle('show-result', reduced.matches)
    replay.title = reduced.matches ? 'Show result' : 'Replay example'
    replay.setAttribute('aria-label', replay.title)
    message(practice)
    draw(route, { cursor: canvas.matches(':focus-visible') ? cursor : undefined })
  }
  function showResult() {
    result = true
    replay.classList.remove('show-result')
    replay.title = 'Reset example'
    replay.setAttribute('aria-label', replay.title)
    draw(path, { pop: 1, drop: 1 })
    message(outcome())
    path = []
  }
  function animate(now) {
    elapsed += now - (previous ?? now)
    previous = now
    const cast = demo ? 700 + (path.length - 1) * 420 : 0
    if (elapsed < cast) {
      const progress = Math.max(0, (elapsed - 320) / 420)
      const links = path.slice(0, 1 + Math.floor(progress))
      const [x, y] = knot(links.at(-1))
      const [u, v] = knot(path[links.length] ?? links.at(-1))
      const f = progress % 1
      draw(links, { tip: [x + (u - x) * f, y + (v - y) * f] })
      if (!tide && links.length >= count) message(`Link ${count} more of a new color.`)
    } else if (elapsed < cast + 1660) {
      const t = elapsed - cast
      draw(path, { pop: unit(t / 230), drop: unit((t - 230) / 520) ** 2 })
      message(outcome())
    } else return ready()
    frame = requestAnimationFrame(animate)
  }
  function resume() {
    pause()
    if (visible && !document.hidden && playing) frame = requestAnimationFrame(animate)
  }
  function play(automatic) {
    demo = automatic
    if (demo) {
      path = route
      message(prompt)
      draw([])
    }
    elapsed = 0
    playing = true
    resume()
  }
  function start() {
    ready()
    if (!reduced.matches) play(true)
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    resume()
  })
  observer.observe(canvas)
  document.addEventListener('visibilitychange', resume, { signal })
  reduced.addEventListener('change', start, { signal })
  replay.onclick = () => {
    tap('inspect')
    if (reduced.matches && !result) {
      path = route
      showResult()
    } else start()
  }

  function link(i) {
    if (playing) ready()
    const last = path
    path = path.length ? thread(example, path, i, duet) : [i]
    if (path.length > last.length) tap('link', path.length, board[i])
    if (path.length < last.length) tap('back')
    const length = runLength(board, path)
    if (length < count) message(`${length} of ${count} matching tiles`)
    else if (tide)
      message(pointer ? 'Release to drop the pearl.' : 'Press Enter to drop the pearl.')
    else if (path.length === count) message(`Link ${count} more of a new color.`)
    else message(pointer ? 'Release to clear the tiles.' : 'Press Enter to clear the tiles.')
  }
  function release() {
    const tail = runLength(board, path)
    if (tail < count) path = path.slice(0, -tail)
    if (!path.length) {
      ready()
      status.textContent = prompt
      return
    }
    tap('cast', path.length)
    status.textContent = outcome()
    if (reduced.matches) showResult()
    else play(false)
  }

  function point(e) {
    const box = canvas.getBoundingClientRect()
    return [((e.clientX - box.left) / box.width) * 5, ((e.clientY - box.top) / box.height) * 3]
  }
  function move(e) {
    if (e.pointerId !== pointer?.id) return
    const [x, y] = point(e)
    // Sample long strokes between events so a fast swipe still links every tile.
    const steps = Math.ceil(Math.hypot(x - pointer.x, y - pointer.y) * 5)
    for (let j = 1; j <= steps; j++) {
      const a = pointer.x + ((x - pointer.x) * j) / steps
      const b = pointer.y + ((y - pointer.y) * j) / steps
      if (a < 0 || b < 0 || a >= 5 || b >= 3) continue
      if (Math.hypot((a % 1) - 0.5, (b % 1) - 0.5) < 0.45) link(Math.floor(a) + Math.floor(b) * 5)
    }
    pointer = { id: e.pointerId, x, y }
    draw(path, { tip: [x * 200, y * 200] })
  }
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button || pointer) return
    const [x, y] = point(e)
    if (x < 0 || x >= 5 || y < 0 || y >= 3) return
    ready()
    pointer = { id: e.pointerId, x, y }
    canvas.setPointerCapture(e.pointerId)
    link(Math.floor(x) + Math.floor(y) * 5)
    draw(path)
  }
  canvas.onpointermove = move
  canvas.onpointerup = (e) => {
    if (e.pointerId !== pointer?.id) return
    move(e)
    pointer = null
    release()
  }
  canvas.onlostpointercapture = canvas.onpointercancel = (e) => {
    if (e.pointerId !== pointer?.id) return
    pointer = null
    ready()
  }

  function focus() {
    draw(path, { cursor })
    status.textContent = [
      position(cursor),
      names[sets[chapter][board[cursor]]],
      tide && cursor === 2 && 'Pearl',
      path.includes(cursor) && 'Selected',
    ]
      .filter(Boolean)
      .join(', ')
  }
  canvas.onfocus = () => {
    if (canvas.matches(':focus-visible') && !pointer) {
      ready()
      focus()
    }
  }
  canvas.onblur = () => {
    if (!pointer && !playing && !result) ready()
  }
  canvas.onkeydown = (e) => {
    if (pointer || e.altKey || e.metaKey || e.ctrlKey) return
    const next = cursorStep(cursor, e.key)
    if (next === undefined && ![' ', 'Enter', 'Backspace', 'Escape'].includes(e.key)) return
    if (e.key === 'Escape' && !path.length) return
    e.preventDefault()
    if (playing || result) ready()
    if (next !== undefined) {
      if (next < board.length) cursor = next
    } else if (e.repeat) return
    else if (e.key === 'Enter' && path.length) return release()
    else if (e.key === 'Escape') ready()
    else if (e.key === 'Backspace') {
      if (path.length > 1) {
        cursor = path.at(-2)
        link(cursor)
      } else ready()
    } else link(cursor)
    focus()
  }
  start()
  return () => {
    playing = false
    pause()
    observer.disconnect()
    controls.abort()
    replay.onclick = null
    canvas.onpointerdown = canvas.onpointermove = canvas.onpointerup = null
    canvas.onlostpointercapture = canvas.onpointercancel = null
    canvas.onfocus = canvas.onblur = canvas.onkeydown = null
    if (pointer && canvas.hasPointerCapture(pointer.id)) canvas.releasePointerCapture(pointer.id)
  }
}
