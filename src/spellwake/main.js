import { chapters, modeOf, vertical, chainTarget } from './campaign.js'
import { nova } from './nova.js'
import { additions, manorFor, collect, treasures, towerOf, rooms } from './manor.js'
import { estate, prize, keyIcon } from './estate.js'
import { icon } from './interior.js'
import { trace } from '../rules.js'
import { towers, begin, charms, cast, preview, status, hint, progress, upgrade } from './game.js'
import { palette, wizard } from './paint.js'
import { sky } from './sky.js'
import { table } from './table.js'
import { soundKit } from './sound.js'
import { marker, objectiveIcons, glyphs } from './marks.js'
import { hapticKit, strengths, preference } from './haptics.js'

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
const slots = saved?.slots ?? {}
state = upgrade(state)
state.started = false
past = past.map(upgrade)
let strength = preference(saved)
const manor = manorFor(saved, status(state) === 'win' ? state : null)
const icons = objectiveIcons()
const symbols = glyphs()
const touch = process.env.SPELLWAKE_IPHONE
  ? hapticKit((cue) => window.ReactNativeWebView?.postMessage(cue), strength)
  : null
if (touch) {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) touch.cancel()
  })
}
const portrait = wizard()
const excited = wizard(true)
const root = $('#stage')
root.innerHTML = `<section>
<header>${button('book', 'Spellbook and rules')}
<div class="brand"><h1>Spellwake</h1><button id="chapter" aria-label="Tower map"></button></div>
${button('sound', 'Sound')}</header>
<button id="mission" aria-label="Tower map and objectives">
<img id="mage" src="${portrait}" alt="" draggable="false">
<div class="stats"><div class="title"><b id="goal"></b><span>${svg('spark')}<span id="score"></span></span></div>
<div id="bar"><i id="forecast"></i><i id="fill"></i></div><div id="tokens"></div></div>
</button>
<div id="tray"><div id="board" role="application" aria-label="Drag through three or more matching items. After three you can change items."><svg id="tail" viewBox="0 0 1000 1000" aria-hidden="true"><path stroke="#ffac23" stroke-width="17"/><path stroke="#fffbd5" stroke-width="9"/></svg></div></div>
<footer>${button('undo', 'Undo')}<output aria-live="polite"></output><button hidden id="clock" aria-label="Pause timer"></button>${button('hint', 'Show a chain')}</footer>
<div class="bottom-row"><button id="challenge">${svg('star')}<span></span></button>
<button id="home"><span>Manor</span>${keyIcon}<b></b></button></div>
</section>
<dialog aria-labelledby="heading"></dialog>`
const board = $('#board'),
  tray = $('#tray'),
  dialog = $('dialog'),
  mage = $('#mage')
const draw = table(board)
const openManor = estate(
  manor,
  () => {
    showHome()
    save()
  },
  (sound) => {
    kit.unlock()
    kit.play(sound)
    if (['win', 'unlock', 'welcome'].includes(sound)) touch?.win()
    if (sound === 'place') touch?.cast(5, false)
    if (sound === 'purr') touch?.link(1)
  },
  (i) => {
    seek(i)
    if (i >= 5) popup(towers[i].name, journal(i), [['Play']])
  },
)
function showHome() {
  $('#home b').textContent = manor.keys
  $('#home').classList.toggle('ready', manor.keys > manor.rooms.filter(Boolean).length)
  const existing = $('#familiar')
  if (manor.pet !== null && existing?.dataset.pet !== String(manor.pet)) {
    existing?.remove()
    const cat = document.createElement('img')
    cat.id = 'familiar'
    cat.alt = ''
    cat.src = icon(-1 - manor.pet)
    cat.dataset.pet = manor.pet
    $('#home').prepend(cat)
  }
}
let drag,
  locked = false,
  lastSky = -1,
  hintFrame,
  returnToIdle
function scene() {
  return state.tower * 2 + Number(status(state) === 'win')
}
const themes = ['#101131', '#06284e', '#072f2e', '#171b38', '#702d58']
function paint() {
  lastSky = scene()
  const theme = state.tower < 5 ? state.tower : [2, 3, 1, 4, 0][Math.floor(state.tower / 5) - 1]
  document.body.dataset.tower = towers[theme].name
  $('meta[name=theme-color]').content = themes[theme]
  sky($('#world'), state.tower, status(state) === 'win')
}
window.addEventListener('resize', paint)
function save() {
  try {
    localStorage.setItem(
      'spellwake-1',
      JSON.stringify({ state, past, medals, sound, night, strength, slots, manor }),
    )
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
const clock = $('#clock')
let lastTick = 0
function duration(ms) {
  const n = Math.ceil(ms / 1000)
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0')
}
function displayTime() {
  clock.hidden = state.remaining === undefined
  if (clock.hidden) return
  clock.textContent = 'Ⅱ  ' + duration(state.remaining)
  clock.classList.toggle('urgent', state.remaining <= 15000)
}
function suspend() {
  if (!state.started) return
  state.started = false
  if (drag) board.onpointercancel({ pointerId: drag.id })
  save()
}
function tick() {
  const now = performance.now()
  const dt = now - lastTick
  lastTick = now
  if (!state.started || locked || document.hidden || dialog.open || $('#estate').open || status(state))
    return
  const before = Math.ceil(state.remaining / 1000)
  state.remaining = Math.max(0, state.remaining - dt)
  if (Math.ceil(state.remaining / 1000) !== before) {
    displayTime()
    save()
  }
  if (!state.remaining) {
    suspend()
    stopHint()
    render()
    outcome()
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) suspend()
})
window.addEventListener('pagehide', suspend)
window.addEventListener('blur', suspend)
let timer
function syncClock() {
  clearInterval(timer)
  if (state.remaining !== undefined && !status(state)) timer = setInterval(tick, 100)
}
function pause() {
  suspend()
  popup('Paused', journal(state.tower), [
    ['Resume'],
    ['Tower map', quest],
    ['Restart', () => restart(state.tower)],
  ])
}
function missionGoal(t) {
  const mode = modeOf(t, state)
  if (mode === 'beam') return vertical(t, state) ? 'Light columns' : 'Light the rows'
  if (mode === 'chain') return 'Link ' + chainTarget(t, state) + ' or more'
  if (t.mode === 'crown') return mode === 'wisp' ? 'Catch fireflies' : 'Trace symbols'
  return t.goal
}
function counter(t) {
  const mode = modeOf(t, state)
  const value = progress(state)
  const start =
    t.mode === 'crown'
      ? mode === 'chain'
        ? 0
        : mode === 'wisp'
          ? 3
          : 11
      : t.encore && value >= t.marks.length
        ? t.marks.length
        : 0
  const length =
    t.mode === 'crown'
      ? [3, 8, 5][start === 0 ? 0 : start === 3 ? 1 : 2]
      : t.encore && start === 0
        ? t.marks.length
        : t.target - start
  const tokens = $('#tokens')
  tokens.dataset.start = start
  tokens.className = mode
  const meter = mode === 'energy'
  if (length > 14 && !meter) tokens.classList.add('compact')
  $('#bar').hidden = !meter
  tokens.hidden = meter
  $('#fill').style.transform = 'scaleX(' + Math.min(1, value / t.target) + ')'
  tokens.innerHTML = meter
    ? ''
    : Array.from({ length }, (_, j) => {
        const i = start + j
        const cls = i < value ? 'won' : i === value ? 'now' : ''
        if (length > 14) return '<i class="' + cls + '"></i>'
        if (mode === 'chain')
          return '<b class="' + cls + '">' + (i === value ? chainTarget(t, state) : t.beats[i]) + '</b>'
        return (
          '<img class="' +
          cls +
          '" src="' +
          (mode === 'spell' ? symbols[state.spell[i]] : icons[marker[mode] - 1]) +
          '" alt="">'
        )
      }).join('')
}
function showScore(hit) {
  const tower = towers[state.tower]
  const value = progress(state)
  $('#forecast').style.transform =
    'scaleX(' + Math.min(1, (value + (hit?.gain ?? 0)) / tower.target) + ')'
  $('#goal').textContent = hit
    ? hit.count + ' linked' + (hit.gain ? '  +' + hit.gain : '')
    : status(state) === 'win'
      ? tower.name + ' Tower lit'
      : missionGoal(tower)
  for (const [k, el] of [...$('#tokens').children].entries()) {
    const i = k + Number($('#tokens').dataset.start)
    el.classList.toggle('ready', i >= value && i < value + (hit?.gain ?? 0))
  }
  $('#mission').classList.toggle('charged', !!hit)
  tray.classList.toggle('combo', hit?.count >= 5)
  if (hit?.count >= 5) {
    clearTimeout(returnToIdle)
    if (mage.src !== excited) {
      mage.src = excited
      bounce(mage, 1.2)
      if ($('#familiar')) bounce($('#familiar'), 1.3)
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
  const value = progress(state)
  $('#chapter').textContent =
    tower.name.toUpperCase() + '  ·  ' + (state.tower + 1) + ' / ' + towers.length + '  ▾'
  $('#score').textContent = value + ' / ' + tower.target
  counter(tower)
  syncClock()
  displayTime()
  showScore(null)
  $('output').innerHTML =
    '<strong>' +
    state.moves +
    '</strong> ' +
    (state.moves === 1 ? 'MOVE' : 'MOVES') +
    (clock.hidden ? ' LEFT' : '')
  $('#sound').innerHTML = svg(sound ? 'sound' : 'mute')
  $('#sound').setAttribute('aria-pressed', sound)
  $('#undo').disabled = !past.length || win || status(state) === 'timeout'
  $('#hint').disabled = !!status(state)
  showHome()
  $('#challenge span').textContent =
    tower.quest + (state.tower === 2 && !state.star ? ' · ' + state.triggered + '/4' : '')
  $('#challenge').classList.toggle('earned', state.star)
  const seeking = manor.wish !== null && towerOf(manor.wish) === state.tower
  $('#challenge').classList.toggle('seeking', seeking)
  if (seeking) $('#challenge span').textContent = 'Seeking ' + treasures[manor.wish]
  if (lastSky !== scene()) paint()
  save()
}
function popup(heading, html, actions, canClose = true) {
  dialog.innerHTML = `<h2 id="heading" tabindex="-1" autofocus>${heading}</h2>${html}<div class="actions">${actions.map(([name]) => '<button>' + name + '</button>').join('')}</div>`
  dialog.querySelectorAll('.actions button').forEach(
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
  delete slots[tower]
  state = begin(tower)
  past = []
  render()
  animate(310, (t) => draw(state, { intro: t }))
}
function journal(index) {
  const t = towers[index]
  const time = index === state.tower && !status(state) ? state.remaining : slots[index]?.state.remaining
  return (
    '<p>' +
    t.story +
    ' ' +
    t.rule +
    '</p>' +
    (index >= 5 && !manor.grounds.includes(index)
      ? '<div class="extra">✦ ' + additions[manor.grounds.length] + '</div>'
      : '') +
    (t.seconds
      ? '<div class="extra">' +
        duration(time ?? t.seconds * 1000) +
        (time ? ' · Touch to resume</div>' : ' · Touch to start</div>')
      : '')
  )
}
function travel(index) {
  if (index === state.tower) return
  if (!status(state)) slots[state.tower] = { state, past }
  const destination = slots[index]
  if (!destination) {
    restart(index)
    return
  }
  state = upgrade(destination.state)
  state.started = false
  past = destination.past.map(upgrade)
  delete slots[index]
  render()
  animate(310, (t) => draw(state, { intro: t }))
}
function newNight(tower = 0) {
  for (const key of Object.keys(slots)) delete slots[key]
  night++
  medals = []
  restart(tower)
}
function seek(tower) {
  if (dialog.open) dialog.close()
  if (status(state) === 'win' && towers.every((_, i) => medals[i])) newNight(tower)
  else if (tower !== state.tower) travel(tower)
  else if (status(state)) restart(tower)
  else render()
}
function rules() {
  popup(
    'Spellbook',
    `<p>${towers[state.tower].rule}</p><p>Drag through 3 matching items. Diagonals count. Keep going or start a new group.</p><p>Release to cast. Link ${state.tower === 2 ? '5' : '6'} to earn a charm. Clear its tile to use it.</p><div class="legend"><span>↔</span>Clear a row<span>✷</span>Blast nearby items<span>⌛︎</span>${clock.hidden ? 'Get two more moves' : 'Get four more seconds'}</div>`,
    [
      ['Play'],
      ['Tower map', quest],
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
  if (touch) {
    const row = document.createElement('fieldset')
    row.className = 'strength'
    row.innerHTML =
      '<legend>Haptics</legend>' +
      strengths
        .map((level) => '<button aria-pressed="' + (level === strength) + '">' + level + '</button>')
        .join('')
    row.querySelectorAll('button').forEach(
      (btn) =>
        (btn.onclick = () => {
          strength = btn.textContent
          touch.setStrength(strength)
          for (const b of row.querySelectorAll('button')) b.setAttribute('aria-pressed', b === btn)
          save()
        }),
    )
    dialog.querySelector('.actions').before(row)
  }
}
const views = []
function quest(page = Math.floor(state.tower / 5)) {
  const start = page * 5
  const map = towers
    .slice(start, start + 5)
    .map((t, k) => {
      const i = start + k
      const label =
        state.tower === i && !status(state)
          ? 'Playing'
          : slots[i]
            ? 'Resume'
            : medals[i]
              ? 'Replay'
              : 'Visit'
      if (!views[i]) {
        const canvas = document.createElement('canvas')
        sky(canvas, i, false, true)
        views[i] = canvas.toDataURL()
      }
      return `<button data-place="${i}" aria-current="${i === state.tower}"><img src="${views[i]}" alt=""><b>${i + 1} · ${t.name}</b>${medals[i] ? svg(medals[i] === 2 ? 'star' : 'spark') : ''}<span>${t.seconds ? duration(i === state.tower && !status(state) ? state.remaining : (slots[i]?.state.remaining ?? t.seconds * 1000)) : label}</span></button>`
    })
    .join('')
  const info = page === Math.floor(state.tower / 5) ? '<p>' + towers[state.tower].rule + '</p>' : ''
  popup(
    chapters[page],
    `<div class="map-nav"><button id="earlier" aria-label="Previous chapter">‹</button>Chapter ${page + 1} / ${chapters.length}<button id="later" aria-label="Next chapter">›</button></div><div class="map">${map}</div>${info}`,
    [[status(state) ? 'Back' : 'Return to ' + towers[state.tower].name, () => outcome(false)]],
    !status(state),
  )
  for (const [id, delta] of [
    ['#earlier', -1],
    ['#later', 1],
  ])
    $(id).onclick = () => {
      kit.play('tap')
      quest((page + delta + chapters.length) % chapters.length)
    }
  dialog.querySelectorAll('[data-place]').forEach(
    (b) =>
      (b.onclick = () => {
        const i = Number(b.dataset.place)
        kit.play('tap')
        const ready = () => seek(i)
        if (i < 5 || (i === state.tower && !status(state))) ready()
        else
          popup(
            i + 1 + ' · ' + towers[i].name,
            journal(i),
            [
              [slots[i] ? 'Resume' : 'Play', ready],
              ['Back', () => quest(page)],
            ],
            !status(state),
          )
      }),
  )
}
function outcome(celebrate = true) {
  const result = status(state)
  if (!result) return
  if (result === 'timeout') {
    kit.play('miss')
    popup(
      'Time is up',
      journal(state.tower),
      [
        ['Try again', () => restart(state.tower)],
        ['Tower map', quest],
      ],
      false,
    )
    return
  }
  if (result === 'loss') {
    kit.play('miss')
    popup(
      'Out of moves',
      journal(state.tower),
      [
        ['Undo', undo],
        ['Tower map', quest],
        ['Try again', () => restart(state.tower)],
      ],
      false,
    )
    return
  }
  const loot = collect(manor, state)
  showHome()
  medals[state.tower] = Math.max(medals[state.tower] || 0, state.star ? 2 : 1)
  const next = towers.map((_, i) => (state.tower + i + 1) % towers.length).find((i) => !medals[i])
  const last = next === undefined
  save()
  if (celebrate) {
    touch?.win()
    kit.play('win')
    for (let i = 0; i < 18; i++) burst(Math.random(), Math.random(), palette[i % 4])
  }
  function finish(visited = false) {
    const actions = last
      ? [['Start another night', () => newNight()]]
      : [['Visit ' + towers[next].name + ' Tower', () => travel(next)]]
    const enter = loot.ground
      ? 'View garden'
      : rooms[loot.destination]
        ? 'Decorate ' + rooms[loot.destination]
        : manor.rooms.some(Boolean)
          ? 'Visit manor'
          : 'Choose a room'
    const visit = [
      visited ? 'Visit manor' : enter,
      () => {
        finish(true)
        openManor(visited ? null : loot.item, visited ? null : loot.ground ? 4 : loot.destination)
      },
    ]
    if (!visited && !loot.ground && (loot.item !== null || loot.key)) actions.unshift(visit)
    else actions.push(visit)
    if (!last && medals[state.tower] !== 2) actions.push(['Try for a star', () => restart(state.tower)])
    popup(
      last ? 'Dawn returns' : towers[state.tower].name + ' Tower lit',
      '<div class="medal">' +
        svg(state.star ? 'star' : 'spark') +
        '</div>' +
        (loot.key || loot.item !== null ? prize(loot) : '') +
        (loot.ground ? '<div class="bounty">✦ ' + loot.ground + ' unlocked</div>' : '') +
        '<div class="summary">' +
        state.longest +
        ' linked · ' +
        state.triggered +
        (state.triggered === 1 ? ' charm' : ' charms') +
        ' · ' +
        state.turn +
        (state.turn === 1 ? ' cast' : ' casts') +
        '</div>' +
        (last
          ? '<p>All ' +
            towers.length +
            ' towers shine. ' +
            medals.filter((m) => m === 2).length +
            ' of ' +
            towers.length +
            ' gold stars</p>'
          : journal(next)),
      actions,
      false,
    )
  }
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
  const current = state
  state = past.pop()
  if (current.remaining !== undefined) {
    state.remaining = Math.min(state.remaining, current.remaining)
    state.started = current.started
  }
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
control('#clock', pause)
control('#book', rules)
control('#mission', quest)
control('#chapter', quest)
control('#challenge', quest)
control('#home', () => openManor())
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
function burst(x, y, color, amount = 6) {
  for (let i = 0; i < amount; i++) {
    const a = (i * 2 * Math.PI) / amount + Math.random() * 0.6,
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
  const bar = $(state.tower ? '#tokens' : '#bar').getBoundingClientRect()
  const box = board.getBoundingClientRect()
  if (hit.count >= 5) nova(tray, point(hit.cleared[hit.count - 1]), hit.count)
  if (state.tower) {
    const old = past.at(-1)
    // Show what changed, including the first cut and partial pearl drops.
    hit.objective.moves.forEach((dest, k) => {
      const from = old.marks[k]
      if (dest < 0 || (old.thorns.includes(from) && !state.thorns.includes(from))) {
        const [x, y] = point(from)
        burst(x, y, towers[state.tower].mode === 'vine' ? '#a7f070' : '#99dbff', 2)
      }
      if (towers[state.tower].mode === 'tide' && dest > from) {
        const [x, y] = point(dest)
        setTimeout(() => burst(x, y, '#a2f7ff'), 285)
      }
    })
  }
  for (const [k, i] of hit.cleared.entries()) {
    const [x, y] = point(i)
    burst(x, y, palette[past.at(-1).board[i]], hit.cleared.length > 9 ? 3 : 6)
    if (state.tower) continue
    const dx =
      bar.left +
      bar.width * Math.min(1, progress(state) / towers[state.tower].target) -
      box.left -
      x * box.width
    const dy = bar.top - box.top - y * box.height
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
    touch?.cancel()
    showScore(null)
    kit.play('miss')
    animate(162, (t) => draw(state, { shake: path, recoil: Math.sin(t * Math.PI * 2) * (1 - t) }))
    return
  }
  const old = state
  touch?.cast(hit.count, hit.magic.length > 0)
  past.push(old)
  state = hit.state
  save()
  kit.cast(
    hit.count,
    hit.magic.map(({ type }) => charms[type].toLowerCase()),
  )
  fly(hit)
  const t = towers[state.tower]
  const wave = t.encore && old.step < t.marks.length && state.step === t.marks.length
  const phase = modeOf(t, state) !== modeOf(t, old)
  if (wave || phase || hit.magic.length || hit.count >= 6) {
    const el = document.createElement('div')
    el.className = 'reward'
    const seconds = hit.time ? (clock.hidden ? '+' + hit.time + ' moves' : '+' + hit.time * 2 + 's') : ''
    const awards = [...new Set(hit.magic.map(({ type }) => (type === 3 ? seconds : charms[type])))]
    el.textContent = wave
      ? 'Wave 2'
      : phase
        ? missionGoal(t)
        : hit.count >= 8
          ? hit.count + ' linked' + (seconds ? ' · ' + seconds : '')
          : awards.join(' + ') || 'Charm earned'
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
        (t) => draw(state, { drops: hit.drops, drop: t, spawn: hit.spawn, previous: old, hit }),
        () => {
          render()
          bounce(mage)
          if (hit.gain) {
            bounce($('#score'), 1.2)
            const tokens = Array.from($('#tokens').children)
            const start = Number($('#tokens').dataset.start)
            for (const el of tokens.slice(Math.max(0, progress(old) - start), progress(state) - start))
              bounce(el, 1.45)
          }
          if (state.star && !old.star) bounce($('#challenge'))
          if (hit.time) bounce(clock.hidden ? $('output') : clock)
          if (wave || phase) bounce($('#mission'), 1.08)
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
  if (!clock.hidden && !state.started) {
    state.started = true
    lastTick = performance.now()
  }
  drag = { id: e.pointerId, path: [cell(x, y)], x, y }
  board.setPointerCapture(e.pointerId)
  touch?.link(1)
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
    if (forward) touch?.link(next.length)
    else touch?.back()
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
    touch?.cancel()
    tip.style.visibility = 'hidden'
    drag = null
    showScore(null)
    draw(state)
  }
}
board.onpointerup = (e) => {
  tick()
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
