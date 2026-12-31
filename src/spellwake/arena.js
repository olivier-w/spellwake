import { Scene, WebGLRenderer, OrthographicCamera, HemisphereLight, DirectionalLight } from 'three'
import { creature } from './beasts.js'

const cap = (x) => Math.min(1, Math.max(0, x))
const pulse = (x) => Math.sin(Math.PI * cap(x))
const colors = ['#fff8de', '#ffe168']
function star(c, x, y, r, a, color) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.fillStyle = color
  c.beginPath()
  for (let i = 0; i < 8; i++) {
    const d = i % 2 ? 0.27 * r : r
    c.lineTo(d * Math.cos((i * Math.PI) / 4), d * Math.sin((i * Math.PI) / 4))
  }
  c.fill()
  c.restore()
}
function shock(c, x, y, r, color, u) {
  c.save()
  c.globalAlpha = pulse(u)
  c.shadowColor = color
  c.shadowBlur = 13
  for (let i = 0; i < 2; i++) {
    c.beginPath()
    c.arc(x, y, r * (1 - (1 - u) ** 3) * (1 - i * 0.172), 0, 2 * Math.PI)
    c.lineWidth = (i ? 4 : 10) * (1 - u) + 0.1
    c.strokeStyle = i ? '#fffadc' : color
    c.stroke()
  }
  c.restore()
}
function bolt(c, x, y, u, v, f, color, lightning = false) {
  const dx = u - x,
    dy = v - y
  c.save()
  c.shadowBlur = 12
  c.shadowColor = color
  c.lineCap = 'round'
  c.lineJoin = 'round'
  for (let n = 0; n < 3; n++) {
    c.strokeStyle = n === 0 ? color : n === 1 ? '#fffccb' : '#fff'
    c.lineWidth = [13, 6, 2][n]
    c.beginPath()
    for (let i = 0; i <= 22; i++) {
      const q = cap(f - (22 - i) / 56)
      const d = lightning ? Math.sin(Math.round(q * 24) * 22) * 16 : Math.sin(q * Math.PI) * 31
      c.lineTo(x + dx * q + d, y + dy * q)
    }
    c.stroke()
  }
  c.restore()
}
function shards(c, x, y, r, f, color, count) {
  c.save()
  c.globalAlpha = 1 - f ** 3
  for (let i = 0; i < count; i++) {
    const a = i * 2.4
    const dist = (1 - (1 - f) ** 3) * r * (0.51 + 0.49 * Math.sin(i * 8) ** 2)
    star(
      c,
      x + Math.cos(a) * dist,
      y + Math.sin(a) * dist + f * f * r * 0.33,
      (i % 5 ? 5 : 13) * (1 - f * 0.57),
      f * 4 + i,
      i % 3 ? color : colors[i % 2],
    )
  }
  c.restore()
}

// The models use a small independent canvas. Only a cast needs a full-screen effects layer.
export function arena(host, board, reduced, play) {
  const stage = host.closest('section')
  const field = document.createElement('canvas')
  field.className = 'duel'
  document.querySelector('#stage').append(field)
  const c = field.getContext('2d')
  const camera = new OrthographicCamera(-3.21, 3.21, 1.8, -1.8, 0.1, 20)
  camera.position.z = 8
  let renderer,
    actor,
    boss,
    frame,
    started,
    charge,
    enraged,
    aim = 0,
    previous = 0,
    hurt = 0,
    attack = 0,
    vanish = 0
  function draw(now) {
    const t = reduced.matches ? 0 : (now - started) / 1000
    if (!reduced.matches && now - previous < 31) return
    previous = now
    const intro = reduced.matches ? 1 : cap(t / 0.56)
    actor.update(t, charge, hurt, attack, vanish, aim, enraged)
    camera.zoom = 0.71 + 0.29 * (1 - (1 - intro) ** 3) + 0.061 * pulse(intro)
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  let scene
  function tick(now) {
    if (!boss || reduced.matches || vanish >= 1) return
    frame = requestAnimationFrame(tick)
    if (!document.querySelector('dialog[open]')) draw(now)
  }
  function sync() {
    cancelAnimationFrame(frame)
    if (!boss) return
    previous = -Infinity
    draw(performance.now())
    if (!reduced.matches) frame = requestAnimationFrame(tick)
  }
  reduced.addEventListener('change', sync)
  function show(t, s) {
    stage.classList.toggle('battle', !!t.boss)
    charge = (s.countdown ?? 2) === 1
    enraged = s.step * 2 >= t.target
    host.classList.toggle('danger', charge && !!t.boss)
    if (boss === t.boss) {
      if (boss && s.step < t.target && (vanish || reduced.matches)) {
        vanish = 0
        sync()
      }
      return
    }
    cancelAnimationFrame(frame)
    actor?.dispose()
    actor = null
    scene = null
    boss = t.boss
    host.replaceChildren()
    if (!boss) return
    renderer ??= new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
    renderer.setSize(704, 396, false)
    scene = new Scene()
    const key = new DirectionalLight(0xffefd5, 1.7)
    key.position.set(-4, 6, 5)
    const rim = new DirectionalLight(0xfff8ed, 1.45)
    rim.position.set(4, 4, -5)
    scene.add(key, rim, new HemisphereLight(0xfffef8, 0xe2f0ef, 2.2))
    actor = creature(scene, boss)
    host.style.setProperty('--glow', boss.color)
    host.append(renderer.domElement)
    started = performance.now()
    hurt = attack = vanish = aim = 0
    sync()
  }
  function cast(hit, won) {
    const fight = hit.objective.battle
    const color = boss.color
    const kind = boss.id
    const delay = won ? 1360 : fight.strike ? 790 : 520
    const rect = board.getBoundingClientRect()
    const box = host.getBoundingClientRect()
    const x = box.left + box.width / 2,
      y = box.top + box.height * 0.56
    const cell = (i) => [
      rect.x + (((i % 5) + 0.5) * rect.width) / 5,
      rect.y + ((Math.floor(i / 5) + 0.5) * rect.height) / 5,
    ]
    const [u, v] = cell(hit.links.at(-1))
    const dpr = Math.min(devicePixelRatio, 2)
    const w = innerWidth,
      h = innerHeight
    const destinations = hit.attackCells?.length
      ? hit.attackCells.map(cell)
      : [cell(hit.objective.marks[0])]
    if (!reduced.matches) {
      field.width = w * dpr
      field.height = h * dpr
      c.scale(dpr, dpr)
    }
    let played = false
    return {
      duration: delay,
      draw(fraction) {
        const ms = fraction * delay
        if (!played && ms > 260) {
          played = true
          if (won && !reduced.matches) play('vanquish')
          else if (!won && fight.blocked) play('parry')
          else if (!won && fight.strike) play('attack-' + kind)
        }
        if (fraction === 1 || reduced.matches) {
          hurt = attack = 0
          vanish = won ? 1 : 0
          host.style.transform = ''
          field.width = field.height = 1
          if (won) {
            previous = -Infinity
            draw(performance.now())
          }
          return
        }
        const blow = cap((ms - 141) / 325)
        const retaliate = cap((ms - 310) / 458)
        const finish = cap((ms - 236) / 554)
        const blast = cap((ms - 630) / 693)
        hurt = fight.dealt ? pulse(blow) : 0
        attack = fight.strike ? pulse(retaliate) : 0
        vanish = won ? finish : 0
        c.clearRect(0, 0, w, h)
        if (won) {
          c.fillStyle = 'rgba(14,4,42,' + 0.63 * pulse(fraction) + ')'
          c.fillRect(0, 0, w, h)
          host.style.transform =
            'translateY(' +
            (h * 0.412 - y) * Math.sin(finish * 1.57) +
            'px) scale(' +
            (1 + finish * 0.48) +
            ')'
          const focus = y + (h * 0.412 - y) * Math.sin(finish * 1.57)
          for (let i = 0; i < 28; i++) {
            const a = i * 2.4 + finish ** 2 * 3
            const radius = (w * 0.64 + i * 3) * (1 - finish)
            star(
              c,
              x + Math.cos(a) * radius,
              focus + Math.sin(a) * radius,
              6 * pulse(finish),
              a,
              i % 2 ? color : '#fff3ba',
            )
          }
        }
        if (fight.dealt && ms < 306) {
          bolt(c, u, v, x, y, ms / 217, '#ffbf33')
        }
        if (blow > 0 && blow < 1) {
          shock(c, x, y, box.height * 0.62, '#ffc631', blow)
          shards(c, x, y, box.height * 0.68, blow, color, 19)
        }
        if (attack > 0) {
          const q = retaliate
          c.save()
          c.globalAlpha = pulse(q)
          if (kind === 'wind') {
            for (let j = 0; j < 5; j++) {
              const [a, b] = cell(j * 5 + (j % 2 ? 4 : 0))
              bolt(c, a, b, a + rect.width * (j % 2 ? -1 : 1), b, q * 1.38, color)
            }
          } else if (kind === 'stone') {
            for (let j = 0; j < 8; j++) {
              const a = j * 0.785 + q
              star(c, x + Math.cos(a) * 58, y + Math.sin(a) * 58, 14, a, color)
            }
            shock(c, x, y, box.height * 0.51, color, q)
          } else if (kind === 'fire') {
            for (let j = 0; j < 6; j++)
              bolt(
                c,
                x + Math.cos(j) * rect.width * 0.48,
                y + rect.width * 0.83,
                x,
                y,
                1.42 * q,
                color,
              )
          } else
            for (const [a, b] of destinations) {
              if (kind === 'tide') bolt(c, a, b, x, y, q * 1.39, color)
              else bolt(c, x, y, a, b, q * 1.37, color, kind === 'storm')
              if (q > 0.54) shards(c, a, b, 56, (q - 0.54) / 0.46, color, 14)
            }
          c.restore()
        }
        if (won && blast > 0) {
          const cy = h * 0.412
          const r = Math.min(w * 0.73, h * 0.45)
          shock(c, x, cy, r, color, blast)
          shards(c, x, cy, r, blast, color, 95)
          c.save()
          c.globalAlpha = pulse(blast)
          for (let j = 0; j < 12; j++) {
            const a = (j * Math.PI) / 6 + blast * 0.45
            c.fillStyle = '#ffe796a6'
            c.beginPath()
            c.moveTo(x, cy)
            for (const delta of [-0.034, 0.034])
              c.lineTo(x + Math.cos(a + delta) * r, cy + Math.sin(a + delta) * r)
            c.fill()
          }
          c.shadowBlur = 22
          c.shadowColor = '#ffbc48'
          star(c, x, cy, 87 * Math.sin(Math.PI * blast), blast * 0.63, '#fff7c6')
          c.restore()
        }
        if (!won && ms > 131) {
          const txt =
            ms > 390 && fight.strike
              ? boss.attack
              : fight.blocked
                ? 'Counter!'
                : fight.dealt
                  ? '−' + fight.dealt
                  : 'Guarded'
          c.save()
          c.font = '800 26px Fraunces, Georgia'
          c.textAlign = 'center'
          c.lineWidth = 5
          c.strokeStyle = '#31132f'
          c.strokeText(txt, x, y + 15 - 31 * blow)
          c.fillStyle = fight.blocked ? '#8affdc' : '#fff0ad'
          c.fillText(txt, x, y + 15 - 31 * blow)
          c.restore()
        }
      },
    }
  }
  return {
    show,
    cast,
    look(path) {
      aim = path.length ? ((path.at(-1) % 5) - 2) / 2 : 0
    },
  }
}
