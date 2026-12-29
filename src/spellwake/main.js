import { cursorStep, position, tileText, objectiveText, pathText } from './controls.js'
import { cabinet, pocket } from './cabinet.js'
import { discover, names } from './relics.js'
import { shapes, closed } from './weaving.js'
import { trialCounter, updateTrial, spellGuide } from './trials.js'
import { trail, ink, spellColor } from './trail.js'
import { atlas } from './atlas.js'
import { chapters, modeOf, vertical, chainTarget } from './campaign.js'
import { plots, unlockInfo, collect, treasures, towerOf, rooms } from './manor.js'
import { estate, keyIcon } from './estate.js'
import { reveal } from './reveal.js'
import { arena } from './arena.js'
import { icon } from './interior.js'
import { extend } from './game.js'
import { towers, begin, charms, cast, preview, status, hint, progress } from './game.js'
import { palette, sheets } from './paint.js'
import { sky } from './sky.js'
import { table } from './table.js'
import { soundKit } from './sound.js'
import { marker, objectiveIcons, glyphs } from './marks.js'
import { catLayout, fishLeft } from './catwalk.js'
import { charmIcon } from './effects.js'
import { storageSession } from './saves.js'
import { hapticKit, strengths } from './haptics.js'

const $ = (q) => document.querySelector(q)

// iOS Home Screen apps can report the status bar twice. Only use the physical
// display for a full-width window. A Safari tab must follow the browser bars.
function fitDisplay() {
  if (!navigator.standalone) return
  const { width, height } = window.screen
  const portrait = innerWidth <= innerHeight
  const across = portrait ? Math.min(width, height) : Math.max(width, height)
  const down = portrait ? Math.max(width, height) : Math.min(width, height)
  const style = document.body.style
  if (innerWidth === across) {
    style.setProperty('--display-height', down + 'px')
    style.setProperty('--window-height', innerHeight + 'px')
  } else {
    style.removeProperty('--display-height')
    style.removeProperty('--window-height')
  }
}
fitDisplay()
window.addEventListener('pageshow', fitDisplay)
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) fitDisplay()
})
const art = {
  book: 0,
  sound: 1,
  mute: 2,
  undo: 3,
  hint: 4,
  home: 5,
  time: 6,
  map: 7,
  star: 8,
  spark: 9,
  gale: 10,
  nova: 11,
  compass: 12,
  chest: 13,
  gem: 14,
  medal: 15,
}
function emblem(name) {
  const i = art[name]
  return (
    '<i class="emblem icon-' +
    name +
    '" aria-hidden="true" style="--col:' +
    (i % 4) +
    ';--row:' +
    Math.floor(i / 4) +
    '"></i>'
  )
}
const button = (id, label) =>
  `<button class="round" id="${id}" title="${label}" aria-label="${label}">${emblem(id)}</button>`
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const session = storageSession()
let { state, past, medals, sound, night, strength } = session.game
const { manor, slots } = session.game
const kit = soundKit(sound)
let icons
let symbols, symbolChapter
const chapterStars = (i) => medals.slice(i * 5, i * 5 + 5).filter((n) => n === 2).length
function earnInk() {
  const previous = manor.inks.length
  for (let i = 0; i < chapters.length; i++) {
    if (!manor.inks.includes(i) && chapterStars(i) >= 3) manor.inks.push(i)
  }
  return manor.inks.length > previous
}
earnInk()
const touch = process.env.SPELLWAKE_IPHONE
  ? hapticKit((cue) => window.ReactNativeWebView?.postMessage(cue), strength)
  : null
if (touch) {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) touch.cancel()
  })
}
const root = $('#stage')
root.innerHTML = `<section>
<header>${button('book', 'Spellbook and rules')}
<div id="beast" aria-hidden="true"></div>
<div class="brand"><h1>Spellwake</h1><button id="chapter" aria-label="Tower map"></button></div>
${button('sound', 'Sound')}</header>
<button id="mission" aria-label="Tower map and objectives">
<span id="mage" aria-hidden="true" data-mood="idle"></span>
<div class="stats"><div class="title"><b id="goal"></b><span>${emblem('spark')}<span id="score"></span></span></div>
<div id="bar"><i id="forecast"></i><i id="fill"></i></div><div id="tokens"></div></div>
</button>
<div id="tray"><div id="board" role="application" tabindex="0" aria-describedby="keys" aria-label="Drag through three or more matching items. After three you can change items."><i id="cursor" aria-hidden="true"></i><svg id="tail" viewBox="0 0 1000 1000" aria-hidden="true"><path stroke="#ffac23" stroke-width="17"/><path stroke="#fffbd5" stroke-width="9"/></svg></div></div>
<footer>${button('undo', 'Undo')}<output aria-live="polite"></output><button hidden id="clock" aria-label="Pause timer"></button>${button('hint', 'Show a chain')}</footer>
<div class="bottom-row"><button id="challenge">${emblem('star')}<span></span></button>
<button id="home">${emblem('home')}<span>Manor</span>${keyIcon}<b></b></button></div>
</section>
<div id="save-error" role="alert" hidden></div>
<span id="keys" hidden>Use arrows to move. Space selects a tile. Enter casts. Backspace removes a link. Escape cancels. H gives a hint. U undoes a cast. P pauses the timer.</span>
<div class="spoken" role="status" id="feedback" aria-atomic="true"></div>
<dialog aria-labelledby="heading"></dialog>`
const board = $('#board'),
  tray = $('#tray'),
  dialog = $('dialog'),
  mage = $('#mage')
const trailColor = () => ink(manor.ink)
function createTable() {
  try {
    return table(board, trailColor)
  } catch (error) {
    console.error(error)
    return null
  }
}
const draw = createTable()
const fightScene = arena($('#beast'), board, reduced, kit.play)
const sparks = trail(board, reduced, trailColor)
const spellField = $('#spell-field')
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
  $('#home').setAttribute(
    'aria-label',
    'Manor, ' + manor.keys + (manor.keys === 1 ? ' key' : ' keys'),
  )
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
let stopSky, resizeFrame
let drag,
  crateTip,
  locked = true,
  lastSky = -1,
  hintFrame,
  returnToIdle
function scene() {
  return state.tower * 2 + Number(status(state) === 'win')
}
const themes = ['#101131', '#06284e', '#072f2e', '#171b38', '#702d58']
function paint() {
  lastSky = scene()
  const theme =
    state.tower < 5
      ? state.tower
      : [2, 3, 1, 4, 0, 2, 0, 2, 4, 4, 2, 1, 1, 2, 3, 3, 0, 4, 0][Math.floor(state.tower / 5) - 1]
  document.body.dataset.tower = towers[theme].name
  $('meta[name=theme-color]').content = themes[theme]
  stopSky?.()
  stopSky = sky($('#world'), state.tower, status(state) === 'win', $('#breeze'))
}
window.addEventListener('resize', () => {
  fitDisplay()
  if (drag) cancelChain()
  if (lastSky >= 0) {
    cancelAnimationFrame(resizeFrame)
    resizeFrame = requestAnimationFrame(paint)
  }
})
function save() {
  const warning = $('#save-error')
  const message = session.save({ state, past, medals, sound, night, strength, slots, manor })
  if (warning.textContent !== message) {
    warning.hidden = !message
    warning.textContent = message
  }
}
function announce(text) {
  $('#feedback').textContent = text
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
      lastTick = performance.now()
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
  const time = duration(state.remaining)
  clock.textContent = (state.started ? 'Ⅱ  ' : '▶  ') + time
  clock.setAttribute(
    'aria-label',
    (state.started ? 'Pause timer' : 'Start timer') + ', ' + time + ' left',
  )
  clock.classList.toggle('urgent', state.remaining <= 15000)
}
function startClock() {
  if (clock.hidden || state.started || status(state)) return
  state.started = true
  lastTick = performance.now()
  displayTime()
  syncClock()
}
function suspend() {
  if (drag) cancelChain()
  stopHint()
  if (!state.started) return
  state.started = false
  clearInterval(timer)
  displayTime()
  save()
}
function tick() {
  const now = performance.now()
  const dt = Math.max(0, now - lastTick)
  lastTick = now
  if (
    !state.started ||
    locked ||
    document.hidden ||
    map.open ||
    dialog.open ||
    $('#estate').open ||
    status(state)
  )
    return
  const before = Math.ceil(state.remaining / 1000)
  state.remaining = Math.max(0, state.remaining - dt)
  if (Math.ceil(state.remaining / 1000) !== before) {
    displayTime()
    const seconds = Math.ceil(state.remaining / 1000)
    if ([15, 10, 5].includes(seconds)) announce(seconds + ' seconds left')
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
  if (state.started && !status(state)) {
    lastTick = performance.now()
    timer = setInterval(tick, 100)
  }
}
function pause() {
  if (!state.started) return startClock()
  suspend()
  popup(
    'Paused',
    journal(state.tower),
    [
      ['Resume', startClock, 'resume'],
      ['Tower map', quest],
      ['Restart', confirmRestart, 'rewind'],
    ],
    true,
    'time',
  )
}
function missionGoal(t) {
  const mode = modeOf(t, state)
  if (mode === 'sigil') return shapes[t.sequence[state.step]]?.prompt ?? t.goal
  if (mode === 'beam') return vertical(t, state) ? 'Light columns' : 'Light the rows'
  if (mode === 'chain' && state.step < t.beats.length)
    return 'Link ' + chainTarget(t, state) + ' or more'
  if (t.mode === 'crown') return mode === 'wisp' ? 'Catch fireflies' : 'Trace symbols'
  return t.goal
}
function counter(t) {
  const mode = modeOf(t, state)
  const value = progress(state)
  const chapter = Math.floor(state.tower / 5)
  if ((mode === 'spell' || mode === 'gather' || t.weak) && symbolChapter !== chapter) {
    symbolChapter = chapter
    symbols = glyphs(chapter)
  }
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
      ? [3, 8, t.target - 11][start === 0 ? 0 : start === 3 ? 1 : 2]
      : t.encore && start === 0
        ? t.marks.length
        : t.target - start
  const tokens = $('#tokens')
  tokens.dataset.start = start
  tokens.className = mode
  const meter = mode === 'energy'
  if (t.plan) {
    $('#bar').hidden = true
    tokens.hidden = false
    tokens.innerHTML = trialCounter(t, state, mode, symbols)
    return
  }
  if (length > 14 && !meter) tokens.classList.add('compact')
  $('#bar').hidden = !meter
  tokens.hidden = meter
  $('#fill').style.width = Math.min(1, value / t.target) * 100 + '%'
  tokens.innerHTML = meter
    ? ''
    : Array.from({ length }, (_, j) => {
        const i = start + j
        const cls = i < value ? 'won' : i === value ? 'now' : ''
        if (length > 14) return '<i class="' + cls + '"></i>'
        if (mode === 'chain')
          return (
            '<b class="' + cls + '">' + (i === value ? chainTarget(t, state) : t.beats[i]) + '</b>'
          )
        return (
          '<img class="' +
          cls +
          '" src="' +
          (mode === 'spell' ? symbols[state.spell[i]] : icons[marker[mode] - 1]) +
          '" alt="">'
        )
      }).join('')
}
function showScore(hit, path = []) {
  const tower = towers[state.tower]
  const value = progress(state)
  $('#forecast').style.width = Math.min(1, (value + (hit?.gain ?? 0)) / tower.target) * 100 + '%'
  $('#goal').textContent = hit
    ? (hit.shape ? shapes[hit.shape].label + ' · ' + hit.count : hit.count + ' linked') +
      (hit.gain > 0 ? '  +' + hit.gain : '')
    : status(state) === 'win'
      ? tower.name + ' Tower lit'
      : missionGoal(tower)
  if (tower.mode === 'cat' && path.length) {
    const layout = catLayout(tower, state)
    const left = fishLeft(layout, path)
    $('#goal').textContent = hit
      ? 'Home safe!'
      : layout.includes('G') && !path.includes(layout.indexOf('K'))
        ? 'Find the key'
        : left
          ? 'Collect ' + left + ' fish'
          : 'Go home'
  } else if (hit?.fusion >= 2) {
    $('#goal').textContent = hit.fusion === 3 ? 'Clear the board!' : 'Cross blast!'
  } else if (hit?.cracked?.length) {
    $('#goal').textContent = hit.cracked.some((i) => !hit.boxes[i])
      ? 'Free a charm!'
      : 'Break the chains'
  }
  for (const [k, el] of [...$('#tokens').children].entries()) {
    const i = k + Number($('#tokens').dataset.start)
    el.classList.toggle(
      'ready',
      tower.mode !== 'guardian' && i >= value && i < value + (hit?.gain ?? 0),
    )
  }
  if (tower.plan) updateTrial(tower, state, $('#tokens'), hit)
  if (tower.boss) {
    const battle = hit?.objective.battle
    const hp = tower.target - (battle?.step ?? state.step)
    $('#goal').textContent = tower.boss.name
    $('#score').textContent = hp + ' / ' + tower.target
    fightScene.look(path)
  }
  tray.classList.toggle('surge', hit?.count >= 7)
  $('#mission').classList.toggle('charged', !!hit)
  tray.classList.toggle('combo', hit?.count >= 5)
  reactToChain(hit?.count ?? 0)
}

function reactToChain(count) {
  clearTimeout(returnToIdle)
  const mood = count >= 7 ? 'laugh' : count >= 5 ? 'delight' : 'idle'
  if (mage.dataset.mood === mood) return
  if (mood === 'idle') {
    returnToIdle = setTimeout(() => {
      mage.dataset.mood = 'idle'
    }, 380)
    return
  }
  const rising = mage.dataset.mood === 'idle' || mood === 'laugh'
  mage.dataset.mood = mood
  if (!rising) return
  bounce(mage, mood === 'laugh' ? 1.13 : 1.08)
  const familiar = $('#familiar')
  if (familiar) bounce(familiar, 1.3)
}
function render() {
  const tower = towers[state.tower],
    win = status(state) === 'win'
  const value = progress(state)
  fightScene.show(tower, state)
  $('#chapter').textContent =
    tower.name.toUpperCase() + '  ·  ' + (state.tower + 1) + ' / ' + towers.length + '  ▾'
  $('#score').textContent = value + ' / ' + tower.target
  board.setAttribute('aria-label', tower.name + '. ' + objectiveText(state, missionGoal(tower)))
  tray.classList.toggle('charged', !!state.charged && !win)
  counter(tower)
  syncClock()
  displayTime()
  showScore(null)
  $('output').innerHTML =
    '<strong>' +
    state.moves +
    '</strong> ' +
    (tower.mode === 'cat'
      ? state.moves === 1
        ? 'CAT'
        : 'CATS'
      : state.moves === 1
        ? 'MOVE'
        : 'MOVES') +
    (clock.hidden ? ' LEFT' : '')
  $('#sound').innerHTML = emblem(sound ? 'sound' : 'mute')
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
  if (state.charged && !win) $('#challenge span').textContent = 'Clear one color'
  const challenge = $('#challenge span').textContent
  $('#challenge').setAttribute(
    'aria-label',
    [
      challenge,
      state.star ? 'Gold star earned' : challenge.startsWith(tower.quest) ? '' : tower.quest,
    ]
      .filter(Boolean)
      .join('. '),
  )
  $('#chapter').setAttribute(
    'aria-label',
    'Tower map. Level ' + (state.tower + 1) + ', ' + tower.name,
  )
  $('#mission').setAttribute('aria-label', 'Tower map. ' + objectiveText(state, missionGoal(tower)))
  resetCursor()
  if (lastSky !== scene()) paint()
  save()
}
function actionSound(run, crest) {
  if (run === quest) return 'map'
  if (run === rules) return 'book'
  if (run === magicBook) return 'spells'
  if (crest === 'book') return 'close'
  if (crest === 'chest' && !run) return 'store'
  if (crest === 'hint' && !run) return 'seal'
  return run ? 'travel' : 'resume'
}
let stopReveal
function closePopup() {
  stopReveal?.()
  stopReveal = null
  dialog.close()
}
function popup(heading, html, actions, canClose = true, crest = 'gem') {
  dialog.innerHTML = `<h2 id="heading" tabindex="-1" autofocus>${crest ? emblem(crest) : ''}${heading}</h2>${html}<div class="actions">${actions.map(([name]) => '<button>' + name + '</button>').join('')}</div>`
  dialog.querySelectorAll('.actions button').forEach(
    (b, i) =>
      (b.onclick = () => {
        closePopup()
        const [, run, cue] = actions[i]
        if (run !== undo) kit.play(cue ?? actionSound(run, crest))
        run?.()
      }),
  )
  dialog.oncancel = (e) => {
    if (!canClose) e.preventDefault()
    else kit.play(actionSound(null, crest))
  }
  dialog.showModal()
  dialog.scrollTop = 0
}
function confirmRestart() {
  popup('Restart tower?', '<p>You will lose your progress on this tower.</p>', [
    ['Keep playing'],
    ['Restart', () => restart(state.tower), 'rewind'],
  ])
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
  const checkpoint = index === state.tower && !status(state) ? state : slots[index]?.state
  const time = checkpoint?.remaining
  return (
    '<p>' +
    t.story +
    ' ' +
    t.rule +
    '</p><div class="extra">★ ' +
    t.quest +
    '</div>' +
    (index >= 5 && !manor.grounds.includes(index)
      ? '<div class="extra">✦ ' + unlockInfo(manor, index).name + '</div>'
      : '') +
    (t.seconds
      ? '<div class="extra">' +
        duration(time ?? t.seconds * 1000) +
        (checkpoint?.started || checkpoint?.turn || time < t.seconds * 1000
          ? ' · Touch to resume</div>'
          : ' · Touch to start</div>')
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
  state = destination.state
  state.started = false
  past = destination.past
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
  if (map.open) map.close()
  if (dialog.open) closePopup()
  if (status(state) === 'win' && towers.every((_, i) => medals[i])) newNight(tower)
  else if (tower !== state.tower) travel(tower)
  else if (status(state)) restart(tower)
  else render()
}
function magicBook() {
  const swatches = ['Gold', ...chapters]
    .map((name, index) => {
      const i = index - 1
      const locked = i >= 0 && !manor.inks.includes(i)
      const label = locked ? name + ', ' + chapterStars(i) + ' of 3 gold stars' : name
      return `<button data-ink="${i}" aria-label="${label}" title="${label}" style="--tone:${ink(i)}" ${i < 0 || manor.inks.includes(i) ? '' : 'disabled'} aria-pressed="${i === (manor.ink ?? -1)}">${i < 0 ? '✦' : i + 1}</button>`
    })
    .join('')
  popup(
    'Shape spells',
    '<div class="spells">' +
      spellGuide() +
      '</div><p>Link at least four of one symbol for a shape. Link seven to charge the next cast. It clears all copies of its first symbol.</p><h3>Trail colors</h3><p>Earn three gold stars in a chapter to unlock its color.</p><div class="inks">' +
      swatches +
      '</div>',
    [['Play'], ['Spellbook', rules]],
    true,
    'hint',
  )
  for (const b of dialog.querySelectorAll('[data-ink]'))
    b.onclick = () => {
      manor.ink = Number(b.dataset.ink)
      for (const k of dialog.querySelectorAll('[data-ink]')) k.setAttribute('aria-pressed', k === b)
      kit.play('ink')
      save()
    }
}
function ledger(rows) {
  return (
    '<dl class="ledger">' +
    rows.map(([label, value]) => '<dt>' + label + '</dt><dd>' + value + '</dd>').join('') +
    '</dl>'
  )
}
function record() {
  const total = (n, size) => n + ' / ' + size
  const guardians = towers.flatMap((t, i) => (t.boss ? [i] : []))
  const complete = chapters.filter(
    (_, i) => medals.slice(5 * i, 5 * i + 5).filter(Boolean).length === 5,
  )
  const chapter = Math.floor(state.tower / 5)
  popup(
    'Night ' + night,
    ledger([
      ['Towers lit', total(medals.filter(Boolean).length, towers.length)],
      ['Gold stars', total(medals.filter((v) => v === 2).length, towers.length)],
      ['Chapters complete', total(complete.length, chapters.length)],
      ['Guardians defeated', total(guardians.filter((i) => medals[i]).length, guardians.length)],
      ['Stars in chapter ' + (chapter + 1), total(chapterStars(chapter), 5)],
    ]) +
      '<h3>Collection</h3>' +
      ledger([
        ['Trail colors', total(manor.inks.length, chapters.length)],
        ['Relics', total(manor.relics.length, names.length)],
        ['Treasures', total(manor.items.length, treasures.length)],
        ['Cats', total(manor.cats.length, rooms.length)],
        ['Grounds', total(manor.grounds.length, towers.length - 5)],
      ]),
    [['Play'], ['Tower map', quest], ['Spellbook', rules]],
    true,
    'medal',
  )
}
function keyboard() {
  popup(
    'Keyboard',
    ledger([
      ['Move on the board', 'Arrows'],
      ['Select tile', 'Space'],
      ['Cast', 'Enter'],
      ['Remove last tile', 'Backspace'],
      ['Cancel path', 'Esc'],
      ['Hint', 'H'],
      ['Undo cast', 'U'],
      ['Start or pause timer', 'P'],
    ]) +
      '<h3>Tower map</h3>' +
      ledger([
        ['Level in chapter', '1–5'],
        ['Change level', '↑ ↓'],
        ['Change chapter', '← →'],
        ['First or last level', 'Home / End'],
      ]) +
      '<h3>Manor</h3>' +
      ledger([
        ['Turn or pan', 'Arrows'],
        ['Zoom', '+ / −'],
        ['Reset view', '0'],
        ['Room or grounds', 'PgUp / PgDn'],
      ]),
    [
      ['Play', () => board.focus(), 'resume'],
      ['Spellbook', rules],
    ],
    true,
    'book',
  )
}
function rules() {
  const t = towers[state.tower]
  const powers = [
    'Clear a row',
    'Blast nearby items',
    clock.hidden ? 'Gain two moves' : 'Gain four seconds',
    'Clear a column',
    'Clear both diagonals',
    'Clear one color',
  ]
  popup(
    'Spellbook',
    t.mode === 'cat'
      ? '<p>' + t.rule + '</p>'
      : `<p>${t.rule}</p>${state.boxes?.some(Boolean) ? '<p>Clear beside a crate to free a charm. Hit chains twice.</p>' : ''}
    <p>Link ${t.mode === 'duet' ? 2 : 3} matching items, then switch colors. Diagonals count. Link ${state.tower === 2 ? '5' : '6'} to earn a charm or seven to charge your next cast.</p>
    <p>Link two charms for a cross at the last tile. Link three to clear the board.</p>
    <div class="legend">${powers.map((label, i) => charmIcon(i + 1) + label).join('')}</div>`,
    [
      ['Play'],
      [
        'Relics · ' + manor.relics.length + ' / ' + names.length,
        () =>
          cabinet(dialog, popup, manor.relics, Math.floor(state.tower / 5), {
            tap: kit.play,
            motion,
            quest,
            rules,
          }),
        'relics',
      ],
      ['Shape spells & trails', magicBook],
      ['Tower map', quest],
      ['Restart tower', confirmRestart],
    ],
    true,
    'book',
  )
  const tools = document.createElement('div')
  tools.className = 'book-tools'
  tools.innerHTML = '<button>Progress</button><button>Keyboard</button>'
  tools.firstElementChild.onclick = () => {
    closePopup()
    kit.play('book')
    record()
  }
  tools.lastElementChild.onclick = () => {
    closePopup()
    kit.play('book')
    keyboard()
  }
  dialog.querySelector('.actions').lastElementChild.before(tools)
  if (touch) {
    const row = document.createElement('fieldset')
    row.className = 'strength'
    row.innerHTML =
      '<legend>Haptics</legend>' +
      strengths
        .map(
          (level) => '<button aria-pressed="' + (level === strength) + '">' + level + '</button>',
        )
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
const map = atlas(manor, kit.play, openManor)
function quest(selected = state.tower) {
  map.visit(
    selected,
    state,
    medals,
    slots,
    () => {
      if (status(state)) outcome(false)
    },
    (i) => {
      const go = () => seek(i)
      if ((i === state.tower && !status(state)) || slots[i]) go()
      else
        popup(
          i + 1 + ' · ' + towers[i].name,
          journal(i),
          [
            ['Play', go],
            ['Map', () => quest(i), 'map'],
          ],
          !status(state),
        )
    },
  )
}
function runStats() {
  if (towers[state.tower].mode === 'cat')
    return state.step + (state.step === 1 ? ' cat home' : ' cats home')
  return (
    state.longest +
    ' linked · ' +
    state.triggered +
    (state.triggered === 1 ? ' charm' : ' charms') +
    ' · ' +
    state.turn +
    (state.turn === 1 ? ' cast' : ' casts')
  )
}
function retryScreen(result, animate) {
  const t = towers[state.tower]
  const timed = result === 'timeout'
  const value = progress(state)
  const actions = [
    ['Try again', () => restart(state.tower), 'rewind'],
    [emblem('compass') + 'Tower map', quest],
  ]
  if (!timed && past.length) actions.unshift([emblem('undo') + 'Undo last move', undo])
  if (animate) kit.play(timed ? 'timeout' : 'spent')
  popup(
    `<small>Level ${state.tower + 1} · ${t.name}</small>${timed ? 'Time is up' : 'Out of moves'}`,
    `<div class="result-stats">${runStats()}</div>
     <button class="reveal moonlit" aria-label="${timed ? 'Turn hourglass' : 'Pet cat'}"></button>
     <div class="winnings attempt">
       <div class="title"><h2>${t.goal}</h2><b>${value} / ${t.target}</b></div>
       <div class="attempt-bar" aria-hidden="true"><i style="width:${(100 * value) / t.target}%"></i></div>
     </div>`,
    actions,
    false,
    null,
  )
  const host = dialog.querySelector('.reveal')
  host.classList.toggle('settle', animate)
  stopReveal = reveal(host, manor, { result, celebrate: animate, reduced, play: kit.play })
  const book = document.createElement('button')
  book.className = 'next-rule'
  book.setAttribute('aria-label', 'Level rules')
  book.innerHTML = emblem('book')
  book.onclick = () => {
    closePopup()
    kit.play('book')
    popup(t.name, journal(state.tower), [['Back', () => outcome(false), 'close']], false, 'book')
  }
  dialog.querySelector('.actions').append(book)
}
function outcome(celebrate = true) {
  const result = status(state)
  if (!result) return
  if (result !== 'win') return retryScreen(result, celebrate)
  const fresh = !state.loot
  const loot = collect(manor, state, () => manor.draw)
  if (fresh) manor.draw = Math.random()
  showHome()
  medals[state.tower] = Math.max(medals[state.tower] || 0, state.star ? 2 : 1)
  const region = Math.floor(state.tower / 5)
  if (earnInk()) loot.ink = region
  const color = ink(region)
  const label = chapters[region] + ' trail'
  const trailPrize =
    loot.ink === region
      ? `<button id="equip" style="--tone:${color}"></button>`
      : manor.inks.includes(region)
        ? ''
        : `<div class="trail-prize" style="--tone:${color}">${label} · ★ ${chapterStars(region)}/3</div>`
  const next = towers.map((_, i) => (state.tower + i + 1) % towers.length).find((i) => !medals[i])
  const last = next === undefined
  save()
  if (celebrate) {
    touch?.win()
    kit.play('win')
    if (!reduced.matches)
      for (let i = 0; i < 18; i++) burst(Math.random(), Math.random(), palette[i % 4])
  }
  function finish(animatePrize = false) {
    const actions = last
      ? [['Start another night', () => newNight()]]
      : [['Visit ' + towers[next].name + ' Tower', () => travel(next)]]
    const plot = loot.ground ? unlockInfo(manor, state.tower) : null
    const enter = plot
      ? 'View ' + plots[plot.area].name
      : rooms[loot.destination]
        ? rooms[loot.destination]
        : manor.rooms.some(Boolean)
          ? 'Visit manor'
          : 'Choose a room'
    const name = loot.ground ?? treasures[loot.item] ?? (state.star ? 'Gold star' : 'Tower medal')
    const enemy = towers[state.tower].boss
    const title = last
      ? 'Dawn returns'
      : enemy
        ? enemy.name + ' defeated'
        : towers[state.tower].name + ' Tower lit'
    const bonus =
      loot.ground && loot.item !== null
        ? '<span><img alt="" src="' + icon(loot.item) + '">' + treasures[loot.item] + '</span>'
        : ''
    const key = loot.key ? '<span><i class="key" aria-hidden="true"></i>+1 key</span>' : ''
    const retry = !last && medals[state.tower] !== 2
    if (!last) actions.push([emblem('compass') + 'Map', () => quest(next), 'map'])
    if (retry) actions.push([emblem('star') + 'Retry', () => restart(state.tower), 'rewind'])
    popup(
      `<small>Level ${state.tower + 1} complete</small>${title}`,
      `<div class="result-stats">${state.star ? emblem('medal') : ''}
        ${runStats()}</div>
      <div class="reveal" role="group" tabindex="0" aria-label="Rotate ${name} with the left and right arrows"></div>
      <div class="winnings">
        <small>${plot || loot.item !== null ? 'Manor reward' : 'Level result'}</small>
        <h2>${name}</h2>
        <div class="bonus">${bonus}${key}</div>
        ${trailPrize}
        ${last ? '<div class="night-total">' + medals.filter((m) => m === 2).length + ' / ' + towers.length + ' gold stars</div>' : ''}
      </div>`,
      actions,
      false,
      null,
    )
    const row = dialog.querySelector('.actions')
    const visit = document.createElement('button')
    visit.className = 'visit'
    visit.innerHTML = emblem('home') + enter
    visit.onclick = () => {
      kit.play('manor')
      openManor(loot.item, plot ? 4 : loot.destination, plot?.area)
    }
    row.children[0].after(visit)
    if (retry) row.lastElementChild.setAttribute('aria-label', 'Try for a star')
    if (!last) {
      const book = document.createElement('button')
      book.className = 'next-rule'
      book.setAttribute('aria-label', 'Next level rules')
      book.innerHTML = emblem('book')
      book.onclick = () => {
        kit.play('book')
        closePopup()
        popup(
          towers[next].name,
          journal(next),
          [actions[0], ['Back', () => finish(), 'close']],
          false,
          'book',
        )
      }
      row.append(book)
    }
    const host = dialog.querySelector('.reveal')
    host.classList.toggle('celebrate', animatePrize)
    stopReveal = reveal(host, manor, {
      item: loot.item,
      plot,
      star: state.star,
      celebrate: animatePrize,
      reduced,
      play: kit.play,
    })
    const equip = dialog.querySelector('#equip')
    if (equip) {
      function sync() {
        equip.textContent = (manor.ink === region ? '✓ ' : 'Use ') + label
        equip.disabled = manor.ink === region
      }
      sync()
      equip.onclick = () => {
        manor.ink = region
        sync()
        bounce(equip)
        kit.play('ink')
        save()
      }
    }
  }
  if (celebrate && !reduced.matches) {
    locked = true
    setTimeout(() => {
      locked = false
      finish(true)
    }, 330)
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
  kit.play('undo')
  render()
  announce('Cast undone. ' + objectiveText(state, missionGoal(towers[state.tower])))
  animate(160, (t) => draw(state, { intro: 0.78 + 0.22 * t }))
}
function stopHint() {
  if (crateTip) {
    clearTimeout(crateTip)
    crateTip = null
    showScore(null)
  }
  if (hintFrame) {
    clearTimeout(hintFrame)
    hintFrame = 0
    draw(state)
  }
}
function suggest() {
  const path = hint(state)
  if (!path) return
  announce('Hint. ' + path.map(position).join('. '))
  if (document.activeElement === board) setCursor(path[0], false)
  function run(n) {
    const part = path.slice(0, n)
    draw(state, { path: part, hit: preview(state, part) })
    hintFrame = n === path.length ? setTimeout(stopHint, 1100) : setTimeout(() => run(n + 1), 185)
  }
  run(reduced.matches ? path.length : 1)
}
root.addEventListener('pointerdown', () => kit.unlock(), { capture: true, passive: true })
function control(id, fn, cue) {
  $(id).onclick = () => {
    if (locked || drag || status(state)) return
    if (['#book', '#home', '#chapter', '#mission', '#challenge'].includes(id)) suspend()
    else stopHint()
    kit.unlock()
    if (cue) kit.play(cue)
    fn()
  }
}
control('#sound', () => {
  sound = kit.toggle()
  render()
})
control('#clock', pause, 'pause')
control('#book', rules, 'book')
control('#mission', quest, 'map')
control('#chapter', quest, 'map')
control('#challenge', () => {
  if (state.charged && !status(state)) {
    kit.play('spells')
    magicBook()
  } else {
    kit.play('map')
    quest()
  }
})
control('#home', () => openManor(), 'manor')
control('#hint', suggest, 'hint')
control('#undo', undo)

function particle(x, y, color, size, keys, ms, delay = 0) {
  if (reduced.matches) return
  const p = document.createElement('i')
  p.className = 'particle'
  p.style.cssText = `left:${x * 100}%;top:${y * 100}%;background:${color};width:${size}em;height:${size}em`
  spellField.append(p)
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
    return
  }
  const bar = $('#bar').getBoundingClientRect()
  const box = board.getBoundingClientRect()
  for (const [k, i] of hit.cleared.entries()) {
    const [x, y] = point(i)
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
  sparks.cast(path, hit)
  if (!hit) {
    touch?.cancel()
    showScore(null)
    kit.play('miss')
    animate(
      162,
      (t) => draw(state, { shake: path, recoil: Math.sin(t * Math.PI * 2) * (1 - t) }),
      () => draw(state),
    )
    return
  }
  const old = state
  touch?.cast(hit.count, hit.magic.length > 0)
  past.push(old)
  state = hit.state
  const t = towers[state.tower]
  const cat = t.mode === 'cat'
  const items = cat ? [] : discover(manor.relics, old, hit.links)
  save()
  if (items.length && !reduced.matches) pocket(items, board, $('#book'), motion, bounce)
  if (cat) kit.play('purr')
  else {
    const sounds = hit.magic.map(({ type }) => charms[type].toLowerCase())
    if (hit.cracked.length)
      sounds.push(hit.cracked.some((i) => old.boxes[i] === 3) ? 'shatter' : 'crack')
    if (t.boss && hit.objective.battle.dealt) sounds.push('impact')
    const mode = modeOf(t, old)
    if (mode === 'tide' && hit.objective.moves.some((i, k) => i > old.marks[k]))
      sounds.push('pearl')
    if (hit.gain || old.thorns.length > state.thorns.length) {
      if (mode === 'vine') sounds.push('snip')
      if (mode === 'ice') sounds.push('shatter')
    }
    kit.cast(hit.count, sounds)
  }
  fly(hit)
  const wave = t.encore && old.step < t.marks.length && state.step === t.marks.length
  const nextPearls =
    t.mode === 'tide' && hit.objective.moves.every((dest) => dest >= 20) && state.marks.length
  const phase = modeOf(t, state) !== modeOf(t, old)
  if (
    !t.boss &&
    (nextPearls ||
      wave ||
      phase ||
      hit.shape ||
      hit.magic.length ||
      hit.count >= (state.tower === 2 ? 5 : 6))
  ) {
    const el = document.createElement('div')
    el.className = 'reward'
    const seconds = hit.time
      ? clock.hidden
        ? '+' + hit.time + ' moves'
        : '+' + hit.time * 2 + 's'
      : ''
    const awards = [...new Set(hit.magic.map(({ type }) => (type === 3 ? seconds : charms[type])))]
    el.textContent = cat
      ? 'Home safe!'
      : hit.fusion === 3
        ? 'Starfall!'
        : hit.fusion === 2
          ? 'Cross blast!'
          : nextPearls
            ? 'Next wave'
            : wave
              ? 'Wave 2'
              : phase
                ? missionGoal(t)
                : hit.count >= 7
                  ? hit.count + ' · ' + (status(state) === 'win' ? 'Starfall' : 'Charged!')
                  : hit.shape
                    ? shapes[hit.shape].label + (seconds ? ' · ' + seconds : '')
                    : awards.length > 2
                      ? awards.length + ' charms'
                      : awards.join(' + ') || 'Charm earned'
    tray.append(el)
    if (reduced.matches) setTimeout(() => el.remove(), 760)
    else {
      // Leave the first impact unobstructed, then float the result above it.
      const reveal = el.animate(
        [
          { transform: 'translateY(6px) scale(.78)', opacity: 0 },
          { transform: 'translateY(-4px) scale(1.07)', opacity: 1, offset: 0.22 },
          { transform: 'translateY(-6px)', opacity: 1, offset: 0.42 },
          { transform: 'translateY(-10px)', opacity: 1, offset: 0.7 },
          { transform: 'translateY(-24px)', opacity: 0 },
        ],
        { duration: 545, delay: hit.count >= 7 ? 168 : 112, fill: 'both', easing: 'ease-out' },
      )
      reveal.onfinish = () => el.remove()
    }
  }
  const won = status(state) === 'win'
  const battle = t.boss && fightScene.cast(hit, won)
  const removal =
    hit.count >= 7 || hit.charged || hit.fusion >= 2
      ? 260
      : hit.magic.length || hit.shape || hit.count >= 5 || hit.cracked?.length
        ? 195
        : 134
  const fall = t.mode === 'tide' ? 330 : 244
  const total = battle?.duration ?? removal + fall
  const landing = hit.beforeAttack ? { ...state, ...hit.beforeAttack } : state
  let landed = false
  animate(
    total,
    (f) => {
      const ms = f * total
      if (battle) battle.draw(f)
      if (landed) return
      if (ms < removal) draw(old, { hit, remove: ms / removal })
      else {
        const impact = hit.wind ? 495 : 577
        const waiting = hit.beforeAttack && ms < impact
        const gust = hit.wind ? Math.min(1, Math.max(0, (ms - impact) / 215)) : 1
        const drop = Math.min(1, (ms - removal) / fall)
        landed = !waiting && drop === 1 && gust === 1
        draw(waiting ? landing : state, {
          drops: hit.drops,
          changed: hit.changed,
          drop,
          gust: waiting ? 1 : gust,
          spawn: hit.spawn,
          previous: old,
          hit,
        })
      }
    },
    () => {
      render()
      if (document.activeElement === board)
        announce(objectiveText(state, missionGoal(t)) + '. ' + tileText(state, cursor))
      bounce(mage)
      if (hit.gain > 0) {
        bounce($('#score'), 1.2)
        const tokens = Array.from($('#tokens').children)
        const start = Number($('#tokens').dataset.start)
        if (!battle)
          for (const el of tokens.slice(
            Math.max(0, progress(old) - start),
            progress(state) - start,
          ))
            bounce(el, 1.45)
      }
      if (state.star && !old.star) bounce($('#challenge'))
      if (hit.time) bounce(clock.hidden ? $('output') : clock)
      if (nextPearls || wave || phase) bounce($('#mission'), 1.08)
      outcome()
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
function startChain(start, pointer) {
  tray.querySelector('.reward')?.remove()
  tip.firstElementChild.setAttribute('stroke', trailColor())
  stopHint()
  const tower = towers[state.tower]
  if (state.boxes?.[start] || (tower.mode === 'cat' && catLayout(tower, state)[start] !== 'C')) {
    kit.play('back')
    $('#goal').textContent =
      tower.mode === 'cat'
        ? 'Start on the cat'
        : state.boxes[start] === 3
          ? 'Clear beside ice'
          : state.boxes[start] === 2
            ? 'Hit the crate twice'
            : 'Clear beside crates'
    announce($('#goal').textContent)
    crateTip = setTimeout(() => {
      crateTip = null
      if (!drag && !locked) showScore(null)
    }, 1250)
    return
  }
  startClock()
  drag = { ...pointer, path: [start] }
  touch?.link(1)
  kit.play('link', 1, state.board[drag.path[0]])
  sparks.follow(drag.path, null)
  showScore(null, drag.path)
  draw(state, drag)
}
board.onpointerdown = (e) => {
  if (locked || status(state) || e.button !== 0 || !e.isPrimary || (drag && !drag.keyboard)) return
  if (drag) cancelChain()
  const [x, y] = coords(e)
  if (x < 0 || y < 0 || x >= 1 || y >= 1) return
  const start = cell(x, y)
  setCursor(start, false)
  startChain(start, { id: e.pointerId, x, y })
  if (drag) board.setPointerCapture(e.pointerId)
}
function link(d, i) {
  const next = extend(state, d.path, i)
  if (next === d.path) return false
  if (next.length > d.path.length) {
    touch?.link(next.length)
    kit.play('link', next.length, state.board[i])
  } else {
    touch?.back()
    kit.play('back')
  }
  d.path = next
  return true
}
function move(e, defer = false) {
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
    link(d, i)
  }
  d.x = x
  d.y = y
  if (defer) {
    if (d.path !== before) d.pending = true
    return
  }
  if (closed(d.path)) tip.style.visibility = 'hidden'
  else follow(d.path.at(-1), x, y)
  if (d.path !== before || d.pending) refreshChain(d)
  d.pending = false
}
function refreshChain(d) {
  const hit = preview(state, d.path)
  sparks.follow(d.path, hit)
  tip.firstElementChild.setAttribute('stroke', spellColor(hit, trailColor()))
  showScore(hit, d.path)
  if (hit) bounce($('#goal'), 1.055)
  draw(state, { path: d.path, hit })
  return hit
}
board.onpointermove = (e) => {
  if (!drag || drag.id !== e.pointerId) return
  const samples = e.getCoalescedEvents?.()
  if (samples?.length > 1) {
    for (const sample of samples.slice(0, -1)) move(sample, true)
  }
  move(e)
}
function cancelChain() {
  touch?.cancel()
  tip.style.visibility = 'hidden'
  drag = null
  sparks.clear()
  showScore(null)
  draw(state)
}
board.onlostpointercapture = board.onpointercancel = (e) => {
  if (e.pointerId === drag?.id) cancelChain()
}
board.onpointerup = (e) => {
  if (!drag || e.pointerId !== drag.id) return
  tick()
  if (!drag) return
  move(e)
  tip.style.visibility = 'hidden'
  const path = drag.path
  drag = null
  complete(path)
}
let cursor = 0,
  cursorTower
function setCursor(i, speak = true) {
  cursor = i
  const marker = $('#cursor')
  marker.style.left = (i % 5) * 20 + '%'
  marker.style.top = Math.floor(i / 5) * 20 + '%'
  if (speak) announce(tileText(state, i, drag?.path))
}
function resetCursor() {
  const t = towers[state.tower]
  if (t.mode === 'cat') setCursor(catLayout(t, state).indexOf('C'), false)
  else if (cursorTower !== state.tower) setCursor(0, false)
  cursorTower = state.tower
}
board.onfocus = () => {
  if (!locked && board.matches(':focus-visible')) setCursor(cursor)
}
board.onblur = () => {
  if (drag?.keyboard) cancelChain()
}
board.onkeydown = (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || (drag && !drag.keyboard)) return
  const next = cursorStep(cursor, e.key)
  const key = e.key.toLowerCase()
  if (next === undefined && ![' ', 'enter', 'escape', 'backspace', 'h', 'u', 'p'].includes(key))
    return
  e.preventDefault()
  if (locked || status(state)) return
  if (next !== undefined) return setCursor(next)
  if (e.repeat) return
  kit.unlock()
  if (key === 'escape' || (key === 'backspace' && drag?.path.length === 1)) {
    stopHint()
    if (drag) cancelChain()
    announce('Selection canceled')
    return
  }
  if (key === 'p' && !clock.hidden) return pause()
  if (!drag) {
    if (key === 'h') return $('#hint').click()
    if (key === 'u') return $('#undo').click()
    if (key === ' ' || key === 'enter') {
      startChain(cursor, { keyboard: true })
      if (drag) announce(tileText(state, cursor, drag.path))
    }
    return
  }
  if (key === 'enter') {
    tick()
    if (!drag) return
    const path = drag.path
    if (!preview(state, path)) {
      kit.play('back')
      announce('Incomplete path')
      return
    }
    drag = null
    complete(path)
  } else if (key === ' ' || key === 'backspace') {
    if (key === 'backspace') setCursor(drag.path.at(-2), false)
    if (!link(drag, cursor)) {
      kit.play('back')
      announce('Cannot link. ' + tileText(state, cursor, drag.path))
      return
    }
    const hit = refreshChain(drag)
    announce(tileText(state, cursor, drag.path) + '. ' + pathText(drag.path, hit))
  }
}
document.body.style.setProperty('--controls', 'url(' + $('#controls').src + ')')
Promise.all(
  [...sheets(), ...document.querySelectorAll('#lands img, #decor img, #controls')].map((sheet) =>
    sheet.decode(),
  ),
).then(
  () => {
    if (!draw) {
      popup(
        'WebGL 2 unavailable',
        '<p>Turn on graphics acceleration or use a browser with WebGL 2.</p>',
        [['Reload', () => location.reload()]],
        false,
      )
      return
    }
    icons = objectiveIcons()
    render()
    animate(
      330,
      (t) => draw(state, { intro: t }),
      () => outcome(false),
    )
  },
  () => popup('Could not load the artwork', '', [['Reload', () => location.reload()]], false),
)
