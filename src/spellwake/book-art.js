import { wizard } from './insignia.js'
import { charmIcon } from './effects.js'
import { objectTexture } from './paint.js'
import { sets } from './relics.js'

const hillside = `<svg viewBox="0 0 360 142" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" class="hillside">
  <circle fill="#fff3cc" cx="286" cy="81" r="61"/>
  <path fill="#fffef5" d="M169 55q0-8 14-9 7-18 23-6 9-21 23 1 17-2 18 14ZM301 39q2-11 17-9 8-19 22-3 7-2 12 2 8-12 17-4v14Z"/>
  <path fill="#b3d7b8" d="M129 142Q225 99 254 105T360 56V142Z"/>
  <path fill="#82be9d" d="M91 142Q149 138 214 108T360 119V142Z"/>
  <path fill="#458e80" d="M132 142Q218 126 263 127T360 94V142Z"/>
  <path fill="#316f68" d="M360 103q-23-48 6-59M342 137q-22-31-39-23-6 6 20 18-31 0-38 10h75V73q-22 11-18 42-22-35-28-25-3 12 28 47Zm-163 6q1-15 13-9-12-21-1-21t19 18q2-24 11-18 8 6-3 28Z"/>
  <path fill="#ffcf55" d="M308 129q-8-5 0-7-2-9 5-5 5-8 7 1 8-1 5 6 3 4-4 5-5 9-8 1Z"/>
</svg>`

// The wizard peers over an open book at the edge of the hill.
export const guide = `<span class="book-art" aria-hidden="true">${hillside}
  <span class="reader">${wizard}
    <svg viewBox="0 0 100 48" class="reader-book">
      <path fill="#294b63" d="M0 7q34-5 50 7Q73 4 100 8l-7 32q-22-4-43 8-19-11-43-8Z"/>
      <path fill="#fff9e4" d="M5 3q28-3 45 9Q72-3 95 3l-5 30q-23-3-40 9-17-10-40-9Z"/>
      <path fill="#258578" d="M1 9q26-2 49 9 25-11 49-9l-6 29q-22-3-43 8-22-11-43-8Z"/>
      <path fill="#135967" d="M46 16h8v29l-4 2-4-2Z"/>
      <path fill="#fdcb55" d="m73 16 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>
      <path fill="#ee6245" d="m28 8 8 2v17l-4-4-4 2Z"/>
    </svg>
  </span>
</span>`

const wand = `<svg class="book-wand" viewBox="0 0 76 56" aria-hidden="true">
 <path stroke="#b396de" stroke-width="3" d="M9 42Q53 62 61 40T24 22Q11 24 15 11"/>
 <g transform="rotate(38 37 30)">
  <rect x="32" y="7" width="10" height="51" rx="5" fill="#463d72"/>
  <path d="M32 36h10v12H32zM32 16h10v12H32z" fill="#8260c5"/>
  <rect x="32" y="46" width="10" height="5" rx="1" fill="#ffb73e"/>
  <path fill="#e89029" d="m37-5 6 9 10 1-7 9 1 10-10-4-10 4 1-10-7-9 11-1Z"/>
  <path fill="#ffce50" d="m37-8 6 10 10 1-7 8 1 10-10-4-10 4 1-10-7-8 11-1Z"/>
  <path fill="#fff7d0" d="m37 0 2 5 5 1-5 2-2 5-2-5-5-2 5-1Z"/>
 </g>
 <path fill="#fa9c32" d="m25 4 2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM54 31l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>
</svg>`

export function bookmarks(chapter) {
  const [red, green, , violet] = sets[chapter]
  const relics = [red, violet, green]
    .map((i) => '<img alt="" src="' + objectTexture(i, 108).toDataURL() + '">')
    .join('')
  return `<div class="book-marks">
    <button data-page="charms"><span class="book-bunch">${charmIcon(3)}${charmIcon(2)}${charmIcon(1)}</span>Charms</button>
    <button data-page="spells"><span>${wand}</span>Spells</button>
    <button data-page="relics"><span class="book-bunch">${relics}</span>Relics</button>
  </div>`
}
