import { landscapeBase, surface } from './surfaces.js'
import { emptyPlot } from './vacant.js'
import {
  group,
  canopy,
  shadow,
  box,
  ball,
  drum,
  cone,
  vase,
  hoop,
  jewel,
  light,
  glow,
  pi,
  cream,
  gold,
  oak,
  umber,
} from './craft.js'
const white = '#fff6d8',
  red = '#c73d46',
  leaf = '#499461',
  chestnut = '#bd5b32',
  slate = '#44416e',
  stone = '#dab193',
  iron = '#3a3459',
  blue = '#3bc3de'
const sides = [-1, 1]

function house(p, color, roof, barn = false) {
  box(p, color, 0, 0.89, 0, 3.05, 1.77, 2.07)
  box(p, stone, 0, 0.12, 0, 3.24, 0.2, 2.2)
  for (const i of sides) {
    for (const j of sides) box(p, cream, 1.48 * i, 0.95, j, 0.12, 1.86, 0.13)
    box(p, roof, i * 0.87, 2.26, 0, 2.05, 0.18, 2.61, 0, 0, -i * 0.62)
    for (let row = 0; row < 6; row++) {
      const a = 0.153 + row * 0.273
      for (let j = -3; j <= 3; j++) {
        box(
          p,
          row % 2 ? roof : '#473455',
          i * (a + 0.066),
          2.978 - a * 0.714,
          j * 0.369,
          0.419,
          0.086,
          0.355,
          0,
          0,
          -i * 0.62,
        )
      }
    }
    box(p, gold, i * 0.87, 2.26, 1.32, 2.06, 0.11, 0.09, 0, 0, -i * 0.62)
    for (let j = -1; j <= 1; j++) {
      box(p, iron, 1.54 * i, 1, j * 0.54, 0.034, 0.68, 0.42)
      light(p, cream, 1.57 * i, 1, j * 0.54, 0.055, 0.56, 0.31)
    }
  }
  for (let j = 0; j < 10; j++) box(p, color, 0, 1.76 + j * 0.11, 0, 3.02 - j * 0.29, 0.116, 2.03)
  box(p, cream, 0, 0.84, 1.08, 1.56, 1.67, 0.09)
  box(p, barn ? red : oak, 0, 0.79, 1.15, 1.38, 1.55, 0.1)
  for (const i of sides) {
    box(p, umber, 1.1 * i, 1, 1.08, 0.5, 0.69, 0.07)
    box(p, '#ffd179', 1.1 * i, 1, 1.13, 0.35, 0.55, 0.06)
    box(p, cream, 1.1 * i, 1, 1.19, 0.055, 0.6, 0.04)
    box(p, cream, 1.1 * i, 0.99, 1.18, 0.43, 0.06, 0.04)
    glow(p, 1.1 * i, 1, 1.24, 1.28, '#ffac4c', 0.53)
    box(p, roof, 1.1 * i, 0.6, 1.18, 0.67, 0.13, 0.29)
    for (let j = -1; j <= 1; j++) {
      ball(p, leaf, 1.1 * i + j * 0.18, 0.72, 1.23, 0.25, 0.21, 0.25)
      ball(p, j ? cream : '#ff7185', 1.1 * i + j * 0.2, 0.8, 1.275, 0.117)
    }
    ball(p, gold, i * 0.118, 0.83, 1.23, 0.086)
    if (barn) box(p, white, 0, 0.8, 1.22, 0.089, 1.9, 0.06, 0, 0, i * 0.73)
  }
  for (let j = 0; j < 3; j++)
    box(p, stone, 0, 0.24 - j * 0.083, 1.28 + j * 0.218, 1.6 + j * 0.178, 0.103, 0.29)
  drum(p, gold, 0, 2.947, 0, 0.152, 2.75, 0.152, pi / 2)
  drum(p, cream, 0, 2.11, 1.08, 0.52, 0.14, 0.52, pi / 2)
  drum(p, slate, 0, 2.11, 1.16, 0.39, 0.09, 0.39, pi / 2)
  box(p, stone, 0.91, 2.56, -0.52, 0.43, 1.43, 0.44)
  box(p, roof, 0.91, 3.25, -0.52, 0.58, 0.17, 0.57)
}
function horse(p, coat, mane, dance, wings = false) {
  const head = group(p, 0.59, 1.26, 0)
  const tail = group(p, -0.64, 1, 0)
  ball(p, coat, 0, 0.89, 0, 1.52, 0.79, 0.7)
  ball(p, coat, -0.44, 0.92, 0, 0.83, 0.83, 0.76)
  ball(p, coat, 0.56, 1.21, 0, 0.56, 0.99, 0.57, 0, 0, -0.45)
  ball(head, coat, 0.25, 0.37, 0, 0.67, 0.66, 0.6)
  ball(head, coat, 0.53, 0.24, 0, 0.61, 0.43, 0.49, 0, 0, -0.38)
  ball(head, '#f8bc94', 0.73, 0.16, 0, 0.31, 0.35, 0.44)
  ball(tail, mane, -0.19, -0.33, 0, 0.31, 0.96, 0.34, 0, 0, -0.35)
  for (let k = 0; k < 6; k++) ball(head, mane, -0.27 + k * 0.079, -0.12 + 0.14 * k, 0, 0.32, 0.36, 0.39)
  for (const i of sides) {
    for (const j of sides) {
      const x = i * 0.47,
        z = j * 0.21
      drum(p, coat, x, 0.47, z, 0.195, 0.79)
      drum(p, white, x, 0.24, z, 0.2, 0.23)
      drum(p, umber, x + 0.022, 0.098, z, 0.231, 0.16, 0.214)
    }
    cone(head, coat, 0.17, 0.73, i * 0.16, 0.18, 0.37, 0.17, 0, 0, -0.29)
    ball(head, umber, 0.426, 0.392, i * 0.245, 0.119, 0.147, 0.096)
    ball(head, white, 0.45, 0.427, i * 0.29, 0.042)
    ball(head, umber, 0.85, 0.19, i * 0.126, 0.05)
    if (wings) {
      const wing = group(p, 0.16, 1.04, i * 0.28)
      for (let k = 0; k < 5; k++) {
        ball(
          wing,
          k % 2 ? cream : white,
          -0.38 + k * 0.08,
          0.34 - k * 0.076,
          i * (0.33 - k * 0.05),
          0.3,
          1.27,
          0.19,
          i * 0.41,
          0,
          0.87 + k * 0.134,
        )
      }
      dance.push((t) => {
        wing.rotation.x = i * (0.17 + 0.46 * Math.sin(t * 4))
      })
    }
  }
  if (!wings) {
    ball(p, white, -0.11, 1.12, 0, 0.71, 0.41, 0.82)
    ball(p, oak, -0.11, 1.17, 0, 0.61, 0.42, 0.75)
  } else jewel(head, gold, 0.44, 0.83, 0, 0.16, 0.69, 0.18, 0, 0, -0.46)
  const y = p.position.y
  dance.push((t, f) => {
    head.rotation.z = -0.13 + 0.18 * Math.sin(1.4 * t + y) - f * 0.33
    tail.rotation.x = 0.56 * Math.sin(t * 3)
    p.position.y = y + f * 0.28 + (wings ? 0.1 + 0.09 * Math.sin(t * 2) : 0)
  })
}
function animal(p, kind, dance) {
  const cow = kind === 'cow',
    dog = kind === 'dog',
    ram = kind === 'ram',
    sheep = kind === 'sheep' || kind === 'black' || ram
  const fur = cow || kind === 'sheep' ? white : ram ? '#ffd174' : kind === 'black' ? slate : '#c86c38'
  for (const i of sides) for (const j of sides) drum(p, umber, i * 0.34, 0.27, j * 0.23, 0.16, 0.51)
  ball(p, fur, 0, 0.66, 0, 1.25, 0.86, 0.88)
  if (sheep)
    for (let k = 0; k < 18; k++)
      ball(p, fur, 0.43 * Math.sin(k * 2.4), 0.6 + k * 0.021, 0.3 * Math.cos(k * 2.4), 0.52)
  const head = group(p, 0.57, 0.8, 0)
  ball(head, sheep ? umber : fur, 0, 0, 0, 0.7, 0.72, 0.74)
  ball(head, cow ? '#f78e99' : dog ? cream : '#a27364', 0.28, -0.13, 0, 0.34, 0.32, 0.48)
  for (const j of sides) {
    ball(head, umber, 0.24, 0.076, j * 0.222, 0.11)
    ball(head, umber, 0.11, 0.18, j * 0.38, 0.24, 0.18, 0.36, j * 0.42)
    if (ram) hoop(head, gold, -0.08, 0.16, j * 0.37, 0.54, 0.54, 1.33)
    if (cow) {
      cone(head, cream, -0.14, 0.42, j * 0.19, 0.2, 0.31)
      ball(p, umber, -0.14, 0.77, 0.37 * j, 0.63, 0.53, 0.17)
    }
  }
  if (dog) ball(p, cream, -0.61, 0.85, 0, 0.23, 0.62, 0.19, 0, 0, 0.58)
  dance.push((t, f) => (head.rotation.z = -0.26 + 0.29 * Math.sin(t * 1.7) + f * 0.67))
}
function tree(p, fruit) {
  canopy(p, 0, 2.07, 0, 1.12, fruit === '#ff93b0')
  drum(p, oak, 0, 0.86, 0, 0.28, 1.7)
  for (let k = 0; k < 8; k++) {
    const a = (pi * k) / 4
    ball(
      p,
      fruit === '#ff93b0' ? fruit : k % 2 ? leaf : '#8cb84a',
      0.59 * Math.sin(a),
      1.68 + (k % 3) * 0.27,
      0.59 * Math.cos(a),
      1.06,
      1.26,
      1.04,
    )
    ball(p, fruit, 1.04 * Math.sin(a), 1.6 + (k % 3) * 0.24, 1.04 * Math.cos(a), 0.26)
  }
  ball(p, fruit === '#ff93b0' ? white : '#88c963', 0, 2.32, 0, 1.45)
}
function fence(p, wall = false) {
  for (let i = -2; i <= 2; i++) {
    if (wall) {
      for (let k = 0; k < 3; k++)
        box(p, k % 2 ? stone : '#8c7391', i * 0.64 + (k % 2) * 0.17, k * 0.24 + 0.12, 0, 0.62, 0.23, 0.39)
    } else {
      box(p, white, i * 0.78, 0.44, 0, 0.16, 0.88, 0.16)
      cone(p, cream, i * 0.78, 0.95, 0, 0.22, 0.16)
    }
  }
  if (!wall) for (const y of [0.28, 0.67]) box(p, cream, 0, y, 0, 3.35, 0.11, 0.09)
}
function cart(p, color) {
  box(p, oak, 0, 0.42, 0, 1.42, 0.21, 0.83)
  for (const i of sides) {
    hoop(p, umber, 0, 0.36, i * 0.52, 0.71, 0.71, 1.9)
    drum(p, gold, 0, 0.36, i * 0.54, 0.14, 0.23, 0.14, pi / 2)
    box(p, chestnut, 0, 0.65, i * 0.39, 1.42, 0.31, 0.1)
  }
  for (let i = 0; i < 9; i++)
    ball(p, color, ((i % 3) - 1) * 0.36, 0.82 + (i % 2) * 0.11, (Math.floor(i / 3) - 1) * 0.21, 0.32)
}
function bird(p, color, dance) {
  ball(p, color, 0, 0.37, 0, 0.73, 0.58, 0.6)
  ball(p, color, 0.23, 0.71, 0, 0.43)
  cone(p, gold, 0.5, 0.68, 0, 0.17, 0.29, 0.24, 0, 0, -pi / 2)
  for (const j of sides) ball(p, umber, 0.34, 0.75, j * 0.153, 0.069)
  ball(p, color, -0.36, 0.54, 0, 0.21, 0.44, 0.37, 0, 0, 0.73)
  const a = p.rotation.y
  dance.push((t, f) => (p.rotation.y = a + 0.24 * Math.sin(t * 2) + f))
}
function pool(p, w, d) {
  drum(p, stone, 0, 0.08, 0, w, 0.16, d)
  drum(p, blue, 0, 0.17, 0, w - 0.22, 0.05, d - 0.22)
  surface(p, 10, 0, 0.198, 0, w - 0.24, d - 0.24, true)
  hoop(p, '#8eeffe', 0, 0.21, 0, w * 0.61, d * 0.63, 0.16, pi / 2)
}
function ship(p, big, dance) {
  vase(p, oak, 0, 0.21, 0, 2.26, 0.58, 0.92)
  box(p, gold, 0, 0.43, 0, 2.14, 0.076, 0.66)
  drum(p, umber, 0, 1.27, 0, 0.09, 2.08)
  for (let i = 0; i < 9; i++) {
    box(p, big ? red : white, -0.43 + i * 0.045, 0.66 + i * 0.17, 0, 0.82 - i * 0.09, 0.18, 0.16)
    box(p, cream, 0.38 - i * 0.039, 0.66 + i * 0.14, 0, 0.68 - i * 0.076, 0.15, 0.15)
  }
  box(p, big ? gold : red, 0.22, 2.21, 0, 0.47, 0.24, 0.07)
  dance.push((t) => (p.rotation.z = 0.075 * Math.sin(1.8 * t)))
}
function gems(p, color) {
  for (let i = -2; i <= 2; i++)
    jewel(
      p,
      i % 2 ? color : cream,
      i * 0.29,
      0.64,
      0,
      0.53,
      1.98 - Math.abs(i) * 0.4,
      0.56,
      0,
      0,
      -i * 0.21,
    )
}

// Each award has its own location, even if the player visits levels out of order.
const positions = [
  [],
  [
    [-1.5, -1.83, 1.05],
    [0.04, 3.45],
    [0.12, 0.7, 1.02],
    [1.16, -2.8],
    [3.17, 0.8],
    [2.82, -1.36],
    [-2.28, 1.79, 0.69],
    [-3.14, 0.17],
    [1.68, 2.25],
    [1.56, -0.52, 0.95],
  ],
  [
    [-1.47, -2, 0.96],
    [-2.6, 0.5],
    [-1.54, 2.53],
    [2.93, -0.5, 0.49],
    [2, 1.1],
    [0.07, 2.98],
    [2.15, 2.45],
    [0, 0.6, 1.18],
    [-3.48, -0.98],
    [1.34, -2.25],
  ],
  [
    [-2.56, -1.7],
    [2.35, 0.8],
    [2.46, -1.5],
    [-1.6, 2.53],
    [1.45, 0.41],
    [-3.3, 0.44],
    [0.07, -3.09],
    [0.12, 1.03],
    [1.74, 2.8, 0.54],
    [0, -0.39, 1.19],
  ],
  [
    [-2.09, -2.11, 0.77],
    [-1.96, 0.12],
    [2.95, 0.89],
    [-2.41, 1.54],
    [1.93, -1.56, 0.71],
    [-3.51, 0.45],
    [-1.1, -1.03],
    [0, 0],
    [0.22, -2.54],
    [0.62, 2.01, 1.15],
  ],
  [
    [-1.69, -2.08, 0.91],
    [-2.21, 0.79, 0.76],
    [0.15, 3.55],
    [-1.42, 2, 0.82],
    [0.35, 2.06, 0.72],
    [2.34, 1.3],
    [2.34, 1.34],
    [-3.25, -0.18],
    [1.9, -2.31],
    [0.03, -0.3, 1.21],
  ],
  [
    [-1.64, -1.89],
    [3.22, 0.35],
    [-0.5, 0.19],
    [1.58, 1.91],
    [1.58, -0.19],
    [-3.35, 0.12],
    [-1.99, 2.49],
    [0.05, 3.19],
    [1.59, -2.24],
    [0, 0],
  ],
  [
    [0, -2.4, 1.12],
    [0, 2],
    [0, -2.19],
    [0, 2.47],
    [0, 2.55, 0.7],
    [0, -1.19],
    [3.48, 0.14],
    [0, 1.11],
    [0, -0.31],
    [0, -2.43],
  ],
]
function furnish(p, a, i, dance, accent) {
  const at = (x, z, s = 1, angle = 0, y = 0) => {
    const q = group(p, x, y, z)
    q.scale.setScalar(s)
    q.rotation.y = angle
    return q
  }
  if (i === 0 && a !== 3) {
    const roofing = [null, '#5d4168', '#cc5133', null, '#16768f', '#356e56', '#893945', '#3f478b'][a]
    house(p, [null, red, '#ffaa58', null, '#56aeab', '#ddddad', '#8b5b67', stone][a], roofing, a === 1)
    if (a === 6) {
      box(p, iron, 0, 0.82, 1.26, 1.49, 1.46, 0.12)
      for (let k = -3; k <= 3; k++)
        light(p, k % 2 ? gold : '#ff5b1b', 0.157 * k, 0.71, 1.33, 0.18, 1.06 - 0.081 * Math.abs(k), 0.12)
      glow(p, 0, 0.65, 1.68, 3, '#ff922e', 0.87)
    }
    if (a === 7) {
      for (let j = -3; j <= 3; j++) box(p, gold, j * 0.41, 1.72, 1.24, 0.076, 0.11, 0.15, 0, 0, pi / 4)
      for (const j of sides) {
        drum(p, cream, 1.4 * j, 0.94, 1.29, 0.191, 1.69)
        for (const y of [0.16, 1.73]) drum(p, gold, 1.4 * j, y, 1.29, 0.28, 0.16)
      }
    }
    for (let j = 0; j < 5; j++) {
      const puff = glow(p, 0.91, 3.35, -0.52, 0.8, '#ffd5a4', 0.32)
      dance.push((t) => {
        const f = (t * 0.37 + j / 5) % 1
        puff.position.set(0.91 + f * 0.73 + 0.115 * Math.sin(t * 2 - j), 3.35 + f * 1.66, -0.52)
        puff.scale.setScalar(0.47 + f)
        puff.material.opacity = (1 - f) * 0.38
      })
    }
  }
  const barn = a === 1
  if (barn) {
    if (i === 1) fence(p)
    if (i === 2 || i === 6 || i === 9)
      horse(p, i === 2 ? chestnut : white, i === 9 ? gold : umber, dance, i === 9)
    if (i === 3)
      for (let k = 0; k < 3; k++) {
        const x = (k - 1) * 0.49,
          y = k === 1 ? 0.98 : 0.34
        box(p, '#ffcf52', x, y, 0, 0.91, 0.61, 0.84)
        for (const j of sides) box(p, chestnut, x + j * 0.26, y, 0, 0.06, 0.64, 0.85)
      }
    if (i === 4) {
      box(p, oak, 0, 0.26, 0, 1.34, 0.52, 0.64)
      box(p, blue, 0, 0.54, 0, 1.18, 0.07, 0.49)
    }
    if (i === 5 || i === 8) {
      for (const j of sides) box(p, white, 0.61 * j, 0.52, 0, 0.14, 1.04, 0.16)
      for (let k = -3; k <= 3; k++) box(p, k % 2 ? red : white, 0.2 * k, 0.81, 0, 0.2, 0.13, 0.19)
      if (i === 8) ball(p, oak, 0, 0.88, 0, 0.8, 0.58, 0.73)
    }
    if (i === 7) cart(p, red)
  }
  if (a === 2) {
    if (i === 1 || i === 2 || i === 6) {
      box(p, oak, 0, 0.11, 0, 1.96, 0.23, 1.4)
      for (let j = 0; j < 24; j++) {
        const x = ((j % 6) - 2.5) * 0.311,
          z = (Math.floor(j / 6) - 1.5) * 0.32
        if (i === 2) {
          ball(p, '#ff8120', x, 0.37, z, 0.36, 0.31, 0.31)
          drum(p, leaf, x, 0.56, z, 0.059, 0.12)
        } else {
          drum(p, i === 1 ? gold : leaf, x, 0.54, z, 0.08, 0.91)
          ball(p, i === 1 ? cream : '#ffdb25', x, 0.98 + 0.09 * Math.sin(j), z, 0.16, 0.47, 0.17)
        }
      }
    }
    if (i === 3) house(p, stone, red, true)
    if (i === 4)
      for (let j = -1; j <= 1; j++) {
        const q = at(j * 0.61, j * 0.27, 0.76, j)
        bird(q, j ? white : chestnut, dance)
        ball(q, red, 0.23, 0.95, 0, 0.23)
      }
    if (i === 5) {
      drum(p, oak, 0, 0.86, 0, 0.13, 1.72)
      box(p, red, 0, 1.27, 0, 1.23, 0.19, 0.24)
      box(p, slate, 0, 1.05, 0, 0.55, 0.5, 0.36)
      ball(p, cream, 0, 1.65, 0, 0.57)
      cone(p, gold, 0, 2, 0, 0.96, 0.38)
      for (const j of sides) ball(p, umber, j * 0.1, 1.69, 0.25, 0.062)
    }
    if (i === 7) animal(p, 'cow', dance)
    if (i === 8 || i === 9) {
      drum(p, i === 8 ? red : white, 0, 1.37, 0, 1.33, 2.74)
      cone(p, accent, 0, 3.14, 0, 1.81, 1.03)
      for (const y of [0.3, 1.2, 2.5]) drum(p, gold, 0, y, 0, 1.39, 0.11)
      if (i === 9) {
        const wheel = group(p, 0, 2.48, 0.89)
        for (let k = 0; k < 4; k++) {
          const blade = group(wheel)
          blade.rotation.z = (k * pi) / 2
          box(blade, oak, 0, 0.91, 0, 0.11, 1.82, 0.13)
          box(blade, cream, 0.2, 1.24, 0, 0.38, 1.13, 0.093)
          box(blade, oak, 0.38, 1.24, 0.053, 0.037, 1.16, 0.038)
          for (let j = 0; j < 6; j++) box(blade, chestnut, 0.2, 0.69 + j * 0.22, 0.051, 0.4, 0.031, 0.039)
        }
        ball(wheel, gold, 0, 0, 0.13, 0.37)
        dance.push((t) => (wheel.rotation.z = t * 0.74))
      }
    }
  }
  if (a === 3) {
    if (i === 0 || i === 2 || i === 6) tree(p, i === 0 ? '#d8fb55' : i === 2 ? '#ff93b0' : '#ff9165')
    if (i === 1)
      for (const j of sides) {
        const q = at(0.53 * j, 0)
        for (let k = 0; k < 5; k++)
          drum(q, k % 2 ? gold : cream, 0, 0.13 + k * 0.23, 0, 0.95 - 0.066 * k, 0.22)
        ball(q, umber, 0, 0.42, 0.418, 0.21)
      }
    if (i === 3) cart(p, '#963e95')
    if (i === 4) {
      const swarm = group(p, 0, 1.92, 0)
      for (let k = 0; k < 8; k++) {
        const q = group(swarm, 0.92 * Math.sin(k * 2), Math.cos(k) * 0.27, 0.83 * Math.cos(k * 2))
        ball(q, gold, 0, 0, 0, 0.34, 0.22, 0.23)
        drum(q, umber, 0, 0, 0, 0.227, 0.081, 0.227, 0, 0, pi / 2)
        for (const j of sides) ball(q, white, 0, 0.14, 0.093 * j, 0.13, 0.18, 0.14)
      }
      dance.push((t) => (swarm.rotation.y = t))
    }
    if (i === 5) {
      drum(p, oak, 0, 0.5, 0, 1, 1)
      for (const y of [0.18, 0.8]) drum(p, gold, 0, y, 0, 1.03, 0.07)
      drum(p, umber, 0, 1.32, 0, 0.16, 0.69)
      box(p, chestnut, 0, 1.63, 0, 1.23, 0.12, 0.13)
    }
    if (i === 7) {
      for (const j of sides) box(p, oak, 0.62 * j, 0.36, 0, 0.12, 0.72, 0.93)
      box(p, white, 0, 0.77, 0, 1.88, 0.13, 1.06)
      for (const j of sides) box(p, red, 0.41 * j, 0.85, 0, 0.29, 0.035, 1.06)
      vase(p, gold, 0, 1, 0, 0.34, 0.35)
    }
    if (i === 8) house(p, gold, red)
    if (i === 9) {
      drum(p, stone, 0, 0.98, 0, 0.25, 1.96)
      gems(at(0, 0, 1, 0, 1.29), blue)
      glow(p, 0, 2, 0, 3, '#91fbff', 0.68)
    }
  }
  if (a === 4) {
    if (i === 1)
      for (let k = -5; k <= 5; k++) box(p, k % 2 ? stone : chestnut, 0, 0.38, k * 0.31, 1.29, 0.16, 0.29)
    if (i === 2) {
      vase(p, oak, 0, 0.26, 0, 1.47, 0.45, 0.76)
      box(p, cream, 0, 0.43, 0, 0.19, 0.11, 0.85)
    }
    if (i === 3)
      for (const j of sides) {
        drum(p, oak, j * 0.52, 0.69, 0, 0.13, 1.39)
        light(p, cream, j * 0.52, 1.48, 0, 0.29)
        glow(p, j * 0.52, 1.47, 0, 0.9, '#ffad58', 0.52)
      }
    if (i === 4 || i === 9) ship(p, i === 9, dance)
    if (i === 5)
      for (let k = 0; k < 12; k++)
        cone(p, leaf, Math.sin(k) * 0.39, 0.47, 0.13 * k, 0.22, 0.88 + (k % 3) * 0.24)
    if (i === 6)
      for (const j of sides) {
        drum(p, oak, 0, 0.72, j * 0.38, 0.64, 0.85)
        drum(p, gold, 0, 0.83, j * 0.38, 0.67, 0.08)
      }
    if (i === 7) {
      const flock = group(p, 0, 2.73, 0)
      for (let k = 0; k < 4; k++)
        for (const j of sides)
          box(
            flock,
            white,
            Math.cos(k * 2) * 2.39 + j * 0.19,
            0.33 * k,
            Math.sin(k * 2) * 2.39,
            0.46,
            0.071,
            0.22,
            0,
            0,
            j * 0.46,
          )
      dance.push((t) => (flock.rotation.y = t * 0.37))
    }
    if (i === 8) {
      for (let k = 0; k < 6; k++)
        drum(p, k % 2 ? red : white, 0, 0.24 + k * 0.47, 0, 1.51 - k * 0.11, 0.48)
      light(p, cream, 0, 3, 0, 0.71, 0.84, 0.74)
      drum(p, iron, 0, 2.72, 0, 1.49, 0.128)
      for (let j = 0; j < 6; j++) {
        const a = (j * pi) / 3
        drum(p, gold, 0.49 * Math.sin(a), 3.09, 0.49 * Math.cos(a), 0.067, 0.72)
        box(p, iron, 0.565 * Math.sin(a), 1.96, 0.565 * Math.cos(a), 0.23, 0.42, 0.09, 0, a)
      }
      const lamp = group(p, 0, 3.16, 0)
      for (let j = 1; j < 6; j++) glow(lamp, 0, 0, 0.39 * j, 0.57 + j * 0.18, '#fff3a4', 0.61 - j * 0.086)
      dance.push((t) => (lamp.rotation.y = t * 0.95))
      cone(p, accent, 0, 3.63, 0, 1.45, 0.7)
      glow(p, 0, 3, 0, 2.5, '#ffe85c', 0.8)
    }
  }
  if (a === 5) {
    if (i === 1 || i === 3 || i === 4 || i === 9)
      animal(p, { 1: 'sheep', 3: 'black', 4: 'dog', 9: 'ram' }[i], dance)
    if (i === 2) fence(p, true)
    if (i === 5) pool(p, 2.65, 2.45)
    if (i === 6) for (let k = -1; k <= 1; k++) bird(at(k * 0.54, k * 0.4, 0.58, 0.47, 0.18), gold, dance)
    if (i === 7) cart(p, white)
    if (i === 8)
      for (let k = -1; k <= 1; k++) {
        drum(p, oak, k * 0.91, 0.39, 0, 0.24, 0.76)
        for (let j = 0; j < 3; j++)
          cone(p, j % 2 ? leaf : '#21635c', k * 0.91, 0.98 + j * 0.64, 0, 1.56 - j * 0.24, 1.81)
      }
  }
  if (a === 6) {
    if (i === 1 || i === 6) gems(p, i === 1 ? '#fa7ce6' : '#66edff')
    if (i === 2) {
      drum(p, iron, 0, 0.4, 0, 0.73, 0.8)
      box(p, slate, 0, 0.8, 0, 1.42, 0.39, 0.71)
      cone(p, iron, 0.93, 0.86, 0, 0.32, 0.52, 0.38, 0, 0, -pi / 2)
    }
    if (i === 3) {
      drum(p, umber, 0, 0.16, 0, 2.35, 0.33, 1.84)
      light(p, '#ff8c26', 0, 0.35, 0, 2.12, 0.23, 1.61)
      glow(p, 0, 0.59, 0, 2.73, '#ff5e29', 0.72)
    }
    if (i === 4) {
      for (let k = 0; k < 6; k++) ball(p, k % 2 ? red : oak, 0, 0.24 + 0.13 * k, 0, 1.4, 0.24, 0.95)
      cone(p, iron, -0.8, 0.64, 0, 0.39, 0.72, 0.33, 0, 0, pi / 2)
    }
    if (i === 5)
      for (let k = 0; k < 6; k++) {
        const x = ((k % 3) - 1) * 0.43,
          y = 0.24 + 0.45 * Math.floor(k / 3)
        drum(p, oak, x, y, 0, 0.45, 1.25, 0.45, pi / 2)
        drum(p, stone, x, y, 0.63, 0.34, 0.05, 0.34, pi / 2)
      }
    if (i === 7) cart(p, slate)
    if (i === 8)
      for (let k = -6; k <= 6; k++)
        box(
          p,
          k % 2 ? red : gold,
          1.03 * Math.sin(k * 0.26),
          2.45 * Math.cos(k * 0.26),
          0,
          0.39,
          0.73,
          0.47,
          0,
          0,
          -0.26 * k,
        )
    if (i === 9) {
      const hammer = at(-0.5, 0.1, 1, 0, 1.92)
      drum(hammer, gold, 0, 0.58, 0, 0.14, 1.19)
      box(hammer, iron, 0, 0, 0, 1.17, 0.53, 0.55)
      jewel(hammer, gold, 0, 0, 0.28, 0.32)
      dance.push((t) => {
        hammer.rotation.z = 0.37 * Math.cos(t * 2)
        hammer.position.y = 1.86 + 0.47 * Math.sin(t * 2)
      })
    }
  }
  if (a === 7) {
    if (i === 1)
      for (const j of sides)
        for (let k = 0; k < 8; k++) {
          ball(p, leaf, j * (2.19 + 0.16 * Math.sin(k)), 0.39, k * 0.34 - 1.43, 0.83)
          ball(p, red, j * 2.19, 0.79, k * 0.34 - 1.43, 0.24)
        }
    if (i === 2)
      for (const j of sides) {
        drum(p, stone, j * 2.34, 1.69, 0, 1.36, 3.38)
        for (const y of [0.26, 2.25, 3.24]) drum(p, gold, j * 2.34, y, 0, 1.42, 0.16)
        box(p, iron, j * 2.34, 2.76, 0.66, 0.27, 0.64, 0.1)
        for (let i = 0; i < 4; i++) {
          const r = 1.9 - i * 0.409
          cone(p, accent, j * 2.34, 3.85 + i * 0.364, 0, r, 1.15)
          drum(p, gold, j * 2.34, 3.3 + i * 0.364, 0, r, 0.057)
        }
        for (let i = 0; i < 7; i++) {
          const angle = i * 0.898
          const x = j * 2.34 + Math.sin(angle) * 0.684,
            z = Math.cos(angle) * 0.684
          box(p, iron, x, 2.73, z, 0.295, 0.657, 0.04, 0, angle)
          box(p, '#ffca56', x * 1.009, 2.74, z * 1.02, 0.174, 0.496, 0.052, 0, angle)
        }
        ball(p, gold, j * 2.34, 5.49, 0, 0.21)
      }
    if (i === 3) pool(p, 3.15, 2.27)
    if (i === 4) {
      bird(at(0, 0, 1, 0, 0.13), white, dance)
      ball(p, white, -0.32, 0.64, 0, 0.43, 0.72, 0.62, 0, 0, 0.59)
    }
    if (i === 5)
      for (const j of sides) {
        drum(p, gold, 1.65 * j, 1.36, 0, 0.07, 2.72)
        box(p, red, 1.65 * j, 1.86, 0, 0.71, 1.45, 0.07)
        jewel(p, gold, 1.65 * j, 1.87, 0.054, 0.38, 0.82, 0.15)
      }
    if (i === 6) {
      vase(p, stone, 0, 0.74, 0, 0.55, 1.48)
      jewel(p, gold, 0, 2.08, 0, 0.86, 1.73)
      hoop(p, cream, 0, 2.1, 0, 1.54)
    }
    if (i === 7)
      for (const j of sides) {
        const lion = at(j * 1.37, 0, 0.76, -pi / 2, 0.35)
        drum(p, stone, j * 1.37, 0.19, 0, 0.94, 0.38)
        ball(lion, gold, 0.39, 0.93, 0, 0.64, 1.17, 1.06)
        animal(lion, 'dog', dance)
      }
    if (i === 8) {
      box(p, gold, 0, 1, -0.24, 1.25, 2, 0.28)
      box(p, red, 0, 1.21, -0.09, 1, 1.29, 0.08)
      box(p, red, 0, 0.48, 0.21, 1.24, 0.46, 0.76)
      for (const j of sides) box(p, gold, j * 0.56, 0.57, 0.22, 0.21, 0.94, 0.85)
      jewel(p, gold, 0, 2.13, -0.22, 0.44, 0.57)
    }
    if (i === 9) {
      const beacon = group(p, 0, 4.37, 0)
      for (let k = 0; k < 4; k++) jewel(beacon, gold, 0, 0, 0, 0.48, 2.26, 0.48, 0, 0, (k * pi) / 4)
      glow(beacon, 0, 0, 0, 3.43, '#fff19f', 0.84)
      dance.push((t) => {
        beacon.rotation.y = t
        beacon.position.y = 4.28 + 0.21 * Math.sin(t * 1.5)
      })
    }
  }
}

export function district(scene, area, items, style) {
  const g = group(scene),
    latest = group(g)
  const dance = []
  const accent = ['#22556a', '#843d90', '#dd7238'][style]
  const field = ['#5daa61', '#b387bd', '#eba449'][style]
  const ground = area === 4 ? blue : area === 6 ? slate : area === 7 ? stone : field
  vase(g, '#472e50', 0, -0.62, 0, 9.42, 1.03, 9.42)
  drum(g, gold, 0, -0.24, 0, 9.52, 0.12)
  drum(g, ground, 0, -0.11, 0, 9.48, 0.22)
  landscapeBase(g, area, style, dance)
  if (area === 4) {
    surface(g, 9, -1.1, 0.3, -1.86, 5.08, 3.19, true)
    drum(g, stone, -1.1, 0.15, -1.86, 5.12, 0.29, 3.24)
    for (let i = 0; i < 19; i++)
      ball(g, '#8beaff', Math.cos(i * 2) * 3.25, 0.013, Math.sin(i * 2) * 3.41, 0.55, 0.028, 0.08)
  }
  for (let i = 0; i < 44; i++) {
    const a = (i * pi) / 22,
      x = Math.sin(a) * 4.4,
      z = Math.cos(a) * 4.4
    box(g, i % 2 ? stone : cream, x, 0.015, z, 0.6, 0.13, 0.33, 0, a)
    if (i % 2) jewel(g, gold, x, -0.68, z, 0.22, 0.44, 0.21)
    if (area === 4 || z > 2.67) continue
    ball(g, i % 2 ? leaf : accent, x * 0.94, 0.16, z * 0.94, 0.77, 0.62, 0.78)
    for (let k = -1; k <= 1; k++)
      ball(g, i % 3 ? cream : gold, x * 0.94 + k * 0.12, 0.48 - 0.085 * Math.abs(k), z * 0.94, 0.113)
  }
  if (!items.length) emptyPlot(g, area, dance)
  else if (area !== 4)
    for (let k = 0; k < 13; k++)
      drum(g, stone, 0.26 * Math.sin(k), 0.009, 3.97 - k * 0.46, 0.64, 0.038, 0.41)
  for (const id of items) {
    const [x, z, s = 1] = positions[area][id]
    const p = group(id === items.at(-1) ? latest : g, x, area === 4 && id === 0 ? 0.29 : 0, z)
    p.rotation.y = x > 0 ? -0.21 : 0.21
    if (
      (area === 5 && [1, 3, 4, 9].includes(id)) ||
      (area === 2 && id === 7) ||
      (area === 1 && [2, 6, 9].includes(id))
    )
      p.rotation.y = -0.41
    p.scale.setScalar(s)
    furnish(p, area, id, dance, accent)
    if (area !== 4 || id === 0)
      shadow(p, 0, 0.018, 0, id === 0 ? 4.33 : 2.56, id === 0 ? 3.12 : 1.85, 0.87)
  }
  return {
    g,
    latest,
    n: items.length,
    style,
    update(t, f, arrival) {
      latest.position.y = 2.38 * arrival
      for (const update of dance) update(t, f)
    },
  }
}
