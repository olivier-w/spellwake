// Silhouettes carry the match information alongside the four familiar colors.
export const sets = [
  'potion emerald star hat',
  'berry leaf lantern cap',
  'flame crystal bell snow',
  'shell fish anchor pearl',
  'kite feather sun cloud',
  'heart eye crown moon',
  'apple leaf shoe boot',
  'shield feather bell mountain',
  'berry pear pumpkin cap',
  'apple wind sun berry',
  'peach pear apple grape',
  'heart leaf honey bee',
  'shell wave lantern anchor',
  'fish pearl sun sail',
  'berry bell shoe cloud',
  'kite mountain feather snow',
  'flame crystal key eye',
  'hammer emerald flame shield',
  'heart key crown tower',
  'shield eye star moon',
].map((s) => s.split(' '))
const colors = [
  ['#ffbba5', '#ff4166', '#ca0948', '#741338'],
  ['#8cffe4', '#06cd9d', '#00877e', '#074a55'],
  ['#fff092', '#ffc324', '#fc7903', '#a94c0b'],
  ['#e3ccff', '#996aff', '#6033c6', '#301466'],
]
export function relic(c, id, name, draw) {
  const [pale, base, shade, ink] = colors[id]
  const { path, g, dot, star } = draw(c)
  const shine = '#fff9de',
    gold = '#ffcb46',
    bronze = '#9c4723',
    wood = '#984929'
  const jewel = g(46, 215, pale, base, shade)
  const metal = g(60, 193, '#fff8af', '#ffcc36', '#ee7020')
  const body = (d, fill = jewel) => path(d, fill, ink, 5)
  const trim = (d) => path(d, metal, bronze, 4)
  const rim = (x, y, r) => {
    dot(x, y, r + 4, ink)
    dot(x, y, r, jewel)
  }
  const gleam = (x, y) => {
    dot(x, y, 9, '#ffffffbf')
    dot(x + 9, y + 13, 4, shine)
  }
  const stalk = () => {
    path('M123 95Q125 62 111 40L128 36Q144 62 135 96Z', wood, '#673226')
    path('M132 73Q136 32 190 39Q174 79 132 73', '#7cdc44', '#216642', 4)
    path('M132 73L175 47 149 71Z', '#35954a')
  }
  c.save()
  switch (name) {
    case 'apple':
    case 'peach':
    case 'pear':
    case 'pumpkin':
      stalk()
      body(
        name === 'pear'
          ? 'M105 71Q135 52 151 77C160 121 202 125 193 176C186 230 65 228 61 171C56 127 93 125 105 71Z'
          : 'M129 81C48 46 20 139 81 202Q100 218 129 206Q163 220 182 196C236 123 196 48 129 81Z',
      )
      if (name === 'pumpkin') {
        body('M124 79C50 63 55 220 127 209C187 221 212 68 124 79Z')
        body('M125 78C93 84 88 209 126 211C166 211 159 75 125 78Z')
      }
      if (name === 'peach') path('M125 83Q186 119 115 197Q165 127 125 83Z', ink + '77')
      gleam(92, 110)
      break
    case 'berry':
    case 'grape':
      for (const [x, y] of [
        [129, 185],
        [99, 151],
        [158, 151],
        [73, 111],
        [181, 111],
        [125, 108],
      ]) {
        dot(x, y, 34, ink)
        dot(x, y, 30, g(y - 27, y + 24, pale, base, shade))
        dot(x - 10, y - 12, 6, '#fff9')
      }
      stalk()
      break
    case 'flame':
      body(
        'M110 33Q176 60 167 124Q189 117 186 87C246 168 180 225 120 217C37 209 28 131 82 83Q75 122 92 127Q129 89 110 33Z',
      )
      path(
        'M116 201C70 172 112 148 132 103Q135 143 162 151Q180 194 116 201Z',
        g(115, 207, shine, gold, '#ff7928'),
      )
      star(143, 171, 17, shine)
      break
    case 'leaf':
    case 'feather':
      body(
        name === 'leaf'
          ? 'M57 189C22 100 107 47 205 42C207 135 167 224 57 189Z'
          : 'M58 192Q29 164 68 110L85 119 78 99Q117 35 205 40L192 107 156 123 183 126 152 162 119 169 140 177Q116 207 58 192Z',
      )
      path('M60 187Q87 135 183 65Q110 104 63 157Z', shine)
      path('M40 208L174 79 108 160 159 131 99 177 51 217Z', shade, ink, 3)
      star(133, 92, 17, shine)
      break
    case 'cap':
      path(
        'M99 137L154 134Q194 218 126 217Q64 218 99 137Z',
        g(139, 214, '#e1844d', shine, '#ffc06d'),
        ink,
        5,
      )
      body('M36 135Q32 99 102 49Q138 20 169 56C249 120 238 158 181 159Q27 174 36 135Z')
      for (const [x, y, r] of [
        [83, 111, 22],
        [145, 74, 15],
        [179, 130, 17],
        [113, 138, 7],
      ])
        dot(x, y, r, shine)
      dot(113, 184, 5, ink)
      dot(139, 184, 5, ink)
      break
    case 'lantern':
      dot(128, 64, 36, bronze)
      dot(128, 64, 26, gold)
      dot(128, 64, 20, ink)
      body('M58 98L198 98 175 193 81 193Z')
      path('M87 106H169L153 181H102Z', g(99, 184, shade, pale, shine))
      trim('M51 93L127 58 203 93 198 104H55Z M74 185H182L172 202H82Z')
      star(128, 140, 34, shine)
      break
    case 'bell':
      rim(129, 191, 23)
      trim('M109 64Q99 22 132 28Q166 27 147 68Z')
      body('M45 178Q67 165 72 114C74 28 181 26 185 111Q187 156 211 175Q220 204 53 194Q39 192 45 178Z')
      trim('M51 166Q125 181 201 166L212 185Q120 211 43 184Z')
      path('M85 132Q84 67 123 72Q102 85 99 136Z', shine)
      break
    case 'crystal':
    case 'mountain':
      if (name === 'crystal') {
        body('M57 190L33 111 52 80 88 103 112 187Z M129 184L171 94 210 79 223 117 182 200Z')
        body('M128 29L174 81 159 200 119 217 81 190 88 69Z')
        path('M128 32L108 84 121 210 86 187 91 70Z', pale)
        path('M110 81L128 32 170 81 148 95Z', shine)
        path('M148 96L171 81 156 196 123 211Z', shade)
      } else {
        body('M28 198L90 71 123 122 163 44 229 198Z')
        path('M76 193L165 53 135 194Z', shade)
        path('M116 120L163 48 195 123 169 103 156 126 144 103Z', shine)
      }
      star(93, 99, 19, shine)
      break
    case 'sun':
    case 'snow':
    case 'wind':
      c.translate(128, 128)
      for (let k = 0; k < (name === 'wind' ? 4 : 8); k++) {
        c.rotate(name === 'wind' ? Math.PI / 2 : Math.PI / 4)
        body(
          name === 'wind'
            ? 'M-6 0V-92L38 -69 14 4Z'
            : name === 'snow'
              ? 'M-9 0L-8 -50 -30 -78 -11 -77 0 -99 13 -77 30 -78 9 -49 9 0Z'
              : 'M-24 -43L0 -101 25 -44Z',
          base,
        )
      }
      dot(0, 0, 55, ink)
      dot(0, 0, 50, g(-55, 43, pale, base, shade))
      star(0, 0, 32, shine)
      c.restore()
      return
    case 'shell':
      body('M95 199Q18 154 47 100Q43 70 83 71Q129 11 174 71Q215 68 211 100Q239 157 160 199Z')
      for (const i of [-2, -1, 0, 1, 2])
        path(
          'M128 189L' +
            (117 + i * 34) +
            ' ' +
            (54 + Math.abs(i) * 26) +
            'L' +
            (137 + i * 34) +
            ' ' +
            (53 + Math.abs(i) * 26) +
            'Z',
          pale,
        )
      trim('M85 210Q90 162 130 182Q174 165 172 210Z')
      star(126, 107, 22, shine)
      break
    case 'fish':
      body('M71 109Q144 34 223 127Q154 222 71 150L33 187 33 66Z')
      body('M96 91Q110 55 146 64L159 82Z M125 138Q112 167 80 137Z', pale)
      dot(174, 116, 13, ink)
      dot(178, 111, 5, shine)
      gleam(132, 100)
      break
    case 'anchor':
    case 'key':
      if (name === 'anchor') {
        body(
          'M116 85H140V177L174 152 157 145 206 119 204 178 190 162 128 217 63 165 49 178 47 119 99 146 83 154 116 177Z',
        )
        body('M61 87H193V110H61Z')
        rim(128, 64, 30)
        dot(128, 64, 14, shine)
      } else {
        trim('M42 198L152 86 174 110 110 174 128 190 113 207 94 189 66 219Z')
        rim(161, 88, 57)
        dot(161, 88, 31, ink)
        star(161, 88, 26, shine)
        gleam(130, 62)
      }
      break
    case 'pearl':
    case 'eye':
      if (name === 'eye') body('M21 125Q126 6 235 125Q126 245 21 125Z', pale)
      else trim('M58 188H199L185 216H69Z')
      rim(128, 125, name === 'eye' ? 60 : 79)
      if (name === 'eye') dot(128, 125, 37, ink)
      star(130, 125, 37, shine)
      gleam(89, 91)
      break
    case 'heart':
      body('M128 216C-83 73 105 2 128 86C169 1 322 75 128 216Z')
      path('M54 123Q45 68 93 68Q60 84 68 123Z', shine)
      star(159, 130, 28, shine)
      break
    case 'moon':
      body('M177 37C-28 8 20 284 205 190C97 181 92 73 177 37Z')
      path('M74 165Q37 77 138 46Q59 71 74 165Z', pale)
      star(174, 110, 43, base)
      star(182, 101, 15, shine)
      break
    case 'shoe':
      body('M50 47H99V76Q46 174 128 175Q207 174 156 76V47H205C301 280 -52 280 50 47Z')
      for (const j of [-1, 1])
        for (let k = 0; k < 3; k++) dot(128 + j * (60 + k * 2), 93 + k * 32, 8, shine)
      star(128, 193, 15, shine)
      break
    case 'boot':
      body('M79 41H168L153 144Q226 139 214 192L69 195 88 125Z')
      trim('M69 33H180V73H72Z M71 131H164V151H71Z')
      path('M66 188H217L213 206H130L116 198 106 211H66Z', ink)
      star(119, 141, 20, shine)
      break
    case 'kite':
      body('M47 96L127 33 209 96 128 195Z')
      path('M127 36V96H51Z M127 96H205L128 189Z', pale)
      trim('M128 189L163 207 137 225 128 192 96 212 91 183Z')
      star(128, 98, 25, shine)
      break
    case 'honey':
      body('M86 74H170Q235 158 172 202Q125 225 78 202Q25 157 86 74Z')
      trim('M70 48H186V83H70Z')
      path('M74 123L85 85H177L183 126Q159 106 151 150Q126 163 123 123Q117 91 74 123Z', shine)
      break
    case 'bee':
      body('M121 115Q35 95 62 44Q108 25 121 115Z M127 110Q116 10 178 40Q200 87 127 110Z', pale)
      body('M36 145Q102 52 201 107Q244 175 155 192Q90 208 36 145Z')
      path(
        'M99 96L117 91Q95 151 124 193L99 188Q78 148 99 96Z M146 93H164Q135 141 160 186L140 193Q114 147 146 93Z',
        ink,
      )
      dot(186, 131, 8, ink)
      break
    case 'wave':
      body('M26 188Q56 190 77 112Q130 -16 223 84Q151 65 165 123Q176 163 207 151Q175 209 26 188Z')
      path('M50 189Q93 173 97 129Q130 28 212 82Q128 47 152 154Q126 128 135 107Q120 178 50 189Z', shine)
      break
    case 'sail':
      body('M121 35L44 154 119 145Z M137 61L204 151H135Z')
      body('M30 166H227L191 207H70Z')
      path('M109 76L59 144 85 137Z', shine)
      trim('M128 30L190 48 128 60Z')
      break
    case 'tower':
      body('M63 54H96V80H115V54H143V80H162V54H194V104H175L190 207H66L79 104H63Z')
      trim('M64 99H192V116H64Z')
      path('M103 207V164Q128 125 153 164V207Z', ink)
      star(128, 178, 16, shine)
      break
    case 'hammer':
      trim('M46 202L130 90 162 112 74 223Z')
      body('M78 85L125 23 225 95 180 161Z')
      path('M126 29L213 92 112 55Z', pale)
      star(156, 91, 28, shine)
      break
    case 'shield':
      body('M128 31L207 65Q222 178 128 221Q36 184 47 65Z')
      body('M127 56L185 79Q184 158 127 196Q67 154 70 79Z', shade)
      path('M128 57V192Q79 168 72 81Z', base)
      star(128, 118, 42, shine)
      break
    case 'cloud':
      body('M74 180C10 175 25 91 71 100C83 17 183 33 185 104C252 108 226 188 184 181Z')
      path('M94 103Q114 36 158 81Q116 68 108 108Z', shine)
      trim('M119 135L158 134 132 170 153 170 100 222 110 183 90 183Z')
      break
    case 'crown':
      body('M34 76L89 118 127 47 166 117 221 79 190 196H66Z')
      trim('M64 174H194V202H64Z')
      for (const [x, y] of [
        [37, 74],
        [127, 48],
        [219, 76],
      ]) {
        dot(x, y, 14, bronze)
        dot(x, y, 10, gold)
      }
      star(127, 129, 27, shine)
      break
    default:
      throw Error('Unknown tile ' + name)
  }
  star(200, 58, 14, base)
  c.restore()
}
