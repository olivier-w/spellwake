import { emblem } from './insignia.js'
import { glyph } from './navigation.js'
import { towers } from './game.js'
import { chapters } from './campaign.js'
import { names } from './relics.js'
import { cabinet } from './cabinet.js'
import { rooms, treasures } from './manor.js'
import { thumbnail } from './sky.js'
import { ink } from './trail.js'
import { strengths } from './haptics.js'
import { spellGuide } from './trials.js'
import { drawWalk } from './walk-board.js'
import { guide, bookmarks } from './book-art.js'
import { charmGuide } from './charm-guide.js'
import { lesson } from './lesson.js'

function link(page, icon, label, value = '') {
  return `<button class="book-link" data-page="${page}">${icon}${label}<span>${value}</span>${glyph('next')}</button>`
}
function keys(rows) {
  return (
    '<dl class="book-keys">' +
    rows.map(([action, key]) => '<dt>' + action + '</dt><dd><kbd>' + key + '</kbd></dd>').join('') +
    '</dl>'
  )
}
function scores(rows) {
  return (
    '<dl class="book-scores">' +
    rows
      .map(
        ([label, n, total]) =>
          `<div><dt>${label}</dt><dd>${n} / ${total}</dd><span aria-hidden="true"><i style="transform:scaleX(${n / total})"></i></span></div>`,
      )
      .join('') +
    '</dl>'
  )
}
const trailNames = ['Gold', ...chapters]
function trailLink(home) {
  const id = home.ink ?? -1
  return link(
    'colors',
    '<i class="book-dye" style="--tone:' + ink(id) + '"></i>',
    'Trail color',
    trailNames[id + 1],
  )
}

export function pages(game, nav) {
  const { state, manor, medals, night, goal, save } = game
  const { tap, leave, map, animate } = nav
  const t = towers[state.tower]
  const chapter = Math.floor(state.tower / 5)
  const stars = (i) => medals.slice(i * 5, i * 5 + 5).filter((n) => n === 2).length
  const lit = medals.filter(Boolean).length
  const cat = t.mode === 'cat'

  function page(title, mount) {
    return {
      title,
      render(root) {
        const scroll = document.createElement('div')
        scroll.className = 'book-scroll'
        root.append(scroll)
        return mount(scroll, root)
      },
    }
  }
  function foot(root, content) {
    const bar = document.createElement('div')
    bar.className = 'book-foot'
    bar.innerHTML = content
    root.append(bar)
    return bar
  }
  function mapRow() {
    return `<button class="book-link book-map"><canvas aria-hidden="true"></canvas>Tower map<span>${chapters[chapter]}</span>${glyph('next')}</button>`
  }
  function bindMap(box) {
    const button = box.querySelector('.book-map')
    thumbnail(button.querySelector('canvas'), chapter)
    button.onclick = () => map()
  }
  function home(box, root) {
    box.innerHTML = `<button class="book-cover" data-page="help">
      ${guide}
      <span class="level-stamp">Level ${state.tower + 1} · ${t.name}${game.time ? ' · ' + game.time : ''}</span>
      <strong>${cat ? 'Guide the cat home' : goal}</strong>
      <span class="read">How to play ${glyph('next')}</span>
    </button>
    ${bookmarks(chapter)}
    <div class="book-list">
      ${mapRow()}
      ${link('progress', emblem('medal'), 'Progress', lit + ' / ' + towers.length)}
    </div>`
    bindMap(box)
    const bar = foot(
      root,
      `<button data-page="restart" class="book-restart">${emblem('restart')}Restart</button>
      <button class="book-primary">${emblem('play')}${game.resume || state.turn ? 'Resume' : 'Play'}</button>`,
    )
    bar.lastElementChild.onclick = () => leave('resume', game.resume)
    animate(
      box.querySelector('.reader'),
      [
        { transform: 'translateY(22%) rotate(8deg)' },
        { transform: 'translateY(-4%) rotate(-3deg)', offset: 0.68 },
        { transform: 'none' },
      ],
      380,
    )
  }
  function help(box, root) {
    const boxes = state.boxes?.some((b) => b === 1 || b === 2)
    box.innerHTML = `<div class="book-rule"><h3>${goal}</h3>
      <p>${t.rule}</p></div>
      <div class="book-example"></div>
      ${cat ? '' : `<p>After ${t.mode === 'duet' ? '2' : '3'} matches, you can switch symbols. You can also link diagonally.</p>`}
      ${boxes ? '<p>Clear tiles beside a crate to free its charm. Hit a chained crate twice.</p>' : ''}
      <div class="book-star">${emblem('star')}${t.quest}${state.star ? emblem('check') : ''}</div>`
    const bar = foot(root, `<button class="book-primary">${emblem('hint')}Show a hint</button>`)
    bar.firstElementChild.onclick = () => leave('hint', game.hint)
    const example = box.querySelector('.book-example')
    if (!cat) return lesson(example, state, tap)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 700
    canvas.className = 'book-cat'
    canvas.setAttribute('aria-hidden', 'true')
    example.append(canvas)
    const context = canvas.getContext('2d')
    context.scale(0.7, 0.7)
    drawWalk(context, t, state, { path: [], shake: [], recoil: 0, remove: 0, intro: 1 })
  }
  function charms(box) {
    box.innerHTML = `<p>Link ${state.tower === 2 ? 5 : 6} tiles to earn a charm. Link its tile to use it.</p><div></div>`
    charmGuide(box.lastElementChild, state, () => tap('inspect'))
  }
  function spells(box) {
    box.innerHTML = `<p>Link four or more matching tiles to cast a shape spell.</p>
      <div class="spells">${spellGuide()}</div>
      <div class="book-charge">${emblem('hint')}<p>${state.charged ? 'Your spell is charged.' : 'Link 7 tiles to charge your next spell.'} It clears every copy of the first symbol you link.</p></div>
      <div class="book-list">${trailLink(manor)}</div>`
  }
  function colors(box) {
    const current = manor.ink ?? -1
    const swatches = trailNames
      .map((name, i) => {
        const id = i - 1
        const locked = id >= 0 && !manor.inks.includes(id)
        const label = name + (locked ? ', ' + stars(id) + ' of 3 stars' : '')
        return `<button style="--tone:${ink(id)}" data-ink="${id}" aria-pressed="${current === id}" aria-label="${label}" title="${label}" ${locked ? 'disabled' : ''}><span>${locked ? emblem('lock') : current === id ? emblem('check') : i || '✦'}</span></button>`
      })
      .join('')
    box.innerHTML = `<div class="trail-preview" style="--tone:${ink(current)}">
      <svg aria-hidden="true" viewBox="0 0 220 60"><path d="M8 35C60 -28 150 93 212 23"/><path d="M8 35C60 -28 150 93 212 23"/><circle cx="8" cy="35" r="6"/><circle cx="212" cy="23" r="6"/></svg>
      <strong aria-live="polite">${trailNames[current + 1]}</strong></div>
      <div class="book-inks">${swatches}</div>
      <p>Earn 3 gold stars in a chapter to unlock its trail color.</p>`
    for (const b of box.querySelectorAll('[data-ink]'))
      b.onclick = () => {
        const selected = box.querySelector('[aria-pressed=true]')
        if (selected === b) return
        selected.setAttribute('aria-pressed', false)
        selected.firstElementChild.textContent = Number(selected.dataset.ink) + 1 || '✦'
        b.setAttribute('aria-pressed', true)
        b.firstElementChild.innerHTML = emblem('check')
        manor.ink = Number(b.dataset.ink)
        box.querySelector('strong').textContent = trailNames[manor.ink + 1]
        const preview = box.querySelector('.trail-preview')
        preview.style.setProperty('--tone', ink(manor.ink))
        animate(
          preview.querySelector('svg'),
          [{ transform: 'scale(.92)' }, { transform: 'none' }],
          190,
        )
        tap('ink')
        save()
      }
  }
  function progress(box) {
    const guardians = towers.flatMap((t, i) => (t.boss ? [i] : []))
    const completed = chapters.filter(
      (_, i) => medals.slice(i * 5, i * 5 + 5).filter(Boolean).length === 5,
    ).length
    box.innerHTML = `<h3>Night ${night}</h3>${scores([
      ['Towers lit', lit, towers.length],
      ['Gold stars', medals.filter((n) => n === 2).length, towers.length],
      ['Chapters complete', completed, chapters.length],
      ['Guardians defeated', guardians.filter((i) => medals[i]).length, guardians.length],
      ['Stars in chapter ' + (chapter + 1), stars(chapter), 5],
    ])}
    <h3>Collection</h3>${scores([
      ['Trail colors', manor.inks.length, chapters.length],
      ['Relics', manor.relics.length, names.length],
      ['Treasures', manor.items.length, treasures.length],
      ['Cats', manor.cats.length, rooms.length],
      ['Grounds', manor.grounds.length, towers.length - 5],
    ])}<div class="book-list">${mapRow()}</div>`
    bindMap(box)
    for (const bar of box.querySelectorAll('dd + span i'))
      animate(bar, [{ transform: 'scaleX(0)' }, { transform: bar.style.transform }], 265)
  }
  function settings(box) {
    const haptics = game.setStrength
      ? `<fieldset class="book-haptics"><legend>Haptics</legend>
      ${strengths.map((level) => `<button aria-pressed="${level === game.strength}">${level}</button>`).join('')}</fieldset>`
      : ''
    box.innerHTML = `<div class="book-list">
      <button class="book-link sound-option" role="switch" aria-checked="${game.sound}">${emblem('sound')}Sound<span></span></button>
      ${trailLink(manor)}
      ${link('keyboard', emblem('keys'), 'Keyboard')}
    </div>${haptics}`
    const sound = box.querySelector('.sound-option')
    sound.onclick = () => {
      game.sound = game.toggleSound()
      sound.setAttribute('aria-checked', game.sound)
    }
    const buttons = box.querySelectorAll('.book-haptics button')
    for (const button of buttons)
      button.onclick = () => {
        game.strength = button.textContent
        game.setStrength(game.strength)
        for (const item of buttons) item.setAttribute('aria-pressed', item === button)
      }
  }
  function keyboard(box, root) {
    box.innerHTML = `<h3>Board</h3>${keys([
      ['Move', 'Arrows'],
      ['Select tile', 'Space'],
      ['Cast', 'Enter'],
      ['Remove last tile', 'Backspace'],
      ['Cancel path', 'Esc'],
      ['Hint', 'H'],
      ['Undo cast', 'U'],
      ['Start or pause timer', 'P'],
    ])}<h3>Tower map</h3>${keys([
      ['Level in chapter', '1–5'],
      ['Change level', '↑ ↓'],
      ['Change chapter', '← →'],
      ['First or last level', 'Home / End'],
    ])}<h3>Manor</h3>${keys([
      ['Turn or pan', 'Arrows'],
      ['Zoom', '+ / −'],
      ['Reset view', '0'],
      ['Room or grounds', 'PgUp / PgDn'],
    ])}`
    foot(root, '<button class="book-primary">Back to board</button>').firstElementChild.onclick =
      () => leave('resume', game.focusBoard)
  }
  function restart(box, root) {
    box.innerHTML = `<div class="book-warning">${emblem('restart')}
      <p>This resets your progress on level ${state.tower + 1}. You keep your collection and all other levels.</p></div>`
    const bar = foot(
      root,
      '<button class="book-primary">Keep playing</button><button class="book-danger">Restart level</button>',
    )
    bar.firstElementChild.onclick = () => leave('resume', game.resume)
    bar.lastElementChild.onclick = () => leave('rewind', game.restart)
  }
  return {
    home: page(game.paused ? 'Paused' : 'Spellbook', home),
    help: page('How to play', help),
    charms: page('Charms', charms),
    spells: page('Shape spells', spells),
    relics: page('Relics', (box) => cabinet(box, manor.relics, chapter, nav)),
    progress: page('Progress', progress),
    colors: page('Trail color', colors),
    settings: page('Settings', settings),
    keyboard: page('Keyboard', keyboard),
    restart: page('Restart ' + t.name + '?', restart),
  }
}
