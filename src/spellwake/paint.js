import { surface, circle, gradient, grain } from '../landscape.js'
import { random } from '../rules.js'
export const palette = ['#ff5772', '#00d6a2', '#ffb329', '#9873ff']
function draw(c) {
  return {
    path(d, color, edge, width = 3) {
      const p = new Path2D(d)
      c.fillStyle = color
      c.fill(p)
      if (edge) {
        c.lineWidth = width
        c.strokeStyle = edge
        c.lineJoin = 'round'
        c.stroke(p)
      }
    },
    g: (y, h, ...colors) => gradient(c, y, h, ...colors),
    dot: (x, y, r, color) => circle(c, x, y, r, color),
    star(x, y, r, color) {
      c.save()
      c.translate(x, y)
      c.scale(r / 10, r / 10)
      c.fillStyle = color
      c.fill(new Path2D('M0 -11 Q1 -1 9 0 Q1 1 0 11 Q-1 1 -9 0 Q-1 -1 0 -11'))
      c.restore()
    },
  }
}
function hat(c) {
  const { path, g, star } = draw(c)
  path(
    'M44 155 Q74 125 183 141 Q232 145 219 175 Q192 216 64 197 Q12 187 44 155',
    g(136, 205, '#ae95ff', '#683bdb', '#2c146b'),
    '#351777',
    4,
  )
  path(
    'M54 173 Q74 148 96 78 Q109 33 161 41 L206 64 Q208 71 195 77 L162 83 Q159 107 198 158 Q136 201 54 173',
    g(35, 180, '#b7acff', '#8862fe', '#5926bd', '#2c1684'),
    '#321672',
    4,
  )
  path('M171 53 Q141 51 132 70 Q126 106 163 141 L198 158 Q148 82 169 81 L201 70Z', '#3f238e')
  path('M90 126 Q105 49 151 48 Q114 65 115 105Z', '#c4aaff')
  path(
    'M75 137 Q126 141 174 117 L187 143 Q152 171 62 163Z',
    g(120, 162, '#e37615', '#ffb328', '#ffe36a', '#dd6420'),
    '#673124',
    3,
  )
  path('M111 147 L131 119 L157 139 L137 168Z', '#ffda4d', '#923e2b', 3)
  path('M120 145 L132 132 L147 141 L136 156Z', '#ff4778', '#972656')
  star(130, 94, 16, '#ffed8d')
  star(109, 114, 7, '#fff5ba')
  star(164, 177, 8, '#e5d3ff')
  star(206, 89, 16, '#ffa700')
}
export function itemTexture(id) {
  const c = surface(384)
  c.scale(1.5, 1.5)
  const { path, g, dot, star } = draw(c)
  const tint = ['#ffe0d3', '#dbf2d6', '#ffedb7', '#ebe0ff'][id]
  c.fillStyle = g(0, 246, '#ffffff', '#fffbeb', tint)
  c.fillRect(0, 0, 256, 256)
  c.beginPath()
  c.roundRect(16, 15, 224, 222, 37)
  c.strokeStyle = '#fffdf7'
  c.lineWidth = 5
  c.stroke()
  c.fillStyle = '#6b312b28'
  c.beginPath()
  c.ellipse(129, 211, 63, 10, 0, 0, Math.PI * 2)
  c.fill()
  c.translate(128, 128)
  c.rotate([0.23, 0.18, -0.12, -0.13][id])
  c.translate(-128, -128)
  if (id === 0) {
    path(
      'M98 91 L98 70 L158 70 L158 91 A68 65 0 1 1 98 91',
      g(70, 212, '#fff4ed', '#ffbdc2', '#fb7794'),
      '#a43051',
      5,
    )
    path(
      'M70 133 Q96 104 130 115 Q165 125 182 112 C224 202 99 249 69 167 Q63 151 70 133',
      g(112, 209, '#ff5b61', '#ff1548', '#cf003c', '#850843'),
    )
    path('M70 133 Q96 104 130 115 Q165 125 182 112 Q148 149 70 133', '#ff9695')
    path(
      'M105 69 L101 35 Q129 25 155 35 L151 69Z',
      g(31, 69, '#ffbf62', '#d07523', '#893811'),
      '#833519',
      4,
    )
    path('M100 35 Q127 24 156 35 Q128 45 100 35', '#ffda95')
    path(
      'M93 61 Q128 54 163 61 L164 78 Q128 86 92 78Z',
      g(55, 85, '#ffefab', '#ffb122', '#f77912'),
      '#a53323',
      4,
    )
    path('M70 146 Q69 115 99 106 Q115 102 98 119 Q87 127 82 147 Q77 155 70 146', '#fffded')
    path('M89 177 Q119 211 165 174 Q154 205 113 197 Q92 192 89 177', '#ff5485')
    dot(145, 145, 8, '#ff98ae')
    dot(132, 163, 5, '#ff7f8c')
    dot(83, 162, 5, 'white')
    star(173, 145, 15, '#fff2b9')
    star(191, 83, 12, '#f38a35')
  } else if (id === 1) {
    path(
      'M66 92 L125 33 L187 81 L187 172 L128 219 L65 179Z',
      g(30, 210, '#68fff2', '#00cda0', '#007071'),
      '#075e63',
      5,
    )
    path('M66 92 L125 33 L105 100 L65 179Z', '#07bd90')
    path('M125 33 L187 81 L151 97 L105 100Z', '#74ffcb')
    path('M125 33 L187 81 L151 97Z', '#00d590')
    path('M187 81 L187 172 L150 156 L151 97Z', g(81, 170, '#00b77d', '#00717b'))
    path('M65 179 L105 100 L101 163 L128 219Z', '#00e6af')
    path('M101 163 L105 100 L151 97 L150 156Z', g(96, 172, '#30f8ad', '#00bd7b', '#008771'))
    path('M101 163 L150 156 L128 219Z', '#009d79')
    path('M67 91 L105 100 L185 81 L147 102 L107 105 L101 160 L98 104Z', '#d2ffe6')
    path('M75 88 L123 41 L102 83Z', '#dffff1')
    star(148, 109, 22, '#effffd')
    star(177, 53, 11, '#28c880')
    star(87, 162, 9, '#c7ffcd')
  } else if (id === 2) {
    const outline =
      'M128 35 Q139 33 143 46 L162 89 L209 95 Q231 98 214 117 L179 149 L187 196 Q190 216 171 207 L127 184 L84 207 Q64 217 68 194 L76 148 L42 117 Q26 98 47 94 L95 88 L114 46 Q119 34 128 35'
    path(outline, g(44, 204, '#ffea45', '#ffbe04', '#fb8105'), '#c36308', 5)
    path(
      'M126 52 L126 132 L164 94 L206 103 L166 140 L173 187 L126 159 L82 189 L92 138 L51 104 L104 100Z',
      '#ffe95a',
    )
    path('M126 52 L126 132 L93 136 L51 104 L105 100Z', '#fff78d')
    path('M126 132 L166 140 L173 187 L126 159Z', '#ffae03')
    path('M126 132 L206 103 L166 140Z', '#ffca12')
    path('M126 132 L92 138 L82 189Z', '#ffc22b')
    path('M112 87 L123 56 Q131 45 131 62 L125 89 Q113 103 112 87', '#fff')
    star(84, 111, 17, 'white')
    star(186, 60, 13, '#ffad0b')
  } else hat(c)
  grain(c, random(id), 6)
  return c.canvas
}

export function wizard(excited = false) {
  const c = surface(360)
  c.scale(360 / 256, 360 / 256)
  const { path, g, dot, star } = draw(c)
  const outline = '#251743'
  path(
    'M29 225 Q31 176 71 165 L182 164 Q220 181 225 227 Q119 265 29 225',
    g(160, 239, '#8974ff', '#4434b1'),
    outline,
    6,
  )
  path(
    'M59 123 Q20 166 63 182 L51 192 Q95 222 113 218 L104 234 Q173 240 209 183 L191 183 Q220 136 183 117Z',
    g(119, 220, '#a49ce4', '#fffce9', '#cac2ed'),
    outline,
    6,
  )
  path(
    'M69 130 Q65 91 128 91 Q185 87 189 126 C194 185 73 191 69 130',
    g(108, 162, '#eb855e', '#ffca89', '#ec7352'),
    outline,
    4,
  )
  if (excited) {
    star(96, 138, 15, outline)
    star(158, 138, 15, outline)
    star(96, 138, 10, '#fff483')
    star(158, 138, 10, '#fff483')
  } else {
    dot(96, 138, 9, outline)
    dot(158, 138, 9, outline)
    dot(94, 135, 3.5, 'white')
    dot(156, 135, 3.5, 'white')
  }
  dot(128, 174, 15, '#6d2948')
  path(
    'M128 157 Q101 141 86 163 Q79 175 63 171 Q91 206 129 170 Q163 201 192 169 Q177 175 164 158 Q148 144 128 157',
    '#fffbe5',
    '#ad796d',
    2,
  )
  path('M108 158 Q111 142 128 143 Q147 143 147 158 C147 178 105 178 108 158', '#ff9a67', '#cb5143', 3)
  c.save()
  c.translate(-23, -24)
  c.scale(1.13, 0.71)
  hat(c)
  c.restore()
  path(
    'M53 95 Q139 117 205 76 Q250 76 249 100 Q243 124 197 119 Q111 108 58 128 Q23 136 7 119 Q7 102 53 95',
    g(79, 131, '#9c73ff', '#6641e2', '#3d2486'),
    outline,
    5,
  )
  path('M65 105 Q150 120 205 83 Q144 132 65 105', '#dac3ff')
  star(38, 115, 12, '#fff3b0')
  star(190, 100, 9, '#fffac1')
  return c.canvas.toDataURL()
}
