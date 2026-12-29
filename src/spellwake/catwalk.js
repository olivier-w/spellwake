// Each walk has a cat, fish, rocks and a door home. K opens the locked gate G.
const walks = {
  8: ['C.F##/.#.../..#.H/.##.#/.....', 'C..##/.#F#./.#.../##.FH/.....', 'C..../.##.#/F..#./..#.H/.F..F'],
  27: [
    'F..##/...../HC.F./##.##/#...#',
    '#.#.C/..#../#..FF/F.H../....#',
    'C...F/.#F.F/..#../..#../..H.#',
  ],
  37: [
    'C.K#H/.#.#./..G.F/##.#./.....',
    '..#../..#GH/F.F.#/C..../..K..',
    '..G.F/.#.#./.FKCH/.#.##/...#.',
  ],
  49: [
    'FKC.#/.#.#./.#..#/.#.##/FGF.H',
    'CH.##/.#.#./K.G#./F#.#./F..#.',
    '..#.C/##.F./#...#/#.KF./HG..F',
  ],
  56: [
    'C.##./.FK##/F..##/##G#H/#...F',
    '....K/....C/.FH.#/..G#./F.F##',
    'F...#/F.#.#/#K.GH/..F.#/C...#',
  ],
  69: [
    '..FGF/.##H./..C#./K.F#./.#...',
    'F.GH./.#.#./.F##./#...K/#.F.C',
    'F.FF#/G.#.K/.H.../.#.#./C....',
  ],
  78: [
    'CH.GF/.#F../FF.##/K.##./.....',
    '....#/..KF./F.CFH/.##../FG...',
    'F.G.F/F#.#F/..##./..#H./#.K.C',
  ],
  92: [
    '#.F../.#.#./..GFF/.HF.K/..C..',
    'CK.../..##./#H##F/F.##./G.FF.',
    '.H#../...../F.C#./FF.../FG#K.',
  ],
}

export function catLevel(base, level) {
  const plan = walks[level]
  if (!plan) return
  return {
    name: base.name,
    mode: 'cat',
    plan: plan.map((row) => row.replaceAll('/', '')),
    story: 'A manor cat has strayed beyond the gate.',
    goal: 'Cat → fish → home',
    rule:
      'Drag the cat through every fish and home in one stroke. Move up, down, left or right. Avoid rocks and used squares. Slide back to undo a step.' +
      (plan.some((p) => p.includes('G')) ? ' Find the key before you cross the gate.' : ''),
    quest: 'Take the shortest path',
    moves: plan.length,
    target: plan.length,
    marks: [],
  }
}

export function catLayout(t, s) {
  return t.plan[Math.min(s.step, t.plan.length - 1)]
}
export function fishLeft(layout, path) {
  return [...layout].filter((cell, i) => cell === 'F' && !path.includes(i)).length
}
export function walk(layout, path, i) {
  const j = path.at(-1)
  if (i === path.at(-2)) return path.slice(0, -1)
  if (layout[path[0]] !== 'C' || layout[j] === 'H' || path.includes(i) || layout[i] === '#') return path
  if (Math.abs((i % 5) - (j % 5)) + Math.abs(Math.floor(i / 5) - Math.floor(j / 5)) !== 1) return path
  if (layout[i] === 'G' && !path.includes(layout.indexOf('K'))) return path
  if (layout[i] === 'H' && fishLeft(layout, path)) return path
  return [...path, i]
}

// Search only when the wand is tapped or the cat gets home.
export function shortest(layout) {
  let best
  function search(path) {
    if (best && path.length >= best.length) return
    const i = path.at(-1)
    if (layout[i] === 'H') {
      best = path
      return
    }
    for (const next of [i - 5, i - 1, i + 1, i + 5]) {
      if (next < 0 || next >= 25) continue
      const p = walk(layout, path, next)
      if (p.length > path.length) search(p)
    }
  }
  search([layout.indexOf('C')])
  return best
}

export function homeward(t, s, path) {
  const layout = catLayout(t, s)
  if (layout[path.at(-1)] !== 'H' || layout[path[0]] !== 'C') return null
  let route = [path[0]]
  for (const i of path.slice(1)) {
    const next = walk(layout, route, i)
    if (next.length <= route.length) return null
    route = next
  }
  return {
    links: path,
    cleared: path,
    count: path.length,
    pivot: path.at(-1),
    magic: [],
    points: 0,
    time: 0,
    gain: 1,
    star: path.length === shortest(layout).length,
    objective: { moves: [], marks: [], thorns: [], step: s.step + 1 },
  }
}
