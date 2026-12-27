import { trace } from '../rules.js'
import { towers, begin, charms, cast, preview, status, hint } from './game.js'
import { palette, wizard } from './paint.js'
import { sky } from './sky.js'
import { table } from './table.js'
import { soundKit } from './sound.js'

const $ = (q) => document.querySelector(q)
const art = {
  book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/><path d="M6 9h2m-2 4h2m8-4h2m-2 4h2"/>',
  undo: '<path d="M9 4 3 10l6 6M3 10h10c5 0 7.5 3.3 7.5 8.8"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 5.7q6 6.3 0 12.6"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5"/>',
  hint: '<path d="M2 19 14 7l3 3L5 22zM11 10l3 3M6 2v5M3.5 4.5h5M19 14v5m-2.5-2.5h5M19 2v4m-2-2h4"/>',
  star: '<path d="M12 2l3.25 6.5L22 9.5l-5 5 1.3 7L12 18l-6.3 3.5 1.3-7-5-5 6.75-1Z"/>',
  spark: '<path fill="currentColor" d="M12 1Q13 11 21 12Q13 13 12 23Q11 13 3 12Q11 11 12 1Z"/>',
}
const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${art[k]}</svg>`
const button = (id, label) =>
  `<button class="round" id="${id}" title="${label}" aria-label="${label}">${svg(id)}</button>`
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let saved
try {
  saved = JSON.parse(localStorage.getItem('spellwake-1'))
} catch {}
let { state, past, medals, sound, night } = saved ?? {
  state: begin(),
  past: [],
  medals: [],
  sound: true,
  night: 1,
}
const kit = soundKit(sound)
const portrait = wizard()
const excited = wizard(true)
const root = $('#stage')
root.innerHTML = `<section>
<header>${button('book', 'Spellbook and rules')}
<div class="brand"><h1>Spellwake</h1><div id="chapter"></div></div>
${button('sound', 'Sound')}</header>
<button id="mission" aria-label="Tower quest">
<img id="mage" src="${portrait}" alt="" draggable="false">
<div class="stats"><div class="title"><b id="goal"></b><span>${svg('spark')}<span id="score"></span></span></div>
<div id="bar"><i id="forecast"></i><i id="fill"></i></div></div>
</button>
<div id="tray"><div id="board" role="application" aria-label="Drag through three or more matching items. After three you can change items."><svg id="tail" viewBox="0 0 1000 1000" aria-hidden="true"><path stroke="#ffac23" stroke-width="17"/><path stroke="#fffbd5" stroke-width="9"/></svg></div></div>
<footer>${button('undo', 'Undo')}<output aria-live="polite"></output>${button('hint', 'Show a chain')}</footer>
<button id="challenge">${svg('star')}<span></span></button>
</section>
<dialog aria-labelledby="heading"></dialog>`
const board = $('#board'),
  tray = $('#tray'),
  dialog = $('dialog'),
  mage = $('#mage')
const draw = table(board)
let drag,
  locked = false,
  lastSky = -1,
  hintFrame,
  returnToIdle
function paint() {
  lastSky = state.tower + (status(state) === 'win' ? 1 : 0)
  sky($('#world'), lastSky)
}
window.addEventListener('resize', paint)
function save() {
  try {
    localStorage.setItem('spellwake-1', JSON.stringify({ state, past, medals, sound, night }))
  } catch {}
}
function motion(el, keys, ms, delay = 0) {
  if (reduced.matches) return
  return el.animate(keys, { duration: ms, delay, easing: 'cubic-bezier(.2,.7,.25,1)' })
}
function bounce(el, strength = 1.14) {
  motion(
    el,
    [
      { transform: 'scale(1)' },
      { transform: 'scale(' + strength + ')', offset: 0.32 },
      { transform: 'scale(1)' },
    ],
    245,
  )
}
function animate(ms, render, end = () => {}) {
  locked = true
  const start = performance.now()
  function run(now) {
    const t = reduced.matches ? 1 : Math.min(1, Math.max(0, (now - start) / ms))
    render(t)
    if (t < 1) requestAnimationFrame(run)
    else {
      locked = false
      end()
    }
  }
  run(start)
}
function showScore(hit) {
  const tower = towers[state.tower]
  $('#forecast').style.transform =
    'scaleX(' + Math.min(1, (state.energy + (hit?.points || 0)) / tower.target) + ')'
  $('#goal').textContent = hit
    ? hit.count + ' linked  +' + hit.points
    : status(state) === 'win'
      ? tower.name + ' Tower lit'
      : 'Light ' + tower.name + ' Tower'
  $('#mission').classList.toggle('charged', !!hit)
  if (hit?.count >= 6) {
    clearTimeout(returnToIdle)
    if (mage.src !== excited) {
      mage.src = excited
      bounce(mage, 1.2)
    }
  } else if (mage.src === excited) {
    clearTimeout(returnToIdle)
    returnToIdle = setTimeout(() => {
      mage.src = portrait
    }, 380)
  }
}
function render() {
  const tower = towers[state.tower],
    win = status(state) === 'win'
  $('#chapter').textContent = 'TOWER ' + (state.tower + 1) + ' / 5'
  $('#score').textContent = state.energy + ' / ' + tower.target
  $('#fill').style.transform = 'scaleX(' + Math.min(1, state.energy / tower.target) + ')'
  showScore(null)
  $('output').innerHTML =
    '<strong>' + state.moves + '</strong> ' + (state.moves === 1 ? 'MOVE' : 'MOVES') + ' LEFT'
  $('#sound').innerHTML = svg(sound ? 'sound' : 'mute')
  $('#sound').setAttribute('aria-pressed', sound)
  $('#undo').disabled = !past.length || win
  $('#hint').disabled = win
  $('#challenge span').textContent =
    tower.quest + (state.tower === 2 && !state.star ? ' · ' + state.triggered + '/4' : '')
  $('#challenge').classList.toggle('earned', state.star)
  if (lastSky !== state.tower + (win ? 1 : 0)) paint()
  save()
}
function popup(heading, html, actions, canClose = true) {
  dialog.innerHTML = `<h2 id="heading" tabindex="-1" autofocus>${heading}</h2>${html}<div class="actions">${actions.map(([name]) => '<button>' + name + '</button>').join('')}</div>`
  dialog.querySelectorAll('button').forEach(
    (b, i) =>
      (b.onclick = () => {
        dialog.close()
        kit.play('tap')
        actions[i][1]?.()
      }),
  )
  dialog.oncancel = (e) => {
    if (!canClose) e.preventDefault()
  }
  dialog.showModal()
}
function restart(tower) {
  state = begin(tower)
  past = []
  render()
  animate(310, (t) => draw(state, { intro: t }))
}
function journal(index) {
  return `<div class="log">${towers.map((t, i) => `<span class="${medals[i] ? 'lit' : index === i ? 'here' : ''}">${svg(medals[i] === 2 ? 'star' : 'spark')}${t.name}</span>`).join('')}</div><p>${towers[index].story}</p>`
}
function rules() {
  popup(
    'Spellbook',
    `<p>Drag through three or more matching items. Diagonals count. After three, you can switch items and start another group.</p><p>Release to turn complete groups into sparks. Link ${state.tower === 2 ? 'five' : 'six'} for a charm. Clear a marked tile to use its charm.</p><div class="legend"><span>↔</span>Clear a row<span>✷</span>Blast nearby items<span>⌛︎</span>Get two more moves</div>`,
    [
      ['Play'],
      ['Tower quest', quest],
      [
        'Restart tower',
        () =>
          popup('Restart tower?', '<p>You will lose your progress on this tower.</p>', [
            ['Restart', () => restart(state.tower)],
            ['Keep playing'],
          ]),
      ],
    ],
  )
}
function quest() {
  popup(
    'Night ' + night,
    journal(state.tower) +
      `<p class="extra">${svg('star')} ${towers[state.tower].quest}</p><p>Complete the extra challenge to earn a gold star. You can light the tower without it.</p>`,
    [['Play'], ['How to play', rules]],
  )
}
function outcome(celebrate = true) {
  const result = status(state)
  if (!result) return
  if (result === 'loss') {
    kit.play('miss')
    popup(
      'Out of moves',
      '<p>' + (towers[state.tower].target - state.energy) + ' more sparks will light the tower.</p>',
      [
        ['Undo', undo],
        ['Try again', () => restart(state.tower)],
      ],
      false,
    )
    return
  }
  const last = state.tower === 4
  medals[state.tower] = state.star ? 2 : 1
  save()
  if (celebrate) {
    kit.play('win')
    for (let i = 0; i < 18; i++) burst(Math.random(), Math.random(), palette[i % 4])
  }
  const finish = () =>
    popup(
      last ? 'Dawn returns' : towers[state.tower].name + ' Tower lit',
      `<div class="medal">${svg(state.star ? 'star' : 'spark')}</div><p>${towers[state.tower].ending}</p>
 <div class="summary">${state.longest} linked · ${state.triggered} charms · ${state.turn} casts</div>` +
        (last
          ? `<p>${medals.filter((m) => m === 2).length} of 5 gold stars</p>`
          : journal(state.tower + 1)),
      last
        ? [
            [
              'Start another night',
              () => {
                night++
                medals = []
                restart(0)
              },
            ],
          ]
        : [
            ['Light ' + towers[state.tower + 1].name + ' Tower', () => restart(state.tower + 1)],
            ...(state.star
              ? []
              : [
                  [
                    'Try for a star',
                    () => {
                      medals.length = state.tower
                      restart(state.tower)
                    },
                  ],
                ]),
          ],
      false,
    )
  if (celebrate && !reduced.matches) {
    locked = true
    setTimeout(() => {
      locked = false
      finish()
    }, 655)
  } else finish()
}
function undo() {
  if (!past.length || locked || drag) return
  stopHint()
  state = past.pop()
  kit.play('back')
  render()
  animate(160, (t) => draw(state, { intro: 0.78 + 0.22 * t }))
}
function stopHint() {
  if (hintFrame) {
    clearTimeout(hintFrame)
    hintFrame = 0
    draw(state)
  }
}
function suggest() {
  const path = hint(state)
  function run(n) {
    const part = path.slice(0, n)
    draw(state, { path: part, hit: preview(state, part) })
    hintFrame = n === path.length ? setTimeout(stopHint, 1100) : setTimeout(() => run(n + 1), 185)
  }
  run(reduced.matches ? path.length : 1)
}
root.addEventListener('pointerdown', () => kit.unlock(), { capture: true, passive: true })
function control(id, fn) {
  $(id).onclick = () => {
    if (locked || drag) return
    stopHint()
    kit.unlock()
    if (id !== '#sound') kit.play('tap')
    fn()
  }
}
control('#sound', () => {
  sound = kit.toggle()
  render()
})
control('#book', rules)
control('#mission', quest)
control('#challenge', quest)
control('#hint', suggest)
control('#undo', undo)

function particle(x, y, color, size, keys, ms, delay = 0) {
  if (reduced.matches) return
  const p = document.createElement('i')
  p.className = 'particle'
  p.style.cssText = `left:${(x * 0.932 + 0.034) * 100}%;top:${(y * 0.932 + 0.034) * 100}%;background:${color};width:${size}em;height:${size}em`
  tray.append(p)
  const a = motion(p, keys, ms, delay)
  a.onfinish = () => p.remove()
  a.fill = 'backwards'
}
function burst(x, y, color) {
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 + Math.random() * 0.6,
      r = 1.5 + Math.random() * 2
    particle(
      x,
      y,
      i % 2 ? color : '#ffe587',
      0.35 + Math.random() * 0.4,
      [
        { transform: 'scale(1)' },
        {
          transform: `translate(${Math.cos(a) * r}em,${Math.sin(a) * r - 0.4}em) rotate(120deg) scale(.16)`,
          opacity: 0,
        },
      ],
      380,
    )
  }
}
function point(i) {
  return [((i % 5) + 0.5) / 5, (Math.floor(i / 5) + 0.5) / 5]
}
function fly(hit) {
  if (reduced.matches) return
  const bar = $('#bar').getBoundingClientRect()
  const box = board.getBoundingClientRect()
  for (const [k, i] of hit.cleared.entries()) {
    const [x, y] = point(i)
    const dx =
      bar.left +
      bar.width * Math.min(1, state.energy / towers[state.tower].target) -
      box.left -
      x * box.width
    const dy = bar.top - box.top - y * box.height
    burst(x, y, palette[past.at(-1).board[i]])
    particle(
      x,
      y,
      '#ffdc54',
      0.91,
      [
        { transform: 'scale(.9)' },
        { transform: `translate(${dx * 0.4 + 24}px,${dy * 0.66}px) scale(1.15)`, offset: 0.56 },
        { transform: `translate(${dx}px,${dy}px) scale(.4)` },
      ],
      400,
      50 + k * 7,
    )
  }
}
function complete(path) {
  const hit = cast(state, path)
  if (!hit) {
    showScore(null)
    kit.play('miss')
    animate(162, (t) => draw(state, { shake: path, recoil: Math.sin(t * Math.PI * 2) * (1 - t) }))
    return
  }
  const old = state
  past.push(old)
  state = hit.state
  save()
  kit.play('cast', Math.min(12, hit.count))
  hit.magic.forEach(({ type }, j) => kit.play(charms[type].toLowerCase(), 0, 0.062 + 0.075 * j))
  kit.play('land', 0, hit.magic.length ? 0.382 : 0.321)
  fly(hit)
  if (hit.magic.length || hit.count >= 6) {
    const el = document.createElement('div')
    el.className = 'reward'
    el.textContent =
      hit.magic.map(({ type }) => (type === 3 ? '+2 moves' : charms[type])).join(' + ') || 'Charm earned'
    tray.append(el)
    if (!reduced.matches)
      motion(
        el,
        [
          { transform: 'translateY(8px) scale(.9)', opacity: 0 },
          { transform: 'translateY(0)', opacity: 1, offset: 0.2 },
          { opacity: 1, offset: 0.76 },
          { transform: 'translateY(-12px)', opacity: 0 },
        ],
        810,
      )
    setTimeout(() => el.remove(), 810)
  }
  animate(
    hit.magic.length ? 195 : 134,
    (t) => draw(old, { hit, remove: t }),
    () => {
      animate(
        244,
        (t) => draw(state, { drops: hit.drops, drop: t, spawn: hit.spawn }),
        () => {
          render()
          bounce(mage)
          bounce($('#score'), 1.2)
          if (state.star && !old.star) bounce($('#challenge'))
          if (hit.time) bounce($('output'))
          outcome()
        },
      )
    },
  )
}
function coords(e) {
  const r = board.getBoundingClientRect()
  return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]
}
const cell = (x, y) => Math.floor(y * 5) * 5 + Math.floor(x * 5)
const tip = $('#tail')
function follow(i, x, y) {
  if (reduced.matches) return
  const [u, v] = point(i)
  const distance = Math.hypot(x - u, y - v)
  tip.style.visibility = distance > 0.035 ? 'visible' : 'hidden'
  if (distance <= 0.035) return
  const reach = Math.min(0.145, distance) / distance
  const d = `M${1000 * u} ${1000 * v - 6} l${1000 * (x - u) * reach} ${1000 * (y - v) * reach}`
  for (const line of tip.children) line.setAttribute('d', d)
}
board.oncontextmenu = (e) => e.preventDefault()
board.onpointerdown = (e) => {
  if (locked || drag || status(state) || e.button !== 0) return
  stopHint()
  const [x, y] = coords(e)
  if (x < 0 || y < 0 || x >= 1 || y >= 1) return
  drag = { id: e.pointerId, path: [cell(x, y)], x, y }
  board.setPointerCapture(e.pointerId)
  kit.play('link', 1)
  draw(state, drag)
}
function move(e) {
  if (!drag || e.pointerId !== drag.id) return
  const [x, y] = coords(e)
  const d = drag,
    steps = Math.ceil(Math.hypot(d.x - x, d.y - y) * 30)
  const before = d.path
  for (let j = 1; j <= steps; j++) {
    const u = d.x + ((x - d.x) * j) / steps,
      v = d.y + ((y - d.y) * j) / steps
    if (u < 0 || v < 0 || u >= 1 || v >= 1) continue
    const i = cell(u, v)
    const [a, b] = point(i)
    if (Math.hypot(a - u, b - v) > 0.089) continue
    const next = trace(state.board, d.path, i)
    if (next === d.path) continue
    const forward = next.length > d.path.length
    kit.play(forward ? 'link' : 'back', forward ? next.length : 0)
    if (forward && next.length >= 3) burst(a, b, '#ffc454')
    d.path = next
  }
  d.x = x
  d.y = y
  follow(d.path.at(-1), x, y)
  if (d.path === before) return
  const hit = preview(state, d.path)
  showScore(hit)
  if (hit) bounce($('#goal'), 1.055)
  draw(state, { path: d.path, hit })
}
board.onpointermove = move
board.onlostpointercapture = board.onpointercancel = (e) => {
  if (e.pointerId === drag?.id) {
    tip.style.visibility = 'hidden'
    drag = null
    showScore(null)
    draw(state)
  }
}
board.onpointerup = (e) => {
  if (!drag || e.pointerId !== drag.id) return
  move(e)
  tip.style.visibility = 'hidden'
  const path = drag.path
  drag = null
  complete(path)
}
render()
animate(
  330,
  (t) => draw(state, { intro: t }),
  () => outcome(false),
)
