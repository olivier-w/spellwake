import { expect, test } from 'bun:test'
import { chapters } from './campaign.js'
import { atlasColors, places } from './journey.js'
import { locations } from './landscape-map.js'
import { framing, width, height } from './sky.js'

test('Each chapter has a landscape, light sources and five separate stops on the way uphill', () => {
  expect(places).toHaveLength(chapters.length)
  expect(atlasColors).toHaveLength(chapters.length)
  for (const [page, place] of places.entries()) {
    const route = locations(page)
    expect(route).toHaveLength(5)
    expect(place.lights.length).toBeGreaterThan(0)
    for (const [x, y] of [...place.lights, ...route, ...(place.falls ?? []), ...(place.pools ?? [])]) {
      expect(x).toBeWithin(0, width)
      expect(y).toBeWithin(0, height)
    }
    for (let i = 1; i < route.length; i++) {
      const [x, y] = route[i],
        [px, py] = route[i - 1]
      expect(py).toBeGreaterThan(y)
      expect(Math.hypot(x - px, y - py)).toBeGreaterThan(100)
    }
  }
})

test('All five level views stay inside the chapter portrait on narrow and wide screens', () => {
  for (const ratio of [390 / 844, 320 / 568, 3 / 4, 1, 16 / 9, 844 / 390]) {
    let previous = Infinity
    for (let part = 0; part < 5; part++) {
      const { x, y, viewWidth, viewHeight } = framing(part, ratio)
      expect(viewWidth).toBeLessThan(previous)
      expect(viewHeight).toBeGreaterThan(0)
      expect(x).toBeGreaterThanOrEqual(0)
      expect(y).toBeGreaterThanOrEqual(0)
      expect(x + viewWidth).toBeLessThanOrEqual(width)
      expect(y + viewHeight).toBeLessThanOrEqual(height)
      previous = viewWidth
    }
  }
})
