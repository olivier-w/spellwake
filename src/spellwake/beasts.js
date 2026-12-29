import { CatmullRomCurve3, Vector3, TubeGeometry, MeshPhongMaterial, Mesh, DoubleSide } from 'three'
import {
  ball,
  group,
  cone,
  hoop,
  jewel,
  light,
  glow,
  gold,
  cream,
  pi,
  finish,
  clearModel,
} from './craft.js'

const midnight = '#211433',
  ice = '#8fefed',
  pearl = '#fff0cf',
  sides = [-1, 1]

// Taper each ring of the tube along its local normal. The radius can vary along
// the centerline, so a tusk, a curled horn and a tentacle keep a smooth outline.
function curl(parent, color, points, depth = 1) {
  const path = new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z)))
  const n = points.length * 4
  const geo = new TubeGeometry(path, n, 1, 10, false)
  const pos = geo.attributes.position
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * (points.length - 1),
      j = Math.min(points.length - 2, Math.floor(u))
    const r = points[j][3] + (points[j + 1][3] - points[j][3]) * (u - j)
    const p = path.getPointAt(i / n)
    for (let k = 0; k <= 10; k++) {
      const id = i * 11 + k
      pos.setXYZ(
        id,
        p.x + (pos.getX(id) - p.x) * r,
        p.y + (pos.getY(id) - p.y) * r,
        p.z + (pos.getZ(id) - p.z) * r * depth,
      )
    }
  }
  geo.computeVertexNormals()
  const body = new Mesh(
    geo,
    new MeshPhongMaterial({ color, specular: 0x372642, shininess: 25, side: DoubleSide }),
  )
  parent.add(body)
  return body
}
function crest(parent, x, y, z, r, color) {
  jewel(parent, gold, x, y, z, r * 0.84, r, r * 0.48)
  jewel(parent, color, x, y, z + r * 0.121, r * 0.57, r * 0.76, r * 0.46)
  light(parent, cream, x - r * 0.078, y + r * 0.116, z + r * 0.33, r * 0.1)
}
function eyes(head, x, y, z, size, color, parts) {
  const blink = group(head, 0, y, z)
  parts.eyes.push(blink)
  for (const d of sides) {
    const p = group(blink, d * x)
    p.scale.setScalar(size)
    p.rotation.y = d * 0.25
    ball(p, midnight, 0, 0, 0, 1.13, 1.23, 0.39)
    ball(p, gold, 0, -0.025, 0.05, 1, 1.13, 0.44)
    ball(p, color, 0, -0.02, 0.13, 0.93, 1.04, 0.39)
    ball(p, '#110c24', 0, 0.05, 0.225, 0.68, 0.86, 0.31)
    light(p, '#fffefa', -0.12, 0.23, 0.37, 0.217)
    light(p, cream, 0.149, -0.13, 0.373, 0.088)
  }
}
function feet(body, color, x, y, z) {
  for (const d of sides) {
    ball(body, color, d * x, y, z, 0.61, 0.55, 0.68)
    for (const k of [-1, 0, 1])
      ball(body, cream, d * x + 0.14 * k, y - 0.12, z + 0.28, 0.124, 0.215, 0.162, -0.5)
  }
}
function wings(parent, parts, kind, base, edge, tip) {
  for (const d of sides) {
    const wing = group(parent, d * 0.53, -0.24, -0.32)
    wing.scale.x = d
    parts.wings.push(wing)
    const dragon = kind === 'frost'
    for (let j = 0; j < 7; j++) {
      const x = 2.26 - j * 0.179,
        y = 1.49 - 0.361 * j
      const feather = j % 2 ? edge : base
      curl(
        wing,
        feather,
        [
          [0, 0, 0, 0.27],
          [0.8, 0.28 - j * 0.084, 0, 0.34],
          [x * 0.76, y * 0.65, 0.01, 0.23],
          [x, y, 0.14, 0.006],
        ],
        0.56,
      )
      if (dragon || j % 2 === 0)
        curl(wing, dragon ? ice : tip, [
          [0.29, 0, 0.17, 0.033],
          [x * 0.69, y * 0.56, 0.156, 0.052],
          [x, y, 0.14, 0.003],
        ])
    }
    for (let j = 0; j < 4; j++) {
      const x = 1.34 - 0.176 * j,
        y = 0.85 - 0.35 * j
      ball(
        wing,
        j % 2 ? edge : base,
        x * 0.58,
        y * 0.5,
        0.24,
        1.33 - j * 0.12,
        0.335,
        0.25,
        0,
        0,
        0.67 - j * 0.292,
      )
      jewel(wing, tip, x * 0.87, y * 0.85, 0.374, 0.137, 0.187, 0.064, 0, 0, -0.64)
    }
    curl(wing, gold, [
      [0.1, 0, 0.29, 0.08],
      [0.75, 0.56, 0.34, 0.068],
      [1.36, 0.93, 0.27, 0.024],
    ])
    crest(wing, 1.21, 0.85, 0.314, 0.28, tip)
  }
}
function dragon(parent, parts, storm) {
  const base = storm ? '#7136be' : '#198cbe',
    edge = storm ? '#cc81ff' : ice,
    gem = storm ? '#ffa640' : '#59e4ff'
  ball(parent, base, 0, -0.5, -0.11, 1.8, 1.66, 1.39)
  for (let i = 0; i < 4; i++) ball(parent, edge, 0, -0.5 - 0.193 * i, 0.56, 1.17 - 0.134 * i, 0.37, 0.42)
  if (!storm) wings(parent, parts, 'frost', base, '#2568ab', ice)
  feet(parent, base, 0.717, -0.916, 0.534)
  for (const k of storm ? [-1, 1, 0] : [0]) {
    if (k)
      curl(parent, base, [
        [k * 0.56, -0.76, -0.38, 0.52],
        [k * 1.45, -0.54, -0.37, 0.384],
        [k * 1.69, 0.215, -0.28, 0.4],
      ])
    const head = group(parent, k * 1.72, k ? 0.081 : 0.145, k ? -0.145 : 0.38)
    parts.heads.push(head)
    if (k) head.scale.setScalar(0.743)
    ball(head, base, 0, 0.054, 0, 1.94, 1.566, 1.56)
    for (const d of sides) {
      for (let j = 0; j < 3; j++) {
        jewel(
          head,
          j % 2 ? base : edge,
          d * (0.92 - j * 0.05),
          0.27 - j * 0.313,
          -0.18,
          0.432,
          0.957 - j * 0.115,
          0.363,
          0,
          0,
          d * (1.03 + j * 0.51),
        )
      }
      curl(head, storm ? gold : pearl, [
        [d * 0.53, 0.535, 0, 0.244],
        [d * 0.835, 0.96, -0.07, 0.15],
        [d * 0.84, 1.36, -0.18, 0.006],
      ])
      ball(head, gold, d * 0.686, 0.759, -0.017, 0.41, 0.135, 0.41, 0, 0, -d * 0.53)
      ball(head, edge, d * 0.527, 0.348, 0.647, 0.85, 0.175, 0.194, 0, d * 0.29, d * 0.36)
      for (let j = 0; j < 3; j++)
        ball(head, edge, d * (0.827 - 0.076 * j), -0.155 - 0.075 * j, 0.44 + j * 0.094, 0.064)
    }
    eyes(head, 0.476, 0.053, 0.61, 0.47, gem, parts)
    ball(head, midnight, 0, -0.495, 0.72, 1.15, 0.46, 0.78)
    const jaw = group(head, 0, -0.58, 0.73)
    parts.jaws.push(jaw)
    ball(jaw, edge, 0, 0, 0, 1.12, 0.365, 0.754)
    ball(head, base, 0, -0.31, 0.839, 1.221, 0.556, 0.799)
    for (const d of sides) {
      ball(head, midnight, d * 0.233, -0.224, 1.197, 0.107, 0.085, 0.036)
      cone(head, pearl, d * 0.394, -0.55, 1.057, 0.142, 0.25, 0.14, pi)
    }
    crest(head, 0, 0.518, 0.623, 0.491, gem)
    for (let j = -1; j <= 1; j++)
      jewel(head, edge, j * 0.246, 0.84, 0, 0.28, j ? 0.526 : 0.87, 0.334, 0, 0, -j * 0.49)
  }
}
function phoenix(parent, parts) {
  const scarlet = '#e32639',
    amber = '#ff8538',
    yellow = '#ffe359'
  for (const d of sides) {
    const wing = group(parent, d * 0.34, -0.296, -0.38)
    wing.scale.x = d
    parts.wings.push(wing)
    for (let j = 0; j < 5; j++) {
      const x = 1.67 + 0.2 * j
      const y = 1.776 - j * 0.475
      curl(
        wing,
        [scarlet, amber, yellow, amber, scarlet][j],
        [
          [0, 0, 0, 0.27],
          [0.88, 0.64 - j * 0.26, 0, 0.297],
          [x * 0.89, y * 0.68, 0.07, 0.224],
          [x, y, 0.14, 0.003],
        ],
        0.6,
      )
      curl(wing, yellow, [
        [0.457, 0.31 - j * 0.118, 0.218, 0.041],
        [x * 0.85, y * 0.634, 0.206, 0.074],
        [x, y, 0.144, 0.002],
      ])
    }
    for (let j = 0; j < 3; j++)
      curl(
        wing,
        j === 1 ? yellow : amber,
        [
          [0, 0, 0.097, 0.193],
          [0.65, -0.56, 0.075, 0.251],
          [1.26 + j * 0.197, -0.784 + 0.17 * j, 0.06, 0.119],
          [1.745 + j * 0.233, -1.146 + 0.179 * j, 0, 0.009],
        ],
        0.57,
      )
    glow(wing, 1.386, 0.251, 0.521, 2.37, '#f86218', 0.56)
  }
  ball(parent, scarlet, 0, -0.492, -0.15, 1.296, 1.72, 1)
  for (let j = 0; j < 3; j++)
    jewel(
      parent,
      j % 2 ? amber : yellow,
      0,
      -0.686 - j * 0.213,
      0.456,
      0.83 - j * 0.176,
      0.861 - j * 0.081,
      0.391,
    )
  crest(parent, 0, -0.59, 0.636, 0.643, '#de163e')
  const head = group(parent, 0, 0.237, 0.19)
  parts.heads.push(head)
  ball(head, scarlet, 0, 0, 0, 1.76, 1.384, 1.44)
  for (const d of sides) {
    for (let i = 0; i < 3; i++)
      curl(
        head,
        i === 1 ? yellow : amber,
        [
          [d * 0.426, -0.146 - i * 0.132, 0.377, 0.224],
          [d * 0.937, 0.031 - i * 0.228, 0.248, 0.145],
          [d * 1.19, 0.38 - i * 0.293, 0.036, 0.007],
        ],
        0.641,
      )
    curl(head, amber, [
      [d * 0.108, 0.084, 0.709, 0.106],
      [d * 0.736, 0.342, 0.611, 0.179],
      [d * 1.05, 0.694, 0.385, 0.006],
    ])
  }
  eyes(head, 0.412, -0.062, 0.618, 0.426, yellow, parts)
  curl(head, gold, [
    [0, -0.212, 0.676, 0.239],
    [0, -0.343, 0.954, 0.144],
    [0, -0.641, 1.061, 0.004],
  ])
  for (let i = -2; i <= 2; i++) {
    curl(head, i % 2 ? amber : yellow, [
      [i * 0.114, 0.513, 0.056, 0.202],
      [i * 0.263, 0.844, 0.019, 0.151],
      [i * 0.384 + 0.16, 1.34 - Math.abs(i) * 0.176, 0.012, 0.006],
    ])
  }
  crest(head, 0, 0.417, 0.587, 0.53, '#fe4421')
}
function owl(parent, parts) {
  const base = '#176582',
    edge = '#46c5bb',
    tip = '#c0ffe1'
  wings(parent, parts, 'wind', base, edge, tip)
  ball(parent, base, 0, -0.531, -0.099, 1.81, 1.81, 1.39)
  for (let j = 0; j < 3; j++)
    for (let k = -1; k <= 1; k++) {
      ball(
        parent,
        j % 2 ? tip : pearl,
        k * 0.249,
        -0.73 - 0.155 * j,
        0.56 - j * 0.05,
        0.354,
        0.489,
        0.208,
        0,
        0,
        k * 0.268,
      )
    }
  feet(parent, gold, 0.437, -1.163, 0.28)
  const head = group(parent, 0, 0.152, 0.186)
  parts.heads.push(head)
  ball(head, base, 0, 0.032, 0, 2.04, 1.72, 1.54)
  for (const d of sides) {
    for (let j = 0; j < 3; j++)
      curl(
        head,
        j === 1 ? tip : edge,
        [
          [d * 0.56, 0.322 - j * 0.28, -0.12, 0.246],
          [d * 1.015, 0.544 - 0.48 * j, 0, 0.222],
          [d * 1.384, 1.18 - 0.8 * j, 0.05, 0.008],
        ],
        0.483,
      )
    ball(head, pearl, d * 0.439, -0.042, 0.547, 1.082, 1.158, 0.506)
    ball(head, base, d * 0.558, 0.397, 0.806, 1.079, 0.226, 0.202, 0, d * 0.11, d * 0.448)
  }
  eyes(head, 0.47, -0.019, 0.768, 0.691, '#5dffee', parts)
  cone(head, gold, 0, -0.308, 0.964, 0.44, 0.629, 0.481, pi - 0.33)
  crest(head, 0, 0.49, 0.763, 0.423, tip)
  for (let i = -2; i <= 2; i++)
    curl(
      head,
      i % 2 ? edge : tip,
      [
        [i * 0.11, 0.668, 0.14, 0.155],
        [i * 0.213, 0.933, 0.05, 0.13],
        [i * 0.312, 1.336 - Math.abs(i) * 0.23, -0.132, 0.002],
      ],
      0.622,
    )
}
function ram(parent, parts) {
  const wool = '#e8c097',
    face = '#644456'
  ball(parent, face, 0, -0.48, -0.154, 2.17, 1.86, 1.69)
  for (const d of sides) {
    const horn = group(parent, d * 0.794, 0.253, 0)
    horn.scale.x = d
    const points = []
    for (let i = 0; i <= 27; i++) {
      const a = 2.69 - i * 0.266,
        r = 1 - i * 0.029
      const x = 0.747 + r * Math.cos(a),
        y = r * Math.sin(a)
      points.push([x, y, i * 0.021, 0.345 - i * 0.011])
      if (i % 2 === 0)
        ball(
          horn,
          i % 6 ? '#ac6130' : gold,
          x,
          y,
          i * 0.021,
          0.741 - i * 0.022,
          0.741 - i * 0.022,
          0.741 - i * 0.022,
        )
    }
    curl(horn, '#80352e', points)
    crest(horn, 0.77, 0.04, 0.63, 0.492, '#f67328')
    ball(parent, wool, d * 0.9, -0.795, 0.154, 0.932, 0.896, 0.956)
    jewel(parent, face, d * 0.799, -1.084, 0.482, 0.946, 0.779, 0.631)
  }
  const head = group(parent, 0, 0.021, 0.321)
  parts.heads.push(head)
  ball(head, face, 0, 0, 0, 1.984, 2.157, 1.616)
  for (let j = -2; j <= 2; j++)
    ball(head, wool, j * 0.365, 0.91 - 0.077 * j * j, 0.287, 0.775, 0.769, 0.796)
  eyes(head, 0.519, 0.018, 0.747, 0.435, '#ff983c', parts)
  ball(head, '#a26b5c', 0, -0.517, 0.787, 1.086, 0.73, 0.722)
  for (const d of sides) {
    ball(head, midnight, d * 0.196, -0.468, 1.127, 0.116, 0.164, 0.058, 0, 0, -d * 0.54)
    ball(head, wool, d * 0.545, 0.299, 0.813, 1.055, 0.246, 0.209, 0, d * 0.391, d * 0.377)
  }
  hoop(head, gold, 0, -0.761, 1.169, 0.483)
  crest(head, 0, 0.735, 0.784, 0.751, '#df3f24')
}
function kraken(parent, parts) {
  const body = '#702da9',
    lip = '#e773c2'
  for (const d of sides)
    for (let k = 0; k < 3; k++) {
      const arm = group(parent, d * 0.467, -0.605, -0.157 + k * 0.253)
      arm.scale.x = d
      parts.arms.push(arm)
      const x = 1.976 - k * 0.42,
        y = 1.391 - k * 0.82
      curl(arm, k % 2 ? '#9639bb' : body, [
        [0, 0, 0, 0.425],
        [x * 0.64, y * 0.4 - 0.377, 0, 0.301],
        [x + 0.208, y - 0.343, 0.038, 0.213],
        [x, y, 0.157, 0.152],
        [x - 0.249, y - 0.179, 0.251, 0.087],
        [x - 0.084, y - 0.33, 0.294, 0.009],
      ])
      for (let j = 1; j <= 4; j++)
        ball(arm, j % 2 ? lip : ice, x * j * 0.146, j * 0.065 * y - 0.22, 0.373 - 0.018 * j, 0.133)
    }
  const head = group(parent, 0, 0.12, 0.322)
  parts.heads.push(head)
  ball(head, body, 0, 0.13, 0, 2.3, 2.174, 1.79)
  for (const d of sides) {
    ball(head, lip, d * 0.519, -0.238, 0.678, 0.904, 0.934, 0.365)
    ball(head, body, d * 0.539, 0.138, 0.844, 1.159, 0.227, 0.236, 0, d * 0.231, d * 0.359)
    for (let j = 0; j < 3; j++)
      light(head, ice, d * (0.933 - j * 0.041), 0.257 + j * 0.151, 0.516, 0.082 - j * 0.014)
  }
  eyes(head, 0.514, -0.22, 0.831, 0.609, '#39ffd3', parts)
  hoop(head, lip, 0, -0.657, 0.846, 0.389, 0.364, 1.52)
  ball(head, midnight, 0, -0.646, 0.836, 0.344, 0.326, 0.141)
  hoop(head, gold, 0, 0.898, 0, 1.655, 1.405, 1.44, pi / 2)
  for (let j = -2; j <= 2; j++)
    jewel(head, gold, j * 0.336, 1.048, 0.699 - 0.055 * j * j, 0.385, 0.58, 0.254, 0, 0, -0.236 * j)
  crest(head, 0, 0.823, 0.769, 0.516, ice)
}

export function creature(scene, boss) {
  const root = group(scene)
  const parts = { heads: [], eyes: [], wings: [], jaws: [], arms: [] }
  switch (boss.id) {
    case 'wind':
      owl(root, parts)
      break
    case 'fire':
      phoenix(root, parts)
      break
    case 'tide':
      kraken(root, parts)
      break
    case 'stone':
      ram(root, parts)
      break
    default:
      dragon(root, parts, boss.id === 'storm')
  }
  const aura = glow(scene, 0, 0, -2, 5.8, boss.color, 0.63)
  const flare = glow(scene, 0, 0, 2, 5, '#fffac4', 0)
  const crown = group(scene, 0, 0, -1.48)
  for (let i = 0; i < 40; i++) {
    const a = (i * pi) / 20
    const size = i % 5 ? 0.073 : 0.283
    jewel(
      crown,
      i % 5 ? boss.color : cream,
      1.56 * Math.sin(a),
      1.56 * Math.cos(a),
      0,
      size * 0.49,
      size,
      0.065,
      0,
      0,
      -a,
    )
  }
  const orbs = group(scene)
  for (let i = 0; i < 30; i++) {
    const a = (i * pi) / 15
    light(
      orbs,
      i % 3 ? boss.color : cream,
      Math.sin(a) * 2.62,
      Math.cos(a) * 0.875,
      Math.cos(a) * 1.36,
      i % 3 ? 0.048 : 0.104,
    )
  }
  finish()
  return {
    update(t, charge, hurt, attack, vanish, aim, enraged) {
      const speed = charge ? 1.38 : 1
      crown.visible = enraged && vanish < 1
      crown.rotation.z = t * 0.44
      crown.scale.setScalar(1 - vanish)
      orbs.visible = charge && vanish < 1
      orbs.rotation.set(0, 0, 0.22 * Math.cos(t * 1.53))
      orbs.scale.setScalar((1 - 0.17 * Math.sin(3 * t)) * (1 - vanish))
      root.rotation.x = 0.04 + Math.sin(t * 2) * 0.038 + hurt * 0.36 - attack * 0.18
      root.rotation.y = 0.139 * Math.sin(t * 0.82) + aim * 0.18 + vanish ** 2 * 5
      root.rotation.z = 0.034 * Math.sin(t * 1.63) + hurt * 0.124 * Math.cos(t * 28)
      root.position.y = 0.063 * Math.sin(t * 2.46) + 0.089 * hurt - 0.111 * attack
      root.scale.setScalar((0.943 + 0.091 * attack - 0.108 * hurt) * (1 - vanish ** 3))
      root.visible = vanish < 1
      parts.heads.forEach((head, k) => {
        head.rotation.z = Math.sin(t * 1.55 + k) * 0.074
        head.rotation.y = 0.106 * Math.sin(t * 1.92 + k * 2.1) + aim * 0.116
      })
      parts.eyes.forEach(
        (eyes, k) =>
          (eyes.scale.y = 1 - 0.935 * Math.max(0, 1 - Math.abs(((t + k * 0.31) % 3.84) - 3.16) / 0.114)),
      )
      parts.jaws.forEach((jaw) => (jaw.position.y = -0.58 - 0.034 * Math.sin(t * 2) - attack * 0.239))
      parts.wings.forEach((wing, k) => {
        wing.rotation.z = (k ? 1 : -1) * (0.164 * Math.sin(t * 3.05 * speed) + 0.17 * attack)
        wing.rotation.y = (k ? 1 : -1) * 0.301 * Math.sin(t * 3.05 * speed + 0.7)
      })
      parts.arms.forEach(
        (arm, k) =>
          (arm.rotation.z = 0.147 * Math.sin(t * 2 + k * 1.66) + attack * 0.33 * (k < 3 ? -1 : 1)),
      )
      flare.material.opacity = Math.max(hurt * 0.74, attack * 0.29, Math.sin(vanish * pi) * 0.94)
      aura.material.opacity = (0.63 + 0.21 * Math.sin(t * 2.4) + 0.15 * charge) * (1 - vanish)
    },
    dispose() {
      scene.traverse((m) => {
        if (m.geometry?.type === 'TubeGeometry') m.geometry.dispose()
      })
      clearModel(scene)
    },
  }
}
