import { draw, pi, cream, gold, oak, umber } from './craft.js'
import { towerOf } from './manor.js'
import { drawPlace, width, height } from './sky.js'

export const dyes = [
  ['#ffb49a', '#de6356', '#9e423e'],
  ['#a5e2df', '#4baabb', '#376287'],
  ['#aad691', '#53a378', '#286859'],
  ['#d4caec', '#9684bd', '#564f82'],
  ['#ffe5a3', '#ecab3e', '#b07044'],
]
export const coats = ['#4c5570', '#edba7f', '#acc1df', '#e28456']
export const stripes = ['#2c344b', '#ac704d', '#6c779d', '#a94d3b']

function oval(c, color, x, y, w, h = w, a = 0) {
  c.fillStyle = color
  c.beginPath()
  c.ellipse(x, y, w, h, a, 0, 2 * pi)
  c.fill()
}
function rect(c, color, x, y, w, h, r = 0) {
  c.fillStyle = color
  if (!r) return c.fillRect(x, y, w, h)
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fill()
}
function star(c, color, x, y, r) {
  c.fillStyle = color
  c.beginPath()
  for (let i = 0; i < 8; i++) {
    const size = i % 2 ? r * 0.36 : r,
      a = (pi * i) / 4
    c.lineTo(x + size * Math.sin(a), y + size * Math.cos(a))
  }
  c.fill()
}

// The swatches and the model use the same seamless tiles.
const paper = ['#e69b83', '#abcfb2', '#50668a', '#c5745d']
function finish(c, id) {
  if (id === 0) {
    rect(c, paper[id], 0, 0, 256, 256)
    for (let x = 0; x < 256; x += 128) {
      rect(c, '#d78772', x, 0, 63, 256)
      rect(c, '#efb399', x + 7, 0, 3, 256)
      rect(c, '#efb399', x + 53, 0, 3, 256)
    }
  }
  if (id === 1 || id === 2) {
    rect(c, paper[id], 0, 0, 256, 256)
    for (const [x, y] of [
      [64, 64],
      [192, 192],
    ]) {
      if (id === 1) {
        for (const j of [-1, 1]) {
          oval(c, '#82b49b', x + 16 * j, y + 13, 24, 10, -j * 0.64)
          oval(c, '#82b49b', x + 13 * j, y - 9, 18, 8, -j * 0.9)
        }
        oval(c, '#dbe7bf', x, y - 31, 7)
      } else {
        star(c, '#fde7aa', x, y, 19)
        oval(c, '#a1b7d3', x + 40, y - 24, 5)
        oval(c, '#a1b7d3', x - 10, y - 54, 3)
        oval(c, '#a1b7d3', 256 - x, y, 6)
      }
    }
  }
  if (id === 3 || id === 7) {
    const brick = id === 3
    const colors = brick ? [paper[3], '#d18069', '#da9179'] : ['#e2ae7e', '#edba89', '#edbd96']
    const step = brick ? 128 : 256
    rect(c, brick ? '#ebbc9d' : '#cf956e', 0, 0, 256, 256)
    for (let j = 0; j < 4; j++) {
      for (let k = -1; k < 256 / step; k++) {
        const x = (k + (j % 2) / 2) * step
        rect(c, colors[(j + k + 1) % 3], x + 2, j * 64 + 2, step - 4, 60, 5)
      }
    }
  }
  if (id === 4) {
    rect(c, '#b37956', 0, 0, 256, 256)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const u = i < 2,
          x = (i % 2) * 128 + 1,
          y = (u ? 0 : 128) + 1
        const v = u === (i % 2 === 0)
        rect(
          c,
          j % 2 ? '#cc956c' : '#d9a276',
          x + (v ? 0 : j * 32),
          y + (v ? j * 32 : 0),
          v ? 126 : 30,
          v ? 30 : 126,
        )
      }
  }
  if (id === 5 || id === 6) {
    const clay = id === 5
    rect(c, clay ? '#f6cfac' : '#b0c6d6', 0, 0, 256, 256)
    for (let i = 0; i < 4; i++) {
      const x = (i % 2) * 128,
        y = i < 2 ? 0 : 128
      const tiles = clay ? ['#db8f72', '#e4a182'] : ['#6083a1', '#7494ae']
      rect(c, tiles[i === 0 || i === 3 ? 0 : 1], x + 2, y + 2, 124, 124, 7)
      if (clay) star(c, '#eeba9a', x + 64, y + 64, 26)
      else {
        oval(c, '#97b6c8', x + 47, y + 44, 25, 3, -0.69)
        oval(c, '#97b6c8', x + 49, y + 58, 13, 2, -0.69)
      }
    }
  }
  if (id === 8) {
    rect(c, '#fffdf6', 0, 0, 256, 256)
    for (const [x, y] of [
      [36, 48],
      [120, 139],
      [198, 94],
      [213, 231],
      [55, 202],
    ]) {
      oval(c, '#d9e7da', x - 6, y, 4, 12, -0.6)
      oval(c, '#d9e7da', x + 5, y - 3, 3.5, 13, 0.46)
    }
  }
  if (id === 9 || id === 11) {
    const stone = id === 9
    rect(c, stone ? '#c9b59e' : '#565d71', 0, 0, 256, 256)
    for (let i = 0; i < 9; i++) {
      const color = stone ? ['#e9d7bc', '#eedec8'] : ['#768194', '#687589']
      rect(c, color[i % 2], (i % 3) * 85 + 2, Math.floor(i / 3) * 85 + 2, 82, 82, 7)
    }
  }
  if (id === 10) {
    rect(c, '#71bfcc', 0, 0, 256, 256)
    for (const [x, y, r] of [
      [54, 30, 30],
      [69, 43, 13],
      [203, 87, 32],
      [130, 136, 40],
      [112, 152, 16],
      [176, 224, 38],
      [41, 195, 23],
    ]) {
      oval(c, '#b2e1dd', x, y, r, 3)
    }
  }
}

const tiles = new Map()
export function finishSample(cell) {
  if (!tiles.has(cell))
    tiles.set(
      cell,
      draw(256, 256, (c) => finish(c, cell)),
    )
  return tiles.get(cell)
}
let sheetURL
export function finishSheet() {
  sheetURL ??= draw(512, 512, (c) => {
    for (let i = 0; i < 8; i++)
      c.drawImage(finishSample(i), (i % 4) * 128, Math.floor(i / 4) * 128, 128, 128)
  }).toDataURL()
  return sheetURL
}

export function catPortrait(index) {
  const fur = coats[index]
  const ink = '#182537'
  return draw(192, 192, (c) => {
    c.lineWidth = 6
    c.lineCap = 'round'
    c.strokeStyle = fur
    for (const side of [-1, 1]) {
      c.beginPath()
      c.moveTo(96 + side * 73, 100)
      c.lineTo(96 + side * 72, 26)
      c.quadraticCurveTo(96 + side * 68, 12, 96 + side * 30, 54)
      c.fillStyle = fur
      c.fill()
      c.stroke()
      oval(c, '#ec9682', 96 + 57 * side, 55, 10, 20, 0.5 * side)
    }
    oval(c, fur, 96, 105, 82, 64)
    for (const i of [-1, 0, 1]) oval(c, stripes[index], 96 + i * 15, 57, 5, i ? 11 : 15, i * 0.2)
    for (const side of [-1, 1]) {
      oval(c, ink, 96 + side * 33, 104, 8, 11)
      oval(c, cream, 94 + side * 33, 100, 3)
      oval(c, '#ed947d', 96 + side * 51, 117, 10, 5)
      oval(c, cream, 96 + side * 9, 125, 14, 11)
      c.lineWidth = 4
      c.strokeStyle = cream
      for (const i of [0, 1]) {
        c.beginPath()
        c.moveTo(96 + side * 57, 126 + i * 8)
        c.lineTo(96 + side * 88, 122 + i * 22)
        c.stroke()
      }
    }
    oval(c, '#b95b56', 96, 117, 8, 5.5)
  })
}

function badge(id) {
  const t = towerOf(id)
  const [hi, mid, lo] = dyes[t]
  return draw(192, 192, (c) => {
    if (id % 4 === 0) {
      for (const x of [37, 137]) rect(c, oak, x, 131, 18, 48, 6)
      rect(c, lo, 30, 25, 132, 132, 50)
      for (let i = -2; i <= 2; i++) oval(c, mid, 96 + i * 24, 75 + i * i * 4, 25, 60, i * 0.14)
      rect(c, cream, 69, 63, 54, 47, 15)
      star(c, gold, 96, 86, 13)
      rect(c, lo, 23, 120, 146, 36, 14)
      rect(c, hi, 31, 106, 130, 31, 13)
      for (const x of [34, 158]) {
        rect(c, mid, x - 20, 81, 40, 65, 20)
        oval(c, hi, x, 100, 19)
      }
      return
    }
    rect(c, oak, 44, 153, 104, 22, 8)
    rect(c, gold, 51, 144, 90, 15, 7)
    if (t === 0) {
      oval(c, gold, 144, 99, 33, 24)
      c.globalCompositeOperation = 'destination-out'
      oval(c, umber, 145, 98, 14, 10)
      c.globalCompositeOperation = 'source-over'
      oval(c, gold, 48, 95, 15, 43, -0.53)
      oval(c, gold, 27, 65, 22, 11)
      oval(c, umber, 31, 62, 4)
      oval(c, mid, 96, 65, 25, 53)
      oval(c, hi, 96, 84, 14, 36)
      oval(c, gold, 96, 125, 51, 29)
      star(c, cream, 96, 124, 19)
    } else if (t === 1) {
      oval(c, mid, 96, 87, 60)
      oval(c, hi, 71, 60, 15)
      c.beginPath()
      c.ellipse(96, 87, 81, 20, -0.42, 0, pi)
      c.lineWidth = 11
      c.strokeStyle = gold
      c.stroke()
      star(c, gold, 146, 32, 20)
    } else if (t === 2) {
      for (let i = -2; i <= 2; i++) oval(c, i % 2 ? mid : hi, 96 + i * 21, 65, 17, 49, i * 0.52)
      rect(c, gold, 51, 79, 90, 72, 24)
      for (const x of [78, 114]) oval(c, umber, x, 109, 6)
      oval(c, umber, 96, 126, 5, 8)
    } else if (t === 3) {
      for (const i of [-1, 1, 0]) {
        c.save()
        c.translate(96 + i * 40, i ? 93 : 76)
        c.rotate(i * 0.39)
        c.fillStyle = i ? lo : mid
        c.fill(new Path2D('M0 -71 L26 -25 22 57 0 71 -22 57 -26 -25Z'))
        c.fillStyle = hi
        c.fill(new Path2D('M0 -71 L0 41 -26 -25Z'))
        c.restore()
      }
    } else {
      for (let i = 0; i < 12; i++) {
        const a = (i * pi) / 6
        oval(c, gold, 96 + Math.sin(a) * 62, 82 + Math.cos(a) * 62, 7, 15, -a)
      }
      oval(c, mid, 96, 82, 41)
      star(c, cream, 96, 82, 33)
    }
  })
}
const icons = new Map()
export function icon(id) {
  if (!icons.has(id)) {
    const slot = id % 4
    let art
    if (id < 0) art = catPortrait(-1 - id)
    else if (slot === 0 || slot === 2) art = badge(id)
    else
      art = draw(192, 192, (c) => {
        if (slot === 3) {
          c.translate(96, 94)
          c.rotate(-0.24)
          c.scale(1, 0.68)
          c.translate(-96, -96)
        }
        rect(c, oak, 6, 25, 180, 147, 7)
        rect(c, gold, 6, 21, 180, 145, 7)
        c.drawImage(textile(id), 13, 28, 166, 131)
      })
    icons.set(id, art.toDataURL())
  }
  return icons.get(id)
}
export function textile(id) {
  const t = towerOf(id)
  if (id % 4 === 3) {
    const [hi, mid, lo] = dyes[t]
    return draw(512, 256, (c) => {
      rect(c, lo, 0, 0, 512, 256)
      rect(c, hi, 9, 9, 494, 238)
      rect(c, mid, 15, 15, 482, 226)
      for (const x of [91, 256, 421]) {
        const r = x === 256 ? 1.25 : 0.8
        c.save()
        c.translate(x, 128)
        c.scale(r, r)
        if (t === 0 || t === 3) {
          c.rotate(pi / 4)
          rect(c, lo, -55, -55, 110, 110)
          rect(c, hi, -42, -42, 84, 84)
          star(c, mid, 0, 0, 38)
        } else {
          for (let i = 0; i < 8; i++) {
            c.rotate(pi / 4)
            oval(c, i % 2 ? hi : lo, 0, 43, t === 2 ? 15 : 8, 29)
          }
          oval(c, cream, 0, 0, 23)
        }
        c.restore()
      }
    })
  }
  const canvas = draw(width, height, (c) => drawPlace(c, [17, 12, 1, 5, 18][t]))
  return draw(400, 300, (c) => c.drawImage(canvas, 0, 90, width, 333, 0, 0, 400, 300))
}
