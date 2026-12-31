import { charmEffect } from './cast-feedback.js'
import { trigger, charms } from './powers.js'
import { charmIcon } from './effects.js'
import { objectTexture } from './paint.js'
import { sets } from './relics.js'

// The last three items in a combination match. Its last tile is in the center.
const sample = [1, 2, 3, 0, 2, 2, 0, 1, 3, 1, 3, 2, 0, 2, 3, 0, 1, 3, 1, 2, 2, 3, 0, 2, 0]

export function charmGuide(container, state, tap) {
  const timed = state.remaining !== undefined
  const examples = [
    [[1], 'Clear a row'],
    [[2], 'Clear nearby tiles'],
    [[3], timed ? 'Gain 4 seconds' : 'Gain 2 moves'],
    [[4], 'Clear a column'],
    [[5], 'Clear both diagonals'],
    [[6], 'Clear the charm’s color'],
    [[1, 4], 'Clear a cross'],
    [[2, 1, 4], 'Clear the board'],
  ]
  const art = sets[Math.floor(state.tower / 5)].map((item) => objectTexture(item, 88).toDataURL())
  const icons = charms.map((_, type) => (type ? charmIcon(type) : ''))
  const symbol = (types) =>
    '<span class="charm-symbol">' + types.map((type) => icons[type]).join('') + '</span>'
  const buttons = examples.map(([types, effect]) => {
    const combo = types.length > 1
    const name = combo ? 'Link ' + types.length + ' charms' : charms[types[0]]
    const label = combo
      ? '<span><b>' +
        name +
        '</b> to ' +
        (types.length === 2 ? 'clear the row and column of the last tile.' : 'clear the board.') +
        '</span>'
      : '<b>' + name + '</b>'
    const accessible = combo ? '' : `aria-label="${name}. ${effect}"`
    return `<button type="button" ${accessible} aria-pressed="false">${symbol(types)}${label}</button>`
  })
  container.innerHTML = `<div class="charm-guide">
    <div class="charm-demo" aria-hidden="true"><div class="charm-grid"></div><div class="charm-action"></div></div>
    <div class="charm-options" role="group" aria-label="Charm effects">${buttons.slice(0, 6).join('')}</div>
    <div class="charm-links" role="group" aria-label="Linked charms">${buttons.slice(6).join('')}</div>
  </div>`
  const choices = Array.from(container.querySelectorAll('.charm-guide button'))
  const grid = container.querySelector('.charm-grid')
  const action = container.querySelector('.charm-action')
  function choose(index) {
    const [types, effect] = examples[index]
    const board = sample.slice()
    const bonuses = Array(25).fill(0)
    const links = types.length > 1 ? [10, 11, 12] : [12]
    for (const i of links) board[i] = board[12]
    types.forEach((type, k) => (bonuses[13 - types.length + k] = type))
    const { cleared } = trigger({ board, bonuses }, links, links)
    for (const [i, option] of choices.entries()) option.setAttribute('aria-pressed', i === index)
    action.innerHTML = symbol(types) + '<strong>' + effect + '</strong>'
    grid.innerHTML = board
      .map((color, i) => {
        const distance = Math.max(Math.abs((i % 5) - 2), Math.abs(Math.floor(i / 5) - 2))
        const hit = cleared.includes(i) ? ' class="hit"' : ''
        return `<span${hit} style="--step:${distance}">
        <img alt="" src="${art[color]}">${icons[bonuses[i]]}
      </span>`
      })
      .join('')
  }
  for (const [index, button] of choices.entries()) {
    button.onclick = () => {
      choose(index)
      tap(charmEffect(examples[index][0]))
    }
    button.onkeydown = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      const neighbor = {
        ArrowLeft: index - 1,
        ArrowRight: index + 1,
        ArrowUp: index === 7 ? 6 : index - 3,
        ArrowDown: index < 3 ? index + 3 : index < 6 ? 6 : 7,
        Home: 0,
        End: choices.length - 1,
      }
      const next = neighbor[event.key]
      if (next === undefined) return
      event.preventDefault()
      event.stopPropagation()
      choices[Math.max(0, Math.min(choices.length - 1, next))].focus()
    }
  }
  choose(0)
}
