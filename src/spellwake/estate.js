import { glyph } from './navigation.js'
import {
  finishes,
  redecorate,
  gardenStyles,
  gardenStyle,
  recolor,
  plots,
  land,
  rooms,
  slots,
  cats,
  treasures,
  owner,
  roomCost,
  place,
  unlock,
  towerOf,
  findTreasure,
} from './manor.js'
import { icon } from './interior.js'
import { dollhouse } from './dollhouse.js'
import { towers } from './game.js'

export const keyIcon =
  '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="7.5" cy="7.5" r="5"/><path d="M11 11l10 10m-2-2 3-3m-7-1 2-2"/></svg>'
const padlock = '<i class="padlock" aria-hidden="true"></i>'
const picture = (id) => '<img src="' + icon(id) + '" alt="">'

export function estate(home, save, play, seek) {
  const el = document.createElement('dialog')
  el.id = 'estate'
  el.setAttribute('aria-labelledby', 'estate-title')
  document.body.append(el)
  const get = (selector) => el.querySelector(selector)
  el.innerHTML =
    '<div class="night"></div><div class="estate-head"></div><div id="tour"><canvas aria-label="Drag to turn. Pinch to zoom."></canvas><div class="signs"></div></div><div class="lens"><button aria-label="Zoom out">' +
    glyph('minus') +
    '</button><button aria-label="Reset view"><svg viewBox="0 0 24 24"><path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/><circle cx="12" cy="12" r="3"/></svg></button><button aria-label="Zoom in">' +
    glyph('plus') +
    '</button><button aria-label="Hide controls" class="expand"><svg viewBox="0 0 24 24"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg></button></div><button class="collapse" aria-label="Show controls"><svg viewBox="0 0 24 24"><path d="M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3"/></svg></button><div class="panel"></div>'
  document.body.style.setProperty(
    '--keepsakes',
    'url(' + document.getElementById('keepsakes').src + ')',
  )
  const panel = get('.panel')
  const tour = get('#tour')
  get('.night').style.backgroundImage = 'url(' + document.querySelector('#valley').src + ')'
  const labels = get('.signs')
  let area = 0,
    fromMap = false
  let focus = null,
    world,
    roomIndex = null,
    editing = false
  function action(kind, n) {
    if (el.classList.contains('inspect') && kind === 'slot') {
      play('piece')
      return
    }
    if (kind === 'lock') {
      play('piece')
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
        get('.unlock')?.animate(
          [{ transform: 'scale(1)' }, { transform: 'scale(1.075)' }, { transform: 'scale(1)' }],
          { duration: 330 },
        )
      return
    }
    if (kind === 'charm') {
      play('enchant')
      return
    }
    if (kind === 'cat') {
      play('purr')
      return
    }
    play(kind === 'room' ? 'room' : 'piece')
    if (kind === 'room') explore(n)
    if (kind === 'slot') visit(roomIndex, n)
  }
  const cues = {
    '.return': 'leave',
    '.game': 'leave',
    '.garden': 'grounds',
    '.style': 'swatch',
    '.decorate': 'decorate',
    '.furnish': 'enchant',
    '.grow': 'depart',
    '.remove': 'piece',
    '.done': 'leave',
    '.cancel-style': 'leave',
  }
  function click(selector, fn, sound = cues[selector] ?? (roomIndex === 4 ? 'grounds' : 'room')) {
    get(selector).onclick = () => {
      const focused = get(selector).matches(':focus-visible')
      play(sound)
      fn()
      if (focused && el.open && get(selector)?.matches(':enabled')) get(selector).focus()
    }
  }
  el.querySelectorAll('.lens button:not(.expand)').forEach(
    (b, i) => (b.onclick = () => world.zoom([0.67, 0, 1.5][i])),
  )
  click('.expand', () => {
    el.classList.add('inspect')
    get('.collapse').focus()
  })
  click('.collapse', () => {
    el.classList.remove('inspect')
    get('.expand').focus()
  })
  el.onkeydown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const { key } = event
    const direction = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[key]
    if (direction) world.adjust(...direction)
    else if (['+', '=', '-', '0'].includes(key))
      world.zoom(key === '0' ? 0 : key === '-' ? 1 / 1.5 : 1.5)
    else if (key === 'PageUp' || key === 'PageDown') {
      if (el.classList.contains('inspect')) return
      const arrow = get(key === 'PageUp' ? '.prev' : '.next')
      if (!arrow) return
      arrow.click()
    } else return
    event.preventDefault()
  }
  function close() {
    world.stop()
    el.close()
  }
  el.onclose = () => {
    if (!el.open) world.stop()
  }
  el.oncancel = (e) => {
    e.preventDefault()
    back()
  }
  function back() {
    if (el.classList.contains('inspect')) {
      el.classList.remove('inspect')
      get('.expand').focus()
    } else if (fromMap) close()
    else if (editing) explore(roomIndex)
    else if (roomIndex !== null) browse()
    else close()
  }
  function header(i, edit = false) {
    el.classList.remove('inspect')
    roomIndex = i
    editing = edit
    const name = i === 4 ? plots[area].name : (rooms[i] ?? 'Starfall Manor')
    get('.estate-head').innerHTML =
      '<button class="return" aria-label="' +
      (fromMap ? 'Back to map' : edit ? 'Explore room' : i === null ? 'Back to game' : 'Manor') +
      '">' +
      glyph('back') +
      '</button><h2 id="estate-title" tabindex="-1" autofocus>' +
      name +
      '</h2><b aria-label="' +
      home.keys +
      (home.keys === 1 ? ' key' : ' keys') +
      '"><i class="key" aria-hidden="true"></i>' +
      home.keys +
      '</b>'
    click('.return', back)
    labels.replaceChildren()
    panel.classList.toggle('editing', edit)
    panel.scrollTop = 0
  }
  function show(preview, effect) {
    if (!el.open) {
      el.showModal()
      world ??= dollhouse(tour, home, action)
    }
    world.change(roomIndex, editing, preview, effect)
    get('#estate-title').focus({ preventScroll: true })
  }
  function browse() {
    header(null)
    const cost = roomCost(home)
    labels.innerHTML = rooms
      .map(
        (name, i) =>
          '<button data-room="' +
          i +
          '"><span>' +
          name +
          (home.rooms[i] ? '' : keyIcon + cost) +
          '</span></button>',
      )
      .join('')
    rooms.forEach((name, i) => {
      const selector = '[data-room="' + i + '"]'
      const detail = home.rooms[i]
        ? home.rooms[i].filter((v) => v !== null).length + ' of 4 furnished'
        : 'Locked, ' + cost + (cost === 1 ? ' key' : ' keys')
      get(selector).setAttribute('aria-label', name + ', ' + detail)
      click(selector, () => explore(i))
    })
    panel.innerHTML =
      '<div class="inventory">' +
      (cost - 1) +
      ' / 4 rooms <i>✦</i> ' +
      home.items.length +
      ' / ' +
      treasures.length +
      ' treasures</div>' +
      (cost <= rooms.length && home.keys < cost
        ? '<div class="earn">' + keyIcon + ' Win a tower to earn a key</div>'
        : '') +
      '<div class="actions pair"><button class="garden">Grounds · ' +
      home.grounds.length +
      '/95</button><button class="game">Back to game</button></div>'
    click('.game', close)
    click('.garden', () => {
      const last = home.grounds.at(-1)
      area =
        last === undefined
          ? 0
          : plots.findIndex((p) => last >= p.start && last < p.start + p.items.length)
      garden()
    })
    show()
  }
  function garden(reveal = false, id, selected, full = false) {
    header(4)
    const plot = plots[area]
    const { items, wins } = land(home, area)
    const count = items.length
    const next = plot.items.findIndex((_, k) => !wins.includes(plot.start + k))
    const preview = id !== undefined && !items.includes(id)
    const target =
      selected !== undefined && preview ? selected : plot.start + (area && preview ? id : next)
    const name = plot.items[id ?? items.at(-1)]
    const prize = plot.items[area && preview ? id : area ? next : count]
    panel.innerHTML = `<div class="plot-select"><button class="prev" aria-label="Previous grounds">${glyph('back')}</button><b>${full ? 'Full preview' : preview ? 'Preview · ' + name : count + ' / ' + plot.items.length + (name ? ' · ' + name : '')}</b><button class="next" aria-label="Next grounds">${glyph('next')}</button></div>
    <div class="actions pair"><button class="grow">${next < 0 ? (fromMap ? 'Return to map' : 'Back to game') : preview ? 'Play level ' + (target + 1) : 'Earn ' + prize}</button>
    <button class="style">${fromMap ? (next < 0 ? 'Map' : full ? 'One reward' : 'Full preview') : full || preview ? 'My grounds' : count ? gardenStyles[gardenStyle(home, area)] + ' ↻' : 'Full preview'}</button></div>`
    if (!fromMap && !full && !preview && count) {
      const style = gardenStyle(home, area)
      get('.style').setAttribute(
        'aria-label',
        gardenStyles[style] + '. Switch to ' + gardenStyles[(style + 1) % gardenStyles.length],
      )
    }
    if (fromMap && next < 0) {
      get('.style').hidden = true
      get('.grow').style.gridColumn = '1 / -1'
    }
    const switchPlot = (dir) => {
      area = (area + dir + plots.length) % plots.length
      const other = land(home, area)
      const missing = plots[area].items.findIndex((_, i) => !other.items.includes(i))
      garden(false, fromMap && missing >= 0 ? missing : undefined, undefined, !fromMap && full)
    }
    click('.prev', () => switchPlot(-1))
    click('.next', () => switchPlot(1))
    click('.grow', () => {
      close()
      if (next >= 0) seek(target)
    })
    click('.style', () => {
      if (fromMap) {
        if (next < 0) return close()
        return garden(false, id, selected, !full)
      }
      if (full || preview) return garden()
      if (!count) return garden(false, undefined, undefined, true)
      recolor(home, area)
      save()
      garden()
    })
    show({ area, id, full }, reveal ? 'grow' : null)
  }
  function explore(i, effect, preview = false) {
    header(i)
    const room = home.rooms[i],
      cost = roomCost(home)
    const main = room
      ? '<button class="decorate">Decorate</button>'
      : '<button class="unlock" ' +
        (home.keys < cost ? 'disabled' : '') +
        '>Unlock for ' +
        cost +
        (cost === 1 ? ' key' : ' keys') +
        '</button>'
    panel.innerHTML =
      '<div class="resident">' +
      (room
        ? home.cats.includes(i)
          ? '<button class="companion">' +
            picture(-i - 1) +
            (home.pet === i ? 'Pet ' + cats[i] : 'Bring ' + cats[i]) +
            '</button>'
          : picture(-i - 1) +
            'Furnish all 4 spots for ' +
            cats[i] +
            ' · ' +
            room.filter((v) => v !== null).length +
            '/4'
        : '<button class="furnish">' +
          (preview ? 'Exit preview' : 'Preview furnished room') +
          '</button>') +
      '</div><div class="actions wander">' +
      main +
      '<button class="prev" aria-label="Previous room">' +
      glyph('back') +
      '</button><button class="next" aria-label="Next room">' +
      glyph('next') +
      '</button></div>'
    click('.prev', () => explore((i + 3) % 4))
    click('.next', () => explore((i + 1) % 4))
    if (room) {
      click('.decorate', () => visit(i))
      if (home.cats.includes(i))
        click(
          '.companion',
          () => {
            home.pet = i
            save()
            world.pet()
            explore(i)
          },
          'purr',
        )
    } else {
      click('.furnish', () => explore(i, null, !preview))
      click(
        '.unlock',
        () => {
          if (!unlock(home, i)) return
          save()
          explore(i, 'unlock')
        },
        'unlock',
      )
    }
    const set = [0, 2, 3, 4][i]
    show(preview ? slots.map((_, slot) => set * 4 + slot) : null, effect)
  }
  function tabs(room, slot) {
    return (
      '<div class="places" role="group" aria-label="Room decoration">' +
      [...slots, 'Style']
        .map(
          (s, k) =>
            '<button data-slot="' +
            k +
            '" aria-pressed="' +
            (slot === k) +
            '">' +
            s +
            (k < 4 && room[k] !== null ? ' ✓' : '') +
            '</button>',
        )
        .join('') +
      '</div>'
    )
  }
  function selectSlot(i) {
    for (const [k, b] of panel.querySelectorAll('[data-slot]').entries()) {
      b.onclick = () => {
        play('decorate')
        focus = null
        if (k === 4) design(i)
        else visit(i, k)
        get('[data-slot="' + k + '"]').focus({ preventScroll: true })
      }
    }
  }
  function design(i) {
    header(i, true)
    const choices = finishes(home, i)
    const names = [
      ['Crimson oak', 'Ivy', 'Constellations', 'Brick'],
      ['Parquet', 'Terracotta', 'Sapphire marble', 'Honey oak'],
    ]
    panel.innerHTML =
      tabs(home.rooms[i], 4) +
      names
        .map(
          (row, k) =>
            '<div class="samples" role="group" aria-label="' +
            (k ? 'Floor' : 'Walls') +
            '"><b>' +
            (k ? 'Floor' : 'Walls') +
            '</b>' +
            row
              .map(
                (name, j) =>
                  '<button aria-label="' +
                  name +
                  '" aria-pressed="' +
                  (j === choices[k]) +
                  '" style="background-position:' +
                  (j * 100) / 3 +
                  '% ' +
                  (k * 100) / 3 +
                  '%"></button>',
              )
              .join('') +
            '</div>',
        )
        .join('') +
      '<div class="actions pair"><button class="save-style">Save</button><button class="cancel-style">Cancel</button></div>'
    panel.style.setProperty('--materials', 'url(' + document.getElementById('materials').src + ')')
    selectSlot(i)
    for (const [k, row] of panel.querySelectorAll('.samples').entries()) {
      const buttons = row.querySelectorAll('button')
      for (const [j, button] of buttons.entries())
        button.onclick = () => {
          play('swatch')
          choices[k] = j
          for (const b of buttons) b.setAttribute('aria-pressed', b === button)
          world.change(i, true, { finishes: choices })
        }
    }
    click(
      '.save-style',
      () => {
        redecorate(home, i, choices)
        save()
        explore(i)
      },
      'place',
    )
    click('.cancel-style', () => explore(i))
    show({ finishes: choices })
  }
  function visit(i, slot = null, selected = null, effect) {
    header(i, true)
    const room = home.rooms[i]
    const pet = home.cats.includes(i)
    const pending = home.items.includes(focus) ? focus : null
    const first = pending ?? home.items.find((id) => owner(home, id) < 0 && room[id % 4] === null)
    slot ??= first != null ? first % 4 : Math.max(0, room.indexOf(null))
    const choices = towers.slice(0, 5).map((_, t) => 4 * t + slot)
    const id =
      selected ??
      (pending !== null && pending % 4 === slot ? pending : null) ??
      room[slot] ??
      choices.find((n) => home.items.includes(n) && owner(home, n) < 0) ??
      choices.find((n) => home.items.includes(n)) ??
      choices[0]
    const own = home.items.includes(id),
      prior = owner(home, id)
    const preview = room.slice()
    if (id !== -1) preview[slot] = id
    const equipped = prior === i
    const next = room.indexOf(null)
    const action =
      id === -1
        ? ''
        : !own
          ? 'Find in ' + towers[towerOf(id)].name + ' Tower'
          : equipped
            ? next === -1
              ? 'Back to manor'
              : 'Choose ' + slots[next].toLowerCase()
            : prior >= 0
              ? 'Move from ' + rooms[prior]
              : 'Place'
    panel.innerHTML =
      '<div class="resident">' +
      (pet
        ? '<button class="companion" ' +
          (home.pet === i ? 'disabled' : '') +
          '>' +
          picture(-i - 1) +
          (home.pet === i ? cats[i] + ' is with you' : 'Bring ' + cats[i]) +
          '</button>'
        : picture(-i - 1) +
          'Furnish all 4 spots for ' +
          cats[i] +
          ' · ' +
          room.filter((v) => v !== null).length +
          '/4') +
      '</div>' +
      tabs(room, slot) +
      '<div class="pieces" role="group" aria-label="' +
      slots[slot] +
      ' designs">' +
      choices
        .map(
          (n) =>
            '<button data-piece="' +
            n +
            '" aria-label="' +
            treasures[n] +
            (!home.items.includes(n)
              ? ' · Locked'
              : owner(home, n) >= 0
                ? ' · ' + rooms[owner(home, n)]
                : ' · Available') +
            '" aria-pressed="' +
            (id === n) +
            '">' +
            picture(n) +
            (!home.items.includes(n) ? padlock : owner(home, n) === i ? '<b>✓</b>' : '') +
            '</button>',
        )
        .join('') +
      '</div>' +
      '<div class="piece-name" role="status">' +
      (id === -1 ? 'Select a design' : treasures[id] + (equipped ? ' · Placed' : ' · Preview')) +
      '</div>' +
      '<div class="actions">' +
      (id !== -1 ? '<button class="apply">' + action + '</button>' : '') +
      '<div class="edit-actions">' +
      (equipped ? '<button class="remove">Remove</button>' : '') +
      '<button class="done">Done</button></div></div>'
    show(preview, effect)
    selectSlot(i)
    choices.forEach((n) => click('[data-piece="' + n + '"]', () => visit(i, slot, n), 'piece'))
    if (pet)
      click(
        '.companion',
        () => {
          home.pet = i
          save()
          visit(i, slot, id)
        },
        'purr',
      )
    if (equipped)
      click('.remove', () => {
        focus = null
        place(home, i, id)
        save()
        visit(i, slot, -1)
      })
    if (id !== -1)
      click(
        '.apply',
        () => {
          if (equipped) {
            focus = null
            if (next === -1) browse()
            else visit(i, next)
            return
          }
          if (!own) {
            if (findTreasure(home, id, i)) {
              save()
              close()
              seek(towerOf(id))
            }
            return
          }
          focus = null
          place(home, i, id)
          save()
          visit(i, slot, id, { slot, cat: !pet && home.cats.includes(i) })
        },
        own && !equipped
          ? !pet && room.filter((n) => n !== null).length === 3 && room[slot] === null
            ? 'welcome'
            : 'place'
          : 'piece',
      )
    click('.done', () => explore(i))
  }
  return (id, room, plot = 0, preview, selected) => {
    area = Math.max(plot, 0)
    fromMap = preview !== undefined
    focus = id
    if (room === 4) garden(!fromMap, preview, selected)
    else if (home.rooms[room]) visit(room)
    else browse()
  }
}
