// Each sheet has four rows. Columns stay red, green, gold and violet.
const rows = [
  ['Ember tonic', 'Forest emerald', 'Dawn star', 'Wizard’s hat'],
  ['Dewberry', 'Glass leaf', 'Glow lantern', 'Violet cap'],
  ['Hearth flame', 'Ice crystals', 'Signal bell', 'Snowflake'],
  ['Coral shell', 'River fish', 'Sunken anchor', 'Tide pearl'],
  ['Ruby kite', 'Quill', 'Morning sun', 'Storm cloud'],
  ['Crystal heart', 'Oracle’s eye', 'Dawn crown', 'Crescent moon'],
  ['Candy apple', 'Jade pear', 'Lucky horseshoe', 'Riding boot'],
  ['Knight’s shield', 'West wind', 'Golden pumpkin', 'Dusk peak'],
  ['Velvet peach', 'Breaker', 'Golden apple', 'Blackberry'],
  ['Scarlet koi', 'Lagoon pearl', 'Wild honey', 'Midnight grapes'],
  ['Rock hammer', 'Pasture bell', 'Sun feather', 'Bumblebee'],
  ['Fire opal', 'Jade peak', 'Sunken key', 'Deep anchor'],
  ['Forge fire', 'Cave crystals', 'Vault key', 'Violet eye'],
  ['Smith’s hammer', 'Crown emerald', 'Golden flame', 'Royal shield'],
  ['Queen’s heart', 'Gate key', 'High crown', 'Keep tower'],
  ['Star shield', 'Watchful eye', 'Wishing star', 'Silk sail'],
]
export const names = rows.flat()

// Row of the treasure for each of the four match colors in each chapter.
export const sets = [
  [0, 0, 0, 0],
  [1, 1, 1, 1],
  [2, 2, 2, 2],
  [3, 3, 3, 3],
  [4, 4, 4, 4],
  [5, 5, 5, 5],
  [6, 1, 6, 6],
  [7, 4, 2, 7],
  [1, 6, 7, 1],
  [11, 7, 4, 8],
  [8, 6, 8, 9],
  [5, 1, 9, 10],
  [3, 8, 1, 11],
  [9, 9, 11, 15],
  [1, 10, 6, 4],
  [10, 11, 10, 2],
  [12, 12, 12, 12],
  [13, 13, 13, 13],
  [14, 14, 14, 14],
  [15, 15, 15, 5],
].map((row) => row.map((r, color) => r * 4 + color))

export function discover(found, state, links) {
  const items = sets[Math.floor(state.tower / 5)]
  const additions = []
  for (const i of links) {
    const item = items[state.board[i]]
    if (found.includes(item)) continue
    additions.push({ item, i })
    found.push(item)
  }
  return additions
}
