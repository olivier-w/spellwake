import { glyph } from './navigation.js'
import { objectTexture, palette } from './paint.js'
import { sets, names } from './relics.js'
import { chapters } from './campaign.js'

const pageCount = names.length / 16
export function cabinet(container, found, chapter, { tap, animate, map }) {
  const current = sets[chapter]
  let selected = found.findLast((i) => current.includes(i)) ?? current[0]
  let page = -1
  const lastOnShelf = new Map()
  container.innerHTML = `
  <div class="cabinet">
   <div class="display-case">
     <button aria-label="Previous shelf">${glyph('back')}</button>
     <div class="specimen"></div>
     <button aria-label="Next shelf">${glyph('next')}</button>
   </div>
   <h3 aria-live="polite"></h3>
   <button class="find-relic"></button>
   <div class="shelf" role="group"></div>
   <div class="shelf-count"><span></span><strong>${found.length} / ${names.length} collected</strong></div>
  </div>`
  const box = container.querySelector('.cabinet')
  const [back, next] = box.querySelectorAll('.display-case button')
  const shelf = box.querySelector('.shelf')
  const find = box.querySelector('.find-relic')
  function inspect(index) {
    selected = index
    lastOnShelf.set(Math.floor(index / 16), index)
    const item = objectTexture(selected)
    const owned = found.includes(index)
    const region = current.includes(index) ? chapter : sets.findIndex((row) => row.includes(index))
    box.style.setProperty('--jewel', palette[index % 4])
    box.querySelector('.specimen').replaceChildren(item)
    box.querySelector('h3').textContent = names[index]
    find.textContent = owned
      ? '✓ ' + chapters[region] + ' ›'
      : `Link in levels ${region * 5 + 1}–${region * 5 + 5} ›`
    find.onclick = () => map(region === chapter ? undefined : region * 5)
    animate(
      item,
      [
        { transform: 'translateY(8px) scale(.83) rotate(-10deg)' },
        { transform: 'translateY(-3px) scale(1.04) rotate(3deg)', offset: 0.62 },
        { transform: 'none' },
      ],
      270,
    )
    if (page !== Math.floor(index / 16)) {
      page = Math.floor(index / 16)
      box.querySelector('.shelf-count span').textContent =
        'Shelf ' + (page + 1) + ' of ' + pageCount
      shelf.setAttribute(
        'aria-label',
        'Shelf ' +
          (page + 1) +
          ' of ' +
          pageCount +
          ', ' +
          found.filter((i) => Math.floor(i / 16) === page).length +
          ' of 16 collected',
      )
      shelf.replaceChildren()
      for (let i = page * 16; i < (page + 1) * 16; i++) {
        const button = document.createElement('button')
        button.classList.toggle('missing', !found.includes(i))
        button.setAttribute(
          'aria-label',
          names[i] + (found.includes(i) ? ', collected' : ', missing'),
        )
        button.append(objectTexture(i, 128))
        button.onclick = () => {
          tap('inspect')
          inspect(i)
        }
        shelf.append(button)
      }
    }
    for (const [j, b] of Array.from(shelf.children).entries()) {
      b.setAttribute('aria-pressed', j === selected % 16)
      b.tabIndex = j === selected % 16 ? 0 : -1
    }
  }
  function turn(dir) {
    tap('shelf')
    const n = (page + dir + pageCount) % pageCount
    inspect(lastOnShelf.get(n) ?? found.findLast((i) => Math.floor(i / 16) === n) ?? n * 16)
  }
  shelf.onkeydown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const col = selected % 4
    const move = {
      ArrowUp: -4,
      ArrowDown: 4,
      ArrowLeft: -1,
      ArrowRight: 1,
      Home: -col,
      End: 3 - col,
    }[e.key]
    if (move === undefined && !['PageUp', 'PageDown'].includes(e.key)) return
    e.preventDefault()
    if (move === undefined) turn(e.key === 'PageDown' ? 1 : -1)
    else {
      const next = (selected + move + names.length) % names.length
      tap('inspect')
      inspect(next)
    }
    shelf.children[selected % 16].focus()
  }
  let origin
  const specimen = box.querySelector('.specimen')
  specimen.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) {
      origin = null
      return
    }
    origin = { x: e.clientX, y: e.clientY, id: e.pointerId }
    specimen.setPointerCapture(e.pointerId)
  }
  specimen.onpointercancel = specimen.onlostpointercapture = () => {
    origin = null
  }
  specimen.onpointerup = (e) => {
    if (e.pointerId !== origin?.id) return
    const dx = e.clientX - origin.x,
      dy = e.clientY - origin.y
    origin = null
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.35) turn(dx > 0 ? -1 : 1)
  }
  back.onclick = () => turn(-1)
  next.onclick = () => turn(1)
  inspect(selected)
}

export function pocket(items, board, book, motion, bounce) {
  const target = book.getBoundingClientRect()
  const box = board.getBoundingClientRect()
  for (const [k, { item, i }] of items.entries()) {
    const token = objectTexture(item, 144)
    const x = box.left + box.width * (((i % 5) + 0.5) / 5)
    const y = box.top + box.height * ((Math.floor(i / 5) + 0.5) / 5)
    const dx = target.left + target.width / 2 - x,
      dy = target.top + target.height / 2 - y
    const w = box.width * 0.155
    token.className = 'pickup'
    token.style.cssText = `left:${x - w / 2}px;top:${y - w / 2}px;width:${w}px`
    document.body.append(token)
    const flight = motion(
      token,
      [
        { transform: 'scale(.92)' },
        { transform: 'translate(0,-15px) scale(1.32) rotate(10deg)', offset: 0.23 },
        {
          transform: `translate(${dx * 0.5 + 32}px,${dy * 0.68}px) scale(.85) rotate(-15deg)`,
          offset: 0.62,
        },
        { transform: `translate(${dx}px,${dy}px) scale(.28)`, opacity: 0 },
      ],
      640,
      k * 85,
    )
    if (!flight) {
      token.remove()
      continue
    }
    flight.fill = 'backwards'
    flight.onfinish = () => {
      token.remove()
      bounce(book, 1.18)
    }
  }
}
