import { test, expect, afterAll } from 'bun:test'
import { Scene, Box3 } from 'three'
import { buildPlot, miniature } from './outdoors.js'
import { manorFor, collect, plots, land, unlockInfo } from './manor.js'
import { finish, clearModel } from './craft.js'
import { expand } from './campaign.js'
import { begin, cast, towers } from './game.js'

// Stand in for the painted surfaces and glow canvas in geometry tests.
const previous = globalThis.document
globalThis.document ??= {
  createElement: () => ({
    getContext: () => ({
      createRadialGradient: () => ({ addColorStop() {} }),
      fillRect() {},
      beginPath() {},
      roundRect() {},
      ellipse() {},
      fill() {},
    }),
  }),
}
afterAll(() => {
  if (!previous) delete globalThis.document
})
test('Empty plots have distinct scenery, move, and leave the collection unchanged', () => {
  const home = manorFor()
  const before = structuredClone(home)
  const scene = new Scene()
  const layouts = new Set()
  for (const [area] of plots.entries()) {
    const model = buildPlot(scene, home, area)
    finish()
    expect(model.n).toBe(0)
    expect(new Box3().setFromObject(model.latest).isEmpty()).toBe(true)
    const pose = () => {
      const values = []
      model.g.traverse((node) => {
        node.updateMatrix()
        values.push(...node.matrix.elements)
        if (node.isInstancedMesh) values.push(Bun.hash(node.instanceMatrix.array))
      })
      return Bun.hash(values.join(','))
    }
    model.update(0, 0, 0)
    const first = pose()
    layouts.add(first)
    model.update(0.75, 0, 0)
    expect(pose()).not.toEqual(first)
    clearModel(model.g)
  }
  expect(layouts.size).toBe(plots.length)
  expect(home).toEqual(before)
  expect(scene.children).toHaveLength(0)
})
test('All 95 outdoor prizes have a standalone 3D model and leave the save unchanged', () => {
  const home = manorFor()
  const before = structuredClone(home)
  for (const [area, plot] of plots.entries()) {
    for (const id of plot.items.keys()) {
      const piece = miniature(home, { area, id })
      expect(piece.parent).toBeNull()
      piece.userData.tick(0.65)
      piece.updateWorldMatrix(true, true)
      const bounds = new Box3()
      piece.traverse((node) => {
        if (node.isMesh && !node.userData.shadow) bounds.expandByObject(node)
      })
      expect(bounds.isEmpty()).toBe(false)
      expect([...bounds.min, ...bounds.max].every(Number.isFinite)).toBe(true)
      clearModel(piece)
    }
  }
  expect(home).toEqual(before)
})
test('Each outdoor reward has a visible preview and stays in its own plot', () => {
  const scene = new Scene()
  const home = manorFor()
  for (const [area, p] of plots.entries()) {
    const ids = p.items.map((_, i) => i)
    if (area) ids.reverse()
    for (const i of ids) {
      const tower = p.start + i
      const info = unlockInfo(home, tower)
      const before = structuredClone(home)
      const model = buildPlot(scene, home, area, info.id)
      finish()
      model.update(0.44, 0.5, 0)
      expect(new Box3().setFromObject(model.latest).isEmpty()).toBe(false)
      expect(home).toEqual(before)
      clearModel(model.g)
      expect(collect(home, { tower }).ground).toBe(p.items[i])
      expect(unlockInfo(home, tower).owned).toBe(true)
      expect(collect(home, { tower }).ground).toBeUndefined()
    }
    expect(land(home, area).items).toEqual(ids)
    const model = buildPlot(scene, home, area)
    finish()
    model.update(1, 0.7, 0)
    expect(model.n).toBe(ids.length)
    clearModel(model.g)
  }
  expect(home.grounds.length).toBe(95)
  expect(scene.children.length).toBe(0)
})
test('Wheel, burst and cross effects use the completed links, without duplicate clears', () => {
  const s = begin(30, 5)
  expect(expand({ twist: 'wheel' }, s, [0, 1, 2])).toEqual([0, 1, 2, 4, 9, 14])
  expect(expand({ twist: 'burst' }, s, [0, 1, 2, 3, 4])).toEqual([0, 1, 2, 3, 4, 8, 9])
  expect(expand({ twist: 'cross' }, s, [0, 1, 2, 3, 4])).toHaveLength(5)
  expect(expand({ twist: 'cross' }, s, [0, 1, 2, 3, 4, 9])).toEqual([
    0, 1, 2, 3, 4, 9, 5, 6, 7, 14, 8, 19, 24,
  ])
})
test('A second wave of ice starts unbroken', () => {
  const tower = towers.findIndex((t) => t.mode === 'ice' && t.encore)
  const s = begin(tower, 23)
  s.marks = [1]
  s.step = towers[tower].marks.length - 1
  s.thorns = []
  s.board.fill(0)
  const next = cast(s, [0, 1, 2]).state
  expect(next.thorns).toEqual(towers[tower].encore)
})
