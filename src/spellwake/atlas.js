import { glyph } from './navigation.js'
import { thumbnail } from './sky.js'
import { landscape, locations, position } from './landscape-map.js'
import { chapters } from './campaign.js'
import { atlasColors } from './journey.js'
import { towers, status } from './game.js'
import { unlockInfo, plots, nextItem, treasures } from './manor.js'
import { icon } from './interior.js'
import { souvenir } from './outdoors.js'

const reduce = matchMedia('(prefers-reduced-motion: reduce)')
function clock(ms) {
  const seconds = Math.ceil(ms / 1000)
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
}
export function atlas(home, tap, manor) {
  const el = document.createElement('dialog')
  el.id = 'atlas'
  el.style.setProperty('--gems', `url(${document.querySelector('#waypoints').src})`)
  el.setAttribute('aria-label', 'World map')
  document.body.append(el)
  const $ = (q) => el.querySelector(q)
  el.innerHTML = `<div class="globe">
 <canvas class="terrain"></canvas><canvas class="ribbon"></canvas><canvas class="weather"></canvas>
 <div class="route"></div>
 <nav><button class="seal" id="leave" aria-label="Close map">${glyph('close')}</button>
 <button id="regions" aria-expanded="false" aria-controls="chapters" aria-label="All chapters"><small></small><strong></strong></button>
 <button class="seal" id="locate" aria-label="Current level"><i class="emblem" style="--col:0;--row:3" aria-hidden="true"></i></button></nav>
 <button class="seal" id="earlier" aria-label="Previous chapter">${glyph('back')}</button><button class="seal" id="later" aria-label="Next chapter">${glyph('next')}</button>
 <button id="scenery" class="seal" aria-label="View landscape" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button>
 <div class="passport" aria-live="polite" aria-atomic="true"></div>
 <div class="index" id="chapters" hidden><div><h2>World map</h2><button aria-label="Close chapters" class="seal">${glyph('close')}</button></div><div class="jump"><button id="unfinished">Next unlit tower</button><button id="unstarred">Next missing star</button></div><div class="list"></div></div>
 </div>`
  let stop, page, state, slots, medals, launch, leave, start, selected
  const remembered = new Map()
  const waypoint = () => $('.route [aria-pressed=true]')
  function jumpTo(test) {
    for (let step = 1; step <= towers.length; step++) {
      const i = (selected + step) % towers.length
      if (test(medals[i])) return i
    }
  }
  const audio = {
    '#leave': 'fold',
    '#locate': 'compass',
    '#scenery': 'vista',
    '#depart': 'depart',
    '#gift': 'manor',
    '#regions': 'regions',
  }
  function click(q, fn) {
    $(q).onclick = () => {
      tap(audio[q] ?? 'pages')
      fn()
    }
  }
  function scenery(show) {
    $('.globe').classList.toggle('scenic', show)
    if (show) $('#scenery').focus({ preventScroll: true })
    $('#scenery').setAttribute('aria-pressed', show)
    $('#scenery').setAttribute('aria-label', show ? 'Show level map' : 'View landscape')
    for (const layer of ['nav', '.passport', '.route', '#earlier', '#later']) $(layer).inert = show
  }
  function close() {
    el.close()
    leave()
  }
  el.oncancel = (e) => {
    e.preventDefault()
    if ($('.globe').classList.contains('scenic')) scenery(false)
    else if (!$('.index').hidden) directory(false)
    else close()
  }
  el.onclose = () => {
    if (!el.open) stop?.()
  }
  function directory(open) {
    $('.index').hidden = !open
    $('#regions').setAttribute('aria-expanded', open)
    for (const node of $('.globe').children) if (node !== $('.index')) node.inert = open
    if (!open) {
      $('#regions').focus()
      return
    }
    for (const [selector, test] of [
      ['#unfinished', (v) => !v],
      ['#unstarred', (v) => v !== 2],
    ]) {
      const i = jumpTo(test)
      $(selector).disabled = i === undefined
      click(selector, () => {
        directory(false)
        go(Math.floor(i / 5), i)
        waypoint().focus()
      })
    }
    $('.list').innerHTML = chapters
      .map((name, i) => {
        const earned = medals.slice(i * 5, i * 5 + 5).filter(Boolean)
        const n = earned.length
        const stars = earned.filter((v) => v === 2).length
        const [, mid, , rock] = atlasColors[i]
        return `<button data-region="${i}" aria-label="${name}, levels ${i * 5 + 1} to ${i * 5 + 5}, ${n} complete, ${stars} gold stars" aria-current="${i === page}" style="--mid:${mid};--shadow:${rock}"><canvas aria-hidden="true"></canvas><b>${i * 5 + 1}–${i * 5 + 5}</b>${name}<span>${n}/5<small>★ ${stars}</small></span></button>`
      })
      .join('')
    for (const b of $('.list').children) {
      thumbnail(b.querySelector('canvas'), Number(b.dataset.region))
      b.onclick = () => {
        tap('pages')
        directory(false)
        go(Number(b.dataset.region))
        waypoint().focus({ preventScroll: true })
      }
    }
    $('.list [aria-current=true]').focus()
    $('.list [aria-current=true]').scrollIntoView({ block: 'center' })
  }
  function select(i) {
    selected = i
    remembered.set(page, i)
    for (const node of $('.route').children)
      node.setAttribute('aria-pressed', Number(node.dataset.place) === i)
    const saved = i === state.tower && !status(state) ? state : slots[i]?.state
    const t = towers[i]
    const upgrade = unlockInfo(home, i)
    const item = nextItem(home, i % 5)
    const name = upgrade ? upgrade.name : item !== null ? treasures[item] : 'Starfall Manor'
    const label = upgrade
      ? upgrade.owned
        ? 'Owned'
        : upgrade.area
          ? plots[upgrade.area].name
          : 'Garden reward'
      : item !== null
        ? 'Manor reward'
        : 'Collection'
    const image = upgrade ? souvenir(home, upgrade) : icon(item ?? -1)
    const seconds = t.seconds ? ' · ' + clock(saved?.remaining ?? t.seconds * 1000) : ''
    const action =
      slots[i] || saved?.turn || saved?.started || saved?.remaining < t.seconds * 1000
        ? 'Resume'
        : medals[i]
          ? 'Replay'
          : 'Play'
    const moves = saved?.moves ?? t.moves
    $('.passport').innerHTML =
      `<div class="destination"><b>${i + 1} · ${t.boss?.name ?? t.name}</b><span>${moves} ${t.mode === 'cat' ? (moves === 1 ? 'cat' : 'cats') : moves === 1 ? 'move' : 'moves'}${seconds}</span></div>
   <div class="itinerary"><button id="gift"><img alt="" src="${image}"><span><small>${label}</small>${name} ›</span></button><button id="depart">${action}</button></div>`
    click('#depart', () => {
      el.close()
      launch(i)
    })
    click('#gift', () => {
      if (upgrade) manor(null, 4, upgrade.area, upgrade.id, i)
      else manor()
    })
    if (!reduce.matches)
      $('#gift img').animate(
        [
          { transform: 'scale(.65) rotate(-8deg)' },
          { transform: 'scale(1.09)' },
          { transform: 'scale(1)' },
        ],
        { duration: 290 },
      )
  }
  function go(n, i) {
    const refocus = document.activeElement?.matches('.waypoint, #depart, #gift')
    const prev = page
    page = (n + chapters.length) % chapters.length
    const start = page * 5
    const points = locations(page)
    stop?.()
    stop = landscape($('.globe'), page, medals)
    const [bg, mid, , , dark] = atlasColors[page]
    el.style.background =
      'radial-gradient(ellipse at 50% 35%,' + mid + ',' + bg + ' 66%,' + dark + ')'
    $('#regions small').textContent = 'Chapter ' + (page + 1) + ' / ' + chapters.length + ' ▾'
    $('#regions strong').textContent = chapters[page]
    $('#regions').setAttribute(
      'aria-label',
      'All chapters. Chapter ' + (page + 1) + ', ' + chapters[page],
    )
    $('.route').innerHTML = points
      .map(([x, y], k) => {
        const t = start + k
        const mark =
          medals[t] === 2
            ? '★'
            : medals[t]
              ? '✓'
              : t === state.tower
                ? '◆'
                : slots[t]
                  ? 'Ⅱ'
                  : towers[t].boss
                    ? '♛'
                    : ''
        return `<button data-place="${t}" aria-current="${state.tower === t ? 'step' : 'false'}" aria-label="${t + 1} ${towers[t].name}${towers[t].boss ? ', ' + towers[t].boss.name : ''}${medals[t] === 2 ? ', gold star' : medals[t] ? ', complete' : ''}${slots[t] ? ', in progress' : ''}" class="waypoint ${medals[t] ? 'lit' : ''}" style="${position([x, y])}"><b>${t + 1}</b>${mark ? '<i>' + mark + '</i>' : ''}</button>`
      })
      .join('')
    for (const node of $('.route').children)
      node.onclick = () => {
        tap('waypoint')
        select(Number(node.dataset.place))
      }
    const next = points.findIndex((_, k) => !medals[start + k])
    select(
      i ??
        remembered.get(page) ??
        (Math.floor(state.tower / 5) === page ? state.tower : start + Math.max(0, next)),
    )
    if (refocus) waypoint().focus({ preventScroll: true })
    if (!reduce.matches && prev !== page)
      for (const layer of $('.globe').classList.contains('scenic')
        ? ['.terrain', '.weather']
        : ['.terrain', '.route', '.ribbon', '.weather']) {
        $(layer).animate(
          [
            { opacity: 0.28, transform: 'translateX(' + (prev > page ? -12 : 12) + '%)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 345, easing: 'cubic-bezier(.2,.75,.3,1)' },
        )
      }
  }
  click('#scenery', () => scenery(!$('.globe').classList.contains('scenic')))
  click('#regions', () => directory(true))
  click('.index .seal', () => directory(false))
  click('#leave', close)
  click('#locate', () => go(Math.floor(state.tower / 5), state.tower))
  click('#earlier', () => go(page - 1))
  click('#later', () => go(page + 1))
  el.onkeydown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const delta = { ArrowUp: -1, ArrowDown: 1 }[e.key]
    const edge = e.key === 'Home' ? 0 : e.key === 'End' ? 1 : undefined
    if (!$('.index').hidden) {
      const region = e.target.closest('[data-region]')
      if (!region || (!delta && edge === undefined)) return
      e.preventDefault()
      const next = delta ? Number(region.dataset.region) + delta : edge * (chapters.length - 1)
      $('.list').children[next]?.focus()
      return
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      go(page + (e.key === 'ArrowRight' ? 1 : -1))
    } else if (!$('.globe').classList.contains('scenic')) {
      const digit = /^[1-5]$/.test(e.key)
      if (!digit && !delta && edge === undefined) return
      e.preventDefault()
      const i = digit
        ? page * 5 + Number(e.key) - 1
        : delta
          ? Math.max(0, Math.min(towers.length - 1, selected + delta))
          : edge * (towers.length - 1)
      if (Math.floor(i / 5) === page) select(i)
      else go(Math.floor(i / 5), i)
      waypoint().focus({ preventScroll: true })
    }
  }
  let swiped = false
  el.addEventListener(
    'click',
    (e) => {
      if (swiped && e.detail) {
        e.stopPropagation()
        e.preventDefault()
      }
      swiped = false
    },
    true,
  )
  el.onpointerdown = (e) => {
    swiped = false
    if (e.isPrimary && e.button === 0 && $('.index').hidden)
      start = { id: e.pointerId, x: e.clientX, y: e.clientY }
    else start = null
  }
  el.onpointercancel = () => {
    start = null
  }
  el.onpointerup = (e) => {
    if (start?.id !== e.pointerId) return
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y
    start = null
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      swiped = true
      tap('pages')
      go(page - Math.sign(dx))
    }
  }
  el.visit = (i, board, wins, saves, exit, play) => {
    remembered.clear()
    state = board
    medals = wins
    slots = saves
    launch = play
    leave = exit
    start = null
    scenery(false)
    el.showModal()
    go(Math.floor(i / 5), i)
  }
  return el
}
