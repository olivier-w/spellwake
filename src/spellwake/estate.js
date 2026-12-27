import {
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
import { icon, interior, rooftop } from './interior.js'
import { towers } from './game.js'

export const keyIcon =
  '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="7.5" cy="7.5" r="5"/><path d="M11 11l10 10m-2-2 3-3m-7-1 2-2"/></svg>'
const padlock =
  '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2"/></svg>'
const picture = (id) => '<img src="' + icon(id) + '" alt="">'
export function prize(loot) {
  return (
    '<div class="prize">' +
    (loot.key ? '<strong>' + keyIcon + ' +1</strong>' : '') +
    (loot.item !== null ? picture(loot.item) + '<b>' + treasures[loot.item] + '</b>' : '') +
    '</div>'
  )
}

export function estate(home, save, play, seek) {
  const el = document.createElement('dialog')
  el.id = 'estate'
  el.setAttribute('aria-labelledby', 'estate-title')
  document.body.append(el)
  const get = (selector) => el.querySelector(selector)
  let focus = null
  function click(selector, fn, sound = 'tap') {
    get(selector).onclick = () => {
      play(sound)
      fn()
    }
  }
  function header(name, back) {
    return (
      '<div class="estate-head">' +
      (back ? '<button class="return" aria-label="Manor">‹</button>' : '') +
      '<h2 id="estate-title" tabindex="-1" autofocus>' +
      name +
      '</h2><b aria-label="' +
      home.keys +
      ' keys">' +
      keyIcon +
      home.keys +
      '</b></div>'
    )
  }
  function show() {
    if (!el.open) el.showModal()
    el.scrollTop = 0
    get('#estate-title').focus({ preventScroll: true })
  }
  function close() {
    el.close()
  }
  function browse() {
    const cost = roomCost(home)
    el.innerHTML =
      header('Starfall Manor') +
      '<canvas class="roof"></canvas><div class="house">' +
      rooms
        .map((name, i) => {
          const room = home.rooms[i]
          return (
            '<button data-room="' +
            i +
            '" class="' +
            (room ? 'open' : 'shut') +
            '"><canvas width="480"></canvas><span>' +
            name +
            '</span>' +
            (room ? '' : '<b>' + keyIcon + cost + '</b>') +
            '</button>'
          )
        })
        .join('') +
      '</div><div class="inventory">' +
      (cost - 1) +
      ' / 4 rooms <i>✦</i> ' +
      home.items.length +
      ' / ' +
      treasures.length +
      ' treasures</div>' +
      (cost <= rooms.length && home.keys < cost
        ? '<div class="earn">' + keyIcon + ' Win a tower to earn a key</div>'
        : '') +
      '<div class="actions"><button>Back to game</button></div>'
    rooftop(get('.roof'))
    rooms.forEach((_, i) => {
      const selector = '[data-room="' + i + '"]'
      interior(get(selector + ' canvas'), i, home.rooms[i], home.cats.includes(i))
      click(selector, () => visit(i))
    })
    click('.actions button', close)
    show()
  }
  function visit(i, slot = null, selected = null, arrived = false) {
    const room = home.rooms[i],
      name = rooms[i],
      cost = roomCost(home)
    const title = header(name, true)
    const view = '<div class="room-view"><canvas width="960" aria-label="' + name + '"></canvas></div>'
    if (!room) {
      el.innerHTML =
        title +
        view +
        '<div class="actions"><button class="unlock" ' +
        (home.keys < cost ? 'disabled' : '') +
        '>Unlock for ' +
        cost +
        (cost === 1 ? ' key' : ' keys') +
        '</button><button class="done">Back to game</button></div>'
      interior(get('.room-view canvas'), i, null)
      click(
        '.unlock',
        () => {
          if (!unlock(home, i)) return
          save()
          visit(i, null, null, true)
        },
        'win',
      )
    } else {
      const pet = home.cats.includes(i)
      const pending = home.items.includes(focus) ? focus : null
      const first = pending ?? home.items.find((id) => owner(home, id) < 0 && room[id % 4] === null)
      slot ??= first != null ? first % 4 : Math.max(0, room.indexOf(null))
      const choices = towers.map((_, t) => 4 * t + slot)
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
      el.innerHTML =
        title +
        view +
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
        '<div class="places">' +
        slots
          .map(
            (s, k) =>
              '<button data-slot="' +
              k +
              '" aria-pressed="' +
              (slot === k) +
              '">' +
              s +
              (room[k] !== null ? ' ✓' : '') +
              '</button>',
          )
          .join('') +
        '</div>' +
        '<div class="pieces">' +
        choices
          .map(
            (n) =>
              '<button data-piece="' +
              n +
              '" aria-label="' +
              treasures[n] +
              '" aria-pressed="' +
              (id === n) +
              '">' +
              picture(n) +
              (!home.items.includes(n) ? padlock : owner(home, n) === i ? '<b>✓</b>' : '') +
              '</button>',
          )
          .join('') +
        '</div>' +
        '<div class="piece-name">' +
        (id === -1 ? 'Select a design' : treasures[id] + (equipped ? ' · Placed' : ' · Preview')) +
        '</div>' +
        '<div class="actions">' +
        (id !== -1 ? '<button class="apply">' + action + '</button>' : '') +
        '<div class="edit-actions">' +
        (equipped ? '<button class="remove">Remove</button>' : '') +
        '<button class="done">Done</button></div></div>'
      interior(get('.room-view canvas'), i, preview, pet)
      slots.forEach((_, k) =>
        click('[data-slot="' + k + '"]', () => {
          focus = null
          visit(i, k)
        }),
      )
      choices.forEach((n) => click('[data-piece="' + n + '"]', () => visit(i, slot, n)))
      if (pet)
        click(
          '.companion',
          () => {
            home.pet = i
            save()
            visit(i, slot, id, true)
          },
          'cast',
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
            visit(i, slot, id, !equipped)
          },
          own && !equipped
            ? !pet && room.filter((n) => n !== null).length === 3 && room[slot] === null
              ? 'win'
              : 'cast'
            : 'tap',
        )
    }
    click('.return', browse)
    click('.done', close)
    show()
    if (arrived) get('.room-view').classList.add('arrived')
  }
  return (id, room) => {
    focus = id
    if (home.rooms[room]) visit(room)
    else browse()
  }
}
