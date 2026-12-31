import { glyph } from './navigation.js'
import { emblem } from './insignia.js'
import { pages } from './book-pages.js'

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const phone = matchMedia('(max-width: 560px) and (orientation: portrait)')
const ease = 'cubic-bezier(.2,.78,.24,1)'

export function spellbook(game, start = 'home') {
  const dialog = document.createElement('dialog')
  dialog.id = 'spellbook'
  dialog.setAttribute('aria-labelledby', 'book-title')
  dialog.innerHTML = `<div class="book-sheet">
    <div class="book-head">
      <button class="book-left"></button>
      <h2 id="book-title" tabindex="-1" autofocus></h2>
      <button class="book-close" aria-label="Close spellbook">${glyph('close')}</button>
    </div>
    <div class="book-pages"></div>
  </div>`
  document.body.append(dialog)
  const sheet = dialog.querySelector('.book-sheet')
  const head = dialog.querySelector('.book-head')
  const left = head.querySelector('.book-left')
  const title = head.querySelector('h2')
  const body = sheet.querySelector('.book-pages')
  const stack = start === 'home' ? [] : [{ name: 'home' }]
  let page,
    dispose,
    drag,
    closing = false,
    keys = document.activeElement?.matches(':focus-visible')
  const tap = game.kit.play

  const animate = (el, frames, duration) => {
    if (reduced.matches || keys) return
    return el.animate(frames, { duration, easing: ease })
  }
  // Close the native dialog once, after the sheet has left the screen.
  function leave(cue = 'close', action) {
    if (closing) return
    closing = true
    sheet.inert = true
    tap(cue)
    dispose?.()
    const finish = () => {
      dialog.close()
      dialog.remove()
      action?.()
    }
    const offset = sheet.style.transform || 'none'
    const end = phone.matches ? 'translateY(105%)' : 'translateY(12px) scale(.96)'
    const exit = animate(sheet, [{ transform: offset }, { transform: end }], 175)
    animate(dialog, [{ opacity: 1 }, { opacity: 0 }], 175)
    if (!exit) return finish()
    exit.onfinish = exit.oncancel = finish
  }
  const views = pages(game, {
    tap,
    go,
    leave,
    animate,
    map: (index) => leave('map', () => game.quest(index)),
  })
  function show(name, returning) {
    const top = sheet.getBoundingClientRect().top
    for (const animation of sheet.getAnimations()) animation.cancel()
    sheet.dataset.page = name
    dispose?.()
    const old = body.lastElementChild
    const next = document.createElement('div')
    next.className = 'book-page'
    next.dataset.view = name
    const home = name === 'home'
    page = name
    left.setAttribute('aria-label', home ? 'Settings' : 'Back')
    left.innerHTML = home ? emblem('settings') : glyph('back')
    left.onclick = home ? () => go('settings') : back
    title.textContent = views[name].title
    // A quick second tap can interrupt a page turn.
    body.replaceChildren(next)
    dispose = views[name].render(next)
    for (const link of next.querySelectorAll('[data-page]'))
      link.onclick = () => go(link.dataset.page)
    const scroll = next.querySelector('.book-scroll')
    if (scroll) scroll.scrollTop = returning?.top ?? 0
    if (!old) return
    const focus = returning?.focus && next.querySelector('[data-page="' + returning.focus + '"]')
    const target = returning?.focus === 'settings' ? left : focus || title
    target.focus({ preventScroll: true })
    if (keys || reduced.matches) return
    const distance = top - sheet.getBoundingClientRect().top
    if (distance)
      animate(sheet, [{ transform: 'translateY(' + distance + 'px)' }, { transform: 'none' }], 225)
    const dir = returning ? -1 : 1
    old.inert = true
    old.setAttribute('aria-hidden', 'true')
    if (Math.abs(distance) < 100) {
      body.prepend(old)
      const slide = animate(
        old,
        [
          { transform: 'none', opacity: 1 },
          { transform: 'translateX(' + -dir * 32 + 'px)', opacity: 0 },
        ],
        175,
      )
      slide.onfinish = slide.oncancel = () => old.remove()
    }
    animate(
      next,
      [
        { transform: 'translateX(' + dir * 44 + 'px)', opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      210,
    )
    animate(title, [{ opacity: 0 }, { opacity: 1 }], 160)
  }
  function go(name) {
    if (closing || drag) return
    stack.push({
      name: page,
      top: body.lastElementChild.querySelector('.book-scroll')?.scrollTop,
      focus: name,
    })
    tap({ relics: 'relics', spells: 'spells', settings: 'piece', colors: 'ink' }[name] ?? 'pages')
    show(name)
  }
  function back() {
    if (closing || drag) return
    const entry = stack.pop()
    if (!entry) return leave()
    tap('pages')
    show(entry.name, entry)
  }
  dialog.onkeydown = () => {
    keys = true
  }
  dialog.onpointerdown = () => {
    keys = false
  }
  dialog.oncancel = (e) => {
    e.preventDefault()
    back()
  }
  head.querySelector('.book-close').onclick = () => leave()
  let outside = false
  dialog.addEventListener('pointerdown', (e) => {
    outside = e.target === dialog && e.isPrimary && e.button === 0
  })
  dialog.onclick = (e) => {
    if (outside && e.target === dialog) leave()
    outside = false
  }
  // Drag only the header. The lesson board and relic shelf own their gestures.
  head.onpointerdown = (e) => {
    if (
      !phone.matches ||
      closing ||
      drag ||
      !e.isPrimary ||
      e.button !== 0 ||
      e.target.closest('button')
    )
      return
    head.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, y: e.clientY, start: e.timeStamp }
  }
  head.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return
    const y = Math.max(0, e.clientY - drag.y)
    sheet.style.transform = 'translateY(' + y + 'px)'
  }
  head.onpointerup =
    head.onpointercancel =
    head.onlostpointercapture =
      (e) => {
        if (drag?.id !== e.pointerId) return
        const y = e.clientY - drag.y
        const flick = y > 38 && y / Math.max(1, e.timeStamp - drag.start) > 0.65
        drag = null
        if (e.type === 'pointerup' && (flick || y > sheet.clientHeight * 0.22)) return leave()
        const from = sheet.style.transform
        sheet.style.transform = ''
        if (from) animate(sheet, [{ transform: from }, { transform: 'none' }], 190)
      }
  dialog.showModal()
  show(start)
  title.focus({ preventScroll: true })
  animate(dialog, [{ opacity: 0 }, { opacity: 1 }], 220)
  animate(
    sheet,
    [
      { transform: phone.matches ? 'translateY(44%)' : 'translateY(18px) scale(.96)' },
      { transform: 'none' },
    ],
    240,
  )
}
