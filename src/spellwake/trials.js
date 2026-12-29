import { weakSpot } from './adventures.js'
import { icon } from './interior.js'
import { circle, gradient } from '../landscape.js'
import { shapes } from './weaving.js'

function rune(name, cls = '') {
  const { dots, color, label } = shapes[name]
  const d = 'M' + dots.join('L') + (name === 'loop' ? 'Z' : '')
  return `<b class="${cls}" style="--rune:${color}"><svg viewBox="0 0 36 24" role="img" aria-label="${label}"><path d="${d}" style="stroke-width:2"/>${dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="currentColor" stroke="none"/>`).join('')}</svg></b>`
}
export function spellGuide() {
  return Object.entries(shapes)
    .map(([name, info]) => '<div>' + rune(name) + '<span>' + info.effect + '</span></div>')
    .join('')
}
export function trialCounter(t, s, mode, symbols) {
  if (mode === 'cat')
    return t.plan
      .map(
        (_, i) =>
          '<img alt="" class="' +
          (i < s.step ? 'won' : i === s.step ? 'now' : '') +
          '" src="' +
          icon(-1 - ((i + Math.floor(s.tower / 5)) % 4)) +
          '">',
      )
      .join('')
  if (mode === 'gather')
    return s.baskets
      .map((n, i) =>
        !t.plan[i]
          ? ''
          : `<b class="${n ? '' : 'done'}"><img alt="" src="${symbols[i]}">${n || '✓'}</b>`,
      )
      .join('')
  if (mode === 'guardian') {
    const spot = weakSpot(t, s)
    const cue = spot
      ? `<b>${spot.end ? 'End' : 'Start'} <img alt="" src="${symbols[spot.id]}"> +2</b>`
      : ''
    return (
      '<div class="health"><i></i></div><div class="orders"><strong></strong><span></span>' +
      cue +
      '</div>'
    )
  }
  if (mode === 'sigil')
    return t.sequence
      .map((name, i) => rune(name, i < s.step ? 'won' : i === s.step ? 'now' : ''))
      .join('')
  const symbol = { route: '⚑', vault: '◆', duet: '♪', aim: '◎' }[mode]
  return Array.from(
    { length: t.target },
    (_, k) => '<b class="' + (k < s.step ? 'won' : '') + '">' + symbol + '</b>',
  ).join('')
}
export function updateTrial(t, s, tokens, hit) {
  if (t.mode === 'guardian') {
    const bar = tokens.querySelector('.health')
    const due = (s.countdown ?? 2) === 1
    const blocked = hit?.objective.battle.blocked
    const order = tokens.querySelector('strong')
    order.className = blocked ? 'blocked' : due ? 'due' : ''
    order.textContent = blocked
      ? 'Blocked +2'
      : t.boss.attack + (due ? ' now' : ' in ' + (s.countdown ?? 2))
    const hint = tokens.querySelector('.orders span')
    hint.textContent = battleHint(t, s, hit, due, blocked)
    hint.classList.toggle('defend', due && !blocked && hit?.objective.battle.step !== t.target)
    bar.style.setProperty(
      '--remaining',
      Math.max(0, (t.target - s.step - (hit?.gain || 0)) / t.target) * 100 + '%',
    )
    bar.style.setProperty('--before', ((t.target - s.step) / t.target) * 100 + '%')
  } else if (t.mode === 'gather') {
    let index = 0
    s.baskets.forEach((n, i) => {
      if (!t.plan[i]) return
      const b = tokens.children[index++]
      const left = hit?.objective.baskets[i] ?? n
      b.classList.toggle('ready', left < n)
      b.lastChild.textContent = left || '✓'
    })
  }
}
function battleHint(t, s, hit, due, blocked) {
  if (hit?.objective.battle.step === t.target) return 'Final blow'
  if (blocked) return ''
  if (due) return t.boss.counter
  if (s.armor) return 'Armor ' + s.armor
  return hit?.gain ? hit.gain + ' damage' : 'Hit target'
}
const coords = (i) => [(i % 5) * 200 + 100, Math.floor(i / 5) * 200 + 100]
function mark(c, d, fill, edge = '#332040', width = 4) {
  const p = new Path2D(d)
  c.fillStyle = fill
  c.fill(p)
  c.strokeStyle = edge
  c.lineJoin = 'round'
  c.lineWidth = width
  c.stroke(p)
}
function badge(c, x, y, color, r = 36) {
  circle(c, x, y, r + 6, '#35153b')
  circle(c, x, y, r + 2, '#ffe58d')
  circle(c, x, y, r, color)
}
function target(c, hit) {
  const lit = hit?.objective.battle.direct
  c.shadowColor = '#371028'
  c.shadowBlur = 14
  circle(c, 0, 0, 51, '#5c2316')
  c.shadowBlur = 0
  circle(c, 0, 0, 46, gradient(c, -42, 42, '#ffffb8', '#ffad26', '#e77600'))
  circle(c, 0, 0, 36, lit ? '#c6ffeb' : '#70163b')
  circle(c, 0, 0, 28, lit ? '#079c90' : '#ff4c48')
  circle(c, 0, 0, 16, '#fff3be')
  for (let j = 0; j < 4; j++) {
    c.rotate(Math.PI / 2)
    mark(c, 'M-10 -54L0 -26L10 -54Z', '#fff398', '#9c481f', 2)
  }
}
function marker(c, t, s, i, k, hit) {
  if (t.mode === 'guardian') return target(c, hit)
  if (t.mode === 'aim') {
    badge(c, 0, 0, '#bd2556')
    circle(c, 0, 0, 25, '#fff6ed')
    circle(c, 0, 0, 15, '#d61a47')
    return
  }
  const idx = s.pairs.indexOf(i),
    pair = idx >> 1
  const open = !!(s.locks & (1 << pair))
  const palette = ['#a72754', '#3c52b8', '#047669', '#8737a3', '#9d5020']
  badge(c, 0, 0, palette[pair], 39)
  if (idx % 2) {
    c.strokeStyle = open ? '#77ffc7' : '#fff3ad'
    c.lineWidth = 7
    c.beginPath()
    c.arc(open ? 18 : 0, -9, 14, Math.PI, 2 * Math.PI)
    c.stroke()
    mark(c, 'M-22 -8H22V24H-22Z', open ? '#76ffe3' : '#ffeaba', palette[pair], 2)
  } else {
    circle(c, -10, -9, 18, '#ffdc72')
    circle(c, -10, -9, 8, palette[pair])
    mark(c, 'M0 7L6 0 29 22 19 31 15 27 18 21 13 17 8 19Z', '#ffe093', '#ffefad', 2)
  }
  c.font = 'bold 29px DM, sans-serif'
  c.fillStyle = idx % 2 ? '#26143e' : 'white'
  c.textAlign = 'center'
  c.fillText(String(pair + 1), idx % 2 ? 0 : -15, idx % 2 ? 19 : 27)
}
export function trialMarkers(c, t, s, hit, remove, drop, previous) {
  const old = previous && drop < 1 ? previous : s
  const f = previous ? 1 - (1 - drop) ** 3 : 0
  const result = previous && drop === 1 ? null : hit
  c.save()
  if (t.boss && !previous) {
    const [x, y] = coords(old.marks[0])
    c.beginPath()
    c.roundRect(x - 88, y - 88, 176, 176, 30)
    c.lineWidth = 10
    c.strokeStyle = result?.objective.battle.direct ? '#28ffc3' : '#e23e48'
    c.stroke()
    c.lineWidth = 4
    c.strokeStyle = '#ffed76'
    c.stroke()
  }
  if (t.mode === 'route') {
    const start = old.step
    const end = Math.min(t.target - 1, start + (result?.gain || 0))
    const next = t.plan.slice(start)
    if (!next.length) {
      c.restore()
      return
    }
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.beginPath()
    for (const i of next) {
      const [x, y] = coords(i)
      c.lineTo(x - 56, y - 56)
    }
    c.strokeStyle = '#36214bb3'
    c.lineWidth = 17
    c.stroke()
    c.setLineDash([7, 23])
    c.strokeStyle = '#ffde84'
    c.lineWidth = 8
    c.stroke()
    c.setLineDash([])
    for (const [k, i] of next.entries()) {
      const [x, y] = coords(i)
      badge(
        c,
        x - 56,
        y - 56,
        k + start < end ? '#fffabe' : k === next.length - 1 ? '#ff5e67' : '#7452ae',
        k === next.length - 1 ? 21 : 11,
      )
    }
    const step = start + f * (end - start)
    const [x, y] = coords(t.plan[Math.floor(step)])
    const [u, v] = coords(t.plan[Math.ceil(step)])
    c.translate(x + (u - x) * (step % 1) - 51, y + (v - y) * (step % 1) - 53)
    badge(c, 0, 0, '#4f2660', 39)
    mark(c, 'M-14 27V-28L25 -15 -10 2V27Z', '#ffde52', '#fff5aa', 4)
  } else if (['guardian', 'aim', 'vault'].includes(t.mode)) {
    if (t.mode === 'aim' && result && !previous) {
      const [x, y] = coords(result.links.at(-1))
      const [a, b] = coords(result.links.at(-2))
      const [u, v] = coords(result.ray.at(-1) ?? result.links.at(-1))
      c.save()
      c.translate(x, y)
      c.rotate(Math.atan2(y - b, x - a))
      const d = Math.hypot(u - x, v - y) + 62
      c.shadowColor = '#e63652'
      c.shadowBlur = 14
      mark(c, 'M0 -7H' + (d - 25) + 'v-15l29 22 -29 22v-15H0Z', '#ff4175', '#ffe3cd', 5)
      c.restore()
    }
    for (const [k, i] of old.marks.entries()) {
      const [x, y] = coords(i)
      const dest = result?.objective.moves[k] ?? i
      const [u, v] = coords(dest < 0 ? i : dest)
      if (previous && dest < 0) continue
      c.save()
      c.translate(x + f * (u - x) - 50, y + f * (v - y) - 53)
      if (t.mode === 'guardian') {
        c.translate(4, 6 - 42 * Math.sin(f * Math.PI))
        c.scale(0.94, 0.94)
        c.rotate(0.36 * Math.sin(remove * Math.PI * 3))
      }
      if (dest < 0 || result?.objective.battle?.direct) {
        c.shadowColor = '#ffe46a'
        c.shadowBlur = 26
        circle(c, 0, 0, 53, '#ffb235')
        c.shadowBlur = 0
        if (dest < 0) c.globalAlpha = 1 - remove
      }
      marker(c, t, old, i, k, result)
      c.restore()
    }
  }
  c.restore()
}
