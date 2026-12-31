// Ink, shadow and light stay consistent for each matching color.
export const pigments = [
  ['#f25e53', '#d83e4c', '#ff9980'],
  ['#25b690', '#078376', '#75dfb0'],
  ['#ffbd36', '#ec872b', '#ffdf75'],
  ['#9270da', '#6c50b5', '#c4a9ff'],
]
const ink = '#23394a'
const cream = '#fff7db'
const [[coral], [jade, pine], [gold, honey]] = pigments

// Each drawing uses a 100-unit square. Large shapes stay clear on a 36px tile.
function stamp(c, index) {
  const [color, shade, light] = pigments[index % 4]
  function line(color, width, d) {
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke(new Path2D(d))
  }
  function fill(color, d, round) {
    if (round) line(color, round, d)
    c.fillStyle = color
    c.fill(new Path2D(d))
  }
  function dot(color, x, y, rx, ry = rx) {
    c.beginPath()
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
    c.fillStyle = color
    c.fill()
  }
  function face(x, y, mood = 'smile') {
    c.save()
    c.translate(x, y)
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      if (mood === 'cheer') line(ink, 4.2, 'M8 0Q12 -8 16 0')
      else if (mood === 'sleep') line(ink, 4, 'M7 0Q11 6 16 0')
      else dot(ink, 12, 0, 3.5, 5.2)
      c.restore()
    }
    if (mood === 'cheer') fill(ink, 'M-6 4H6Q6 13 0 13T-6 4')
    if (mood === 'smile') line(ink, 3.5, 'M-4 5Q0 10 4 5')
    if (mood === 'oh') dot(ink, 0, 6, 3.3, 4)
    c.restore()
  }
  function twinkle(color, x, y, r) {
    c.save()
    c.translate(x, y)
    c.scale(r, r)
    fill(color, 'M0 -1Q.1 -.15 .85 0Q.1 .15 0 1Q-.1 .15 -.85 0Q-.1 -.15 0 -1')
    c.restore()
  }
  return { c, fill, dot, line, face, twinkle, color, shade, light }
}

function tonic({ fill, line, dot, face, color, shade, light }) {
  fill('#b86e47', 'M38 7H62L60 22H40Z', 5)
  fill('#dc9660', 'M38 7H58L56 19H40Z', 4)
  fill(light, 'M34 33V25H66V33C99 50 91 95 50 95S1 50 34 33')
  fill(color, 'M17 47C39 37 47 56 82 46C98 76 74 95 50 95C20 95 4 71 17 47')
  fill(shade, 'M81 45C87 74 62 97 25 88C49 106 107 89 81 45')
  line(shade, 11, 'M32 23H68')
  line(color, 8, 'M32 21H65')
  line(cream, 5, 'M23 54Q24 47 31 43')
  dot(cream, 22, 62, 2.5)
  dot(cream, 58, 37, 3.5)
  face(50, 65, 'oh')
}

function emerald({ fill, line, face, color, shade, light, twinkle }, variant) {
  fill(color, 'M8 39L28 16H72L92 39L50 86Z', 10)
  fill(shade, 'M94 35L75 35L50 91Q53 91 57 86L96 42Q98 38 94 35')
  fill(shade, 'M6 35H25L50 91Q47 91 43 86L4 42Q2 38 6 35')
  fill(light, 'M4 35L24 13Q26 11 29 11H71Q74 11 76 13L96 35Z')
  fill(color, 'M32 11L24 35H76L68 11Z')
  fill(light, 'M24 35L50 11L76 35Z')
  line(cream, 5, 'M18 29L27 19')
  if (variant === 'crown') twinkle(cream, 50, 47, 18)
  else face(50, 48, 'sleep')
}

function star({ fill, line, dot, face, color, shade, light }, variant) {
  fill(color, 'M50 12L64 36L90 41L72 62L75 88L50 76L25 88L28 62L10 41L36 36Z', 13)
  fill(
    shade,
    'M95 37Q99 41 92 49L79 64L81 86Q82 97 72 94L50 83L28 94Q20 96 19 88C46 78 71 66 95 37',
  )
  line(light, 5, 'M17 46L36 42Q40 41 42 37L50 22')
  if (variant === 'wishing') {
    line(cream, 4, 'M38 53H62M50 41V65M42 45L58 61M42 61L58 45')
  } else {
    dot(honey, 30, 61, 5, 3)
    dot(honey, 70, 61, 5, 3)
    face(50, 53, 'cheer')
  }
}

function hat({ fill, dot, face, twinkle, color, light, shade }) {
  fill(shade, 'M24 63Q-3 69 5 80C16 96 87 94 95 83Q103 73 76 66Z')
  fill(color, 'M24 64C34 29 41 4 76 9Q84 11 77 17Q63 28 77 68Q50 84 24 64')
  fill(shade, 'M77 17Q56 19 58 33Q62 46 60 66H76C67 38 66 25 77 17')
  fill(light, 'M41 27Q51 12 70 13Q52 18 41 27')
  fill(gold, 'M24 60Q49 69 75 61L79 72Q54 82 21 71Z')
  fill(honey, 'M61 64L75 61L79 72L62 75Z')
  twinkle(cream, 49, 30, 8)
  dot(cream, 59, 24, 2.5)
  face(50, 50)
}

function berry({ fill, dot, face, color, shade, light }) {
  fill(shade, 'M16 47Q16 20 50 22Q96 22 83 62Q73 95 50 95Q24 95 16 47')
  for (const [x, y, r] of [
    [32, 39, 20],
    [68, 39, 20],
    [27, 61, 15],
    [73, 61, 15],
    [50, 75, 18],
  ]) {
    dot(shade, x, y + 4, r)
    dot(color, x, y - 1, r)
  }
  dot(color, 50, 49, 24)
  fill(pine, 'M52 23Q39 5 17 16Q27 35 52 23')
  fill(jade, 'M49 24Q58 1 83 10Q76 32 49 24')
  dot(light, 24, 35, 5.5)
  dot(light, 22, 58, 3.5)
  face(50, 51)
}

function leaf({ fill, line, color, shade, light }) {
  fill(color, 'M15 78Q-2 29 46 21Q73 17 84 5Q98 51 71 75Q54 91 15 78')
  fill(shade, 'M15 78Q71 86 84 5Q98 51 71 75Q54 91 15 78')
  line(shade, 8, 'M10 90Q29 63 54 45')
  line(light, 5, 'M26 71L69 31M43 54L42 37M43 54H61')
}
function lantern({ fill, line, face, color, shade, light }) {
  line(shade, 7, 'M37 26C24 0 76 0 63 26')
  fill(color, 'M18 35H82L73 85H27Z', 5)
  fill(light, 'M26 39H71L66 78H32Z')
  fill(shade, 'M12 34L35 19H65L88 34Z', 6)
  fill(color, 'M12 34L35 19H53L37 34Z', 5)
  line(shade, 12, 'M23 86H77')
  face(49, 57, 'cheer')
}
function mushroom({ fill, dot, face, color, shade, light }) {
  fill('#ffdda3', 'M33 44H67C66 65 87 94 50 94S34 68 33 44')
  fill('#f2bb72', 'M33 44H67L69 64Q51 70 31 64Z')
  face(50, 75)
  fill(color, 'M50 7C14 7 -4 52 10 57Q50 68 90 57C104 52 86 7 50 7')
  fill(shade, 'M82 24Q94 62 11 57Q50 68 90 57Q104 53 82 24')
  dot(cream, 44, 24, 10, 9)
  dot(light, 24, 43, 6)
  dot(cream, 68, 39, 8)
}

function flame({ fill, color, light, shade, face }, variant) {
  fill(color, 'M50 94Q3 91 19 39L31 50C45 31 35 20 44 4Q69 17 68 42L81 31C99 72 77 94 50 94')
  fill(shade, 'M17 69Q47 108 84 47C89 96 33 112 17 69')
  fill(variant === 'forge' ? gold : light, 'M31 71Q43 64 52 35C61 56 75 64 68 80Q44 96 31 71')
  face(49, 65, variant === 'golden' ? 'cheer' : 'smile')
  if (variant === 'forge') fill(gold, 'M15 25Q11 17 23 8Q31 27 18 29')
}

function crystals({ fill, line, color, shade, light, twinkle }, variant) {
  fill(shade, 'M29 87L8 49L12 31L31 39L50 81L70 42L87 36L92 52L72 87Z', 4)
  fill(color, 'M29 87L10 45L14 34L37 76ZM55 86L85 40L84 52L70 88Z')
  fill(color, 'M31 28L50 7L67 28V87H31Z', 5)
  fill(variant === 'cave' ? pine : light, 'M30 28L50 7L67 28L52 36Z')
  fill(shade, 'M51 36L69 27V88L51 90Z')
  line(light, 6, 'M38 36V66')
  twinkle(cream, 56, variant === 'cave' ? 68 : 47, 11)
}

function bell({ fill, line, dot, color, shade, light, face }, variant) {
  dot(shade, 50, 16, 11)
  dot(shade, 50, 82, 13)
  fill(color, 'M15 71Q23 65 23 48C23 7 77 7 77 48Q77 65 85 71L85 77H15Z', 6)
  fill(shade, 'M65 26Q80 34 80 50T88 71H71Q62 61 65 46Q67 36 65 26')
  line(shade, 7, 'M15 78H85')
  line(light, 6, 'M31 44Q31 35 41 31')
  if (variant === 'pasture') line(gold, 5, 'M19 69H81')
  face(50, 53, variant === 'pasture' ? 'oh' : 'cheer')
}

function flake({ c, line, dot, color, light }) {
  c.translate(50, 50)
  for (let i = 0; i < 6; i++) {
    c.rotate(Math.PI / 3)
    line(color, 9, 'M0 0V-42M-12 -35L0 -24L12 -35')
    dot(light, 20, -36, 3.5)
  }
  dot(light, 0, 0, 14)
  dot(color, 0, 0, 7)
}

function shell({ fill, line, color, shade, light, twinkle }) {
  fill(shade, 'M33 68L26 84Q27 97 50 87Q73 97 74 84L67 68Z')
  fill(
    color,
    'M35 82Q18 68 8 48Q0 31 16 31Q16 14 34 20Q50 2 66 20Q84 14 84 31Q100 31 92 48Q82 68 65 82Z',
  )
  fill(shade, 'M14 60Q50 91 86 60L67 83H33Z')
  line(light, 5, 'M20 37L36 61M38 26L45 58M62 26L55 58M80 37L64 61')
  twinkle(cream, 50, 73, 10)
}

function fish({ fill, line, dot, shade, color, light }, variant) {
  fill(
    shade,
    'M59 50Q75 26 94 26L88 50L94 73Q77 74 59 50M29 28Q48 5 56 15L57 37L59 72Q39 93 33 79Z',
  )
  fill(color, 'M5 50Q34 -3 74 46Q79 50 74 55Q34 104 5 55Z')
  fill(light, 'M7 57Q32 82 69 61Q33 97 7 57')
  dot(ink, 22, 49, 4.8)
  if (variant === 'koi') fill(cream, 'M34 26Q28 49 45 65Q59 44 48 27Q40 24 34 26')
  else line(light, 4, 'M40 40Q48 45 40 50M54 46Q62 51 54 56M40 55Q48 60 40 65')
}

function anchor({ fill, line, dot, shade, color, light }, variant) {
  dot(color, 50, 23, 18)
  dot(cream, 50, 22, 8)
  line(color, 13, 'M50 35V86M27 43H73M17 62Q23 81 50 86Q77 81 83 62')
  fill(color, 'M9 76L11 53L30 64ZM91 76L89 53L70 64Z', 5)
  line(shade, 5, 'M46 34V77M27 46H73')
  line(light, 5, 'M56 12Q64 17 62 25')
  if (variant === 'deep') line(light, 5, 'M43 59L57 52M43 70L57 63')
}

function pearl({ fill, line, dot, shade, color, light, face }, variant) {
  dot(shade, 50, 50, 40)
  dot(color, 47, 46, 36)
  fill(light, 'M18 51Q19 15 55 17Q27 27 18 51')
  line(cream, 7, 'M28 34L34 28')
  dot(cream, 41, 23, 3)
  face(50, 52, variant === 'lagoon' ? 'oh' : 'sleep')
  line(light, 4, 'M65 74Q72 70 76 62')
}

function kite({ fill, line, color, shade, light, face }) {
  line(shade, 5, 'M50 61C44 87 76 74 85 90')
  fill(light, 'M54 90L64 79L66 93ZM69 68L64 79L81 75Z')
  fill(color, 'M9 30L50 7L91 30L50 72Z', 5)
  fill(light, 'M10 30L50 5V30Z')
  fill(shade, 'M9 30H50V74Z')
  line(light, 4, 'M50 30H90')
  face(50, 37, 'smile')
}

function feather({ fill, line, shade, color, light }, variant) {
  fill(color, 'M26 74Q11 45 36 27L37 42L45 21Q61 8 89 7Q92 33 78 49L61 51L74 55Q62 80 26 74')
  fill(shade, 'M26 74L89 7Q92 33 78 49L61 51L74 55Q62 80 26 74')
  line(light, 5, 'M32 64L69 28')
  line(shade, 7, 'M12 90L39 58')
  if (variant === 'sun') line(cream, 4, 'M55 40L58 23M49 48L65 43')
}

function sun({ c, line, dot, color, light, shade, face }) {
  c.translate(50, 50)
  for (let i = 0; i < 10; i++) {
    line(i % 2 ? shade : color, 8, 'M0 -36V-43')
    c.rotate(Math.PI / 5)
  }
  dot(color, 0, 0, 29)
  line(light, 5, 'M-19 -10Q-15 -20 -5 -21')
  face(0, 1, 'cheer')
}

function cloud({ fill, dot, light, shade, color, face }) {
  fill(gold, 'M46 61L36 79H47L43 94L65 71H54L62 61Z', 4)
  fill(shade, 'M25 70A21 19 0 1 1 26 32A26 25 0 0 1 76 34A19 18 0 0 1 76 70Z')
  dot(color, 50, 37, 26)
  dot(color, 24, 49, 19, 17)
  dot(color, 73, 49, 21, 17)
  fill(color, 'M23 48H76V66H23Z')
  dot(light, 39, 24, 5)
  face(50, 45, 'oh')
}

function heart({ fill, line, color, shade, light, face, twinkle }, variant) {
  fill(color, 'M50 90C-33 36 23 -9 50 27C77 -9 133 36 50 90')
  fill(shade, 'M50 90Q32 78 23 67Q70 84 91 34Q99 57 50 90')
  line(light, 7, 'M19 40Q20 28 31 26')
  if (variant === 'queen') twinkle(cream, 50, 50, 18)
  else face(50, 49, 'smile')
}

function eye({ fill, line, dot, twinkle, color, shade, light }, variant) {
  line(shade, 8, 'M30 32L19 19M50 28V10M70 32L81 19')
  fill(color, 'M4 53Q50 -4 96 53Q50 115 4 53')
  fill(cream, 'M16 53Q50 11 84 53Q50 95 16 53')
  dot(shade, 50, 53, 20)
  if (variant === 'watchful') twinkle(cream, 50, 53, 17)
  else {
    dot(variant === 'oracle' ? ink : light, 50, 53, 11)
    dot(cream, 44, 47, 5)
  }
}

function crown({ fill, line, dot, color, shade, light, face }, variant) {
  fill(color, 'M10 28L31 44L50 16L69 44L90 28L81 76H19Z', 6)
  line(shade, 10, 'M20 79H80')
  line(light, 5, 'M27 69H73')
  for (const [x, y] of [
    [10, 26],
    [50, 15],
    [90, 26],
  ])
    dot(shade, x, y, 7)
  if (variant === 'high') fill(coral, 'M40 50L50 35L60 50L50 64Z')
  else face(50, 53)
}

function moon({ fill, line, dot, color, shade, light, twinkle }) {
  fill(color, 'M57 9A42 42 0 1 0 90 61C56 74 29 40 57 9')
  fill(shade, 'M16 64Q52 101 90 61A42 42 0 0 1 16 64')
  line(ink, 4, 'M24 51Q29 58 34 51')
  line(light, 6, 'M23 37Q26 29 33 25')
  twinkle(gold, 72, 32, 17)
  dot(gold, 86, 45, 4)
}

function stem({ fill, line }) {
  line('#97583b', 7, 'M49 37Q44 19 52 9')
  fill(pine, 'M49 25Q57 5 79 12Q72 31 49 25')
}

function apple(brush, variant) {
  const { fill, line, shade, color, light, face } = brush
  stem(brush)
  fill(color, 'M50 29C7 6 -3 77 36 93L50 90L64 93C103 77 93 6 50 29')
  fill(shade, 'M20 78Q75 100 83 36Q97 67 64 93L50 90L36 93Q28 90 20 78')
  line(light, 7, 'M23 50Q24 40 33 37')
  face(49, 58, variant === 'golden' ? 'cheer' : 'smile')
}

function pear(brush) {
  const { fill, line, shade, color, light, face } = brush
  stem(brush)
  fill(color, 'M34 34C34 18 64 15 66 34C68 50 85 50 85 69C85 104 15 102 15 69C15 50 31 50 34 34')
  fill(shade, 'M68 41C75 51 85 54 85 69C85 98 38 101 21 85Q76 91 68 41')
  line(light, 6, 'M30 56Q38 51 41 38')
  face(50, 65, 'sleep')
}

function horseshoe({ fill, line, dot, color, shade, light }) {
  line(shade, 21, 'M21 23C-12 105 112 105 79 23')
  line(color, 20, 'M21 20C-11 98 111 98 79 20')
  fill(color, 'M10 15L35 20L30 32L8 26ZM90 15L65 20L70 32L92 26Z', 5)
  line(light, 5, 'M14 20L29 23M86 20L71 23')
  for (const [x, y] of [
    [16, 42],
    [20, 61],
    [33, 74],
  ]) {
    dot(shade, x, y, 4.5)
    dot(shade, 100 - x, y, 4.5)
  }
}

function boot({ fill, line, color, shade, light, twinkle }) {
  fill(color, 'M43 16H84L79 74H49Q30 91 12 84L9 77Q8 66 25 62Q39 58 41 49Z', 6)
  fill(shade, 'M12 81Q38 80 49 68H83V88H61L58 80H49Q31 94 10 89Z', 4)
  line(shade, 16, 'M39 16H85')
  line(light, 5, 'M50 30L48 47')
  line(gold, 8, 'M42 54H82')
  twinkle(cream, 60, 54, 11)
}

function shield({ fill, line, color, shade, light, twinkle }, variant) {
  fill(shade, 'M15 21L50 9L85 21Q88 76 50 91Q12 76 15 21Z', 8)
  fill(color, 'M15 21L50 9L85 21Q82 67 50 84Q18 67 15 21Z', 7)
  fill(shade, 'M50 11L84 23Q82 67 50 84Z')
  line(light, 4, 'M22 28L50 18L77 28')
  if (variant === 'knight') line(cream, 8, 'M50 30V65M35 43H65')
  else if (variant === 'royal') fill(gold, 'M32 36L42 43L50 32L58 43L68 36L64 57H36Z', 2)
  else twinkle(cream, 50, 48, 23)
}

function wind({ line, dot, color, light, shade }) {
  line(color, 11, 'M13 33H49C68 33 61 5 44 16M10 52H77C98 52 91 20 75 31')
  line(shade, 11, 'M19 71H53C71 71 63 94 50 87')
  dot(light, 73, 14, 5)
}

function pumpkin({ fill, line, dot, color, light, shade, face }) {
  fill(pine, 'M43 35Q51 24 43 13L57 8Q64 24 56 34Z')
  dot(color, 30, 57, 25, 30)
  dot(color, 70, 57, 25, 30)
  dot(shade, 50, 57, 28, 34)
  dot(color, 50, 55, 22, 34)
  line(light, 6, 'M39 44Q42 34 47 33')
  face(50, 61, 'cheer')
}

function peak({ fill, color, shade, light, dot }, variant) {
  fill(shade, 'M59 81L79 43L94 81Z', 5)
  fill(color, 'M7 81L44 13L81 81Z', 5)
  fill(shade, 'M44 13L84 83H44Z')
  fill(light, 'M26 41L44 10L62 41L49 36L43 46L36 37Z')
  fill(light, 'M13 79L24 58L22 79Z')
  dot(variant === 'jade' ? gold : light, 76, 22, 9)
}

function peach({ fill, line, color, shade, light, face }) {
  fill(jade, 'M50 40Q58 9 90 14Q80 48 50 40')
  fill(pine, 'M50 39Q19 33 15 8Q43 6 50 39')
  fill(color, 'M50 31C95 9 110 78 50 93C-10 78 5 9 50 31')
  fill(light, 'M50 31C6 14 -9 76 50 93Q78 55 50 31')
  line(cream, 5, 'M23 48Q24 42 31 39')
  face(50, 57)
}

function wave({ fill, dot, color, shade, light }) {
  fill(color, 'M4 77C20 67 10 17 56 17Q91 16 91 52C61 12 35 82 96 68C84 94 24 92 4 77')
  fill(shade, 'M4 77Q22 79 40 53C53 32 61 30 75 39C53 39 53 79 96 68C84 94 24 92 4 77')
  fill(light, 'M21 45C27 4 85 2 91 52Q73 17 56 36Q52 20 21 45')
  dot(light, 30, 56, 5)
  dot(shade, 83, 56, 4)
}

function cluster(brush, variant) {
  const { dot, shade, color, light, fill } = brush
  stem(brush)
  if (variant === 'blackberry') {
    fill(jade, 'M50 29Q32 4 15 19Q26 35 50 29')
    for (const [x, y] of [
      [50, 80],
      [38, 66],
      [62, 66],
      [27, 51],
      [73, 51],
      [50, 53],
      [37, 36],
      [63, 36],
    ]) {
      dot(shade, x, y + 3, 14)
      dot(color, x - 1, y, 12)
      dot(light, x - 5, y - 4, 3)
    }
    return
  }
  for (const [x, y] of [
    [50, 79],
    [34, 58],
    [66, 58],
    [24, 35],
    [76, 35],
    [50, 33],
  ]) {
    dot(shade, x, y + 2, 16)
    dot(color, x - 1, y, 14)
    dot(light, x - 5, y - 5, 4)
  }
}

function jar({ fill, line, color, shade, light, face }) {
  fill(color, 'M26 24H74Q108 59 72 89H28Q-8 59 26 24Z', 5)
  fill(shade, 'M84 34Q90 86 22 83L28 94H72Q100 71 84 34')
  fill(light, 'M15 42Q10 56 40 52Q50 80 60 51Q87 54 86 40L74 22H26Z')
  line('#97583b', 14, 'M25 17H75')
  line(shade, 9, 'M21 25H79')
  face(50, 65)
}

function hammer({ fill, line, color, shade, light, twinkle }, variant) {
  line(shade, 16, 'M58 43L20 84')
  line(color, 10, 'M55 40L17 81')
  fill(shade, 'M24 26L45 9L89 50L71 71Z', 6)
  fill(color, 'M23 23L43 7L88 45L71 64Z', 6)
  line(light, 6, 'M41 15L76 45')
  if (variant === 'smith') twinkle(cream, 55, 37, 11)
}

function bee({ fill, line, dot, shade, color, light }) {
  line(shade, 5, 'M26 51Q28 31 15 25M38 45Q33 23 44 21')
  fill(light, 'M52 56C27 -9 84 -3 62 45C95 3 112 51 67 59Z')
  fill(shade, 'M78 64L96 70L78 75Z')
  dot(color, 49, 61, 39, 26)
  fill(shade, 'M43 35Q54 60 39 86L52 87Q66 65 56 35ZM65 37Q77 62 63 85L76 80Q87 64 80 46Z')
  dot(ink, 24, 58, 4, 5)
  line(ink, 3.5, 'M17 67Q20 71 24 68')
}

function opal({ fill, line, color, shade, light, twinkle }) {
  fill(shade, 'M31 15H69L89 39L68 83L35 89L12 51Z', 8)
  fill(color, 'M31 11H68L89 35L65 76L37 84L11 48Z', 6)
  fill(light, 'M30 11L64 11L50 25L21 48L10 49Z')
  fill(shade, 'M65 15L89 35L65 42L60 25Z')
  line(cream, 4, 'M21 39L33 18H43')
  twinkle(cream, 53, 53, 15)
}

function key({ fill, line, dot, shade, color, light }, variant) {
  line(shade, 13, 'M61 41L18 85M25 78L35 88M37 66L44 73')
  line(color, 11, 'M59 39L16 82M23 75L33 85M35 63L42 70')
  dot(shade, 67, 36, 27)
  dot(color, 66, 32, 27)
  line(light, 5, 'M47 31Q50 16 65 14')
  if (variant === 'gate') fill(cream, 'M54 32L66 20L78 32L66 44Z')
  else if (variant === 'vault') fill(cream, 'M56 22H76V42H56Z')
  else dot(cream, 66, 32, 12)
}

function tower({ fill, line, color, light, shade, face }) {
  fill(color, 'M18 12H30V25H43V12H57V25H70V12H82V40H18Z', 4)
  fill(color, 'M29 40H71L78 86H22Z', 4)
  line(shade, 8, 'M19 41H81M17 87H83')
  line(light, 5, 'M25 33H63')
  face(50, 62, 'sleep')
}

function sail({ fill, line, color, shade, light }) {
  fill(shade, 'M7 71H93L75 88H26Z', 4)
  line(shade, 5, 'M46 11V74')
  fill(color, 'M38 20V61H7ZM53 14Q82 31 89 61H53Z', 2)
  fill(light, 'M53 16Q72 39 71 63H52Z')
  fill(coral, 'M46 8L24 15L46 22Z')
  line(cream, 4, 'M29 78H47')
}

// Match the shelf order in relics.js. Related items share a silhouette.
// prettier-ignore
const drawings = [
  tonic, emerald, star, hat,
  berry, leaf, lantern, mushroom,
  flame, crystals, bell, flake,
  shell, fish, anchor, pearl,
  kite, feather, sun, cloud,
  heart, (b) => eye(b, 'oracle'), crown, moon,
  apple, pear, horseshoe, boot,
  (b) => shield(b, 'knight'), wind, pumpkin, peak,
  peach, wave, (b) => apple(b, 'golden'), (b) => cluster(b, 'blackberry'),
  (b) => fish(b, 'koi'), (b) => pearl(b, 'lagoon'), jar, cluster,
  hammer, (b) => bell(b, 'pasture'), (b) => feather(b, 'sun'), bee,
  opal, (b) => peak(b, 'jade'), key, (b) => anchor(b, 'deep'),
  (b) => flame(b, 'forge'), (b) => crystals(b, 'cave'), (b) => key(b, 'vault'), eye,
  (b) => hammer(b, 'smith'), (b) => emerald(b, 'crown'), (b) => flame(b, 'golden'), (b) => shield(b, 'royal'),
  (b) => heart(b, 'queen'), (b) => key(b, 'gate'), (b) => crown(b, 'high'), tower,
  shield, (b) => eye(b, 'watchful'), (b) => star(b, 'wishing'), sail,
]

export function illustrate(c, index) {
  drawings[index](stamp(c, index))
}
