import { expect, test } from 'bun:test'
import { runInNewContext } from 'node:vm'

const code = await Bun.file(new URL('../../docs/sw.js', import.meta.url)).text()
const root = 'https://example.test/spellwake/'

function service(network, cache) {
  const events = {}
  runInNewContext(code, {
    self: {
      registration: { scope: root },
      addEventListener(name, callback) {
        events[name] = callback
      },
    },
    caches: {
      open: async () => {
        if (!cache) throw Error('storage blocked')
        return cache
      },
    },
    fetch: network,
    Response,
  })
  return (suffix = '', method = 'GET') => {
    let result
    events.fetch({
      request: { url: root + suffix, method },
      respondWith(response) {
        result = response
      },
    })
    return result
  }
}
test('The installed game opens offline from either URL and ignores unrelated files', async () => {
  const request = service(
    async () => {
      throw Error('offline')
    },
    {
      match: async (url) => (url === root + 'index.html' ? new Response('saved') : null),
    },
  )
  for (const path of ['', 'index.html', '?launch=home'])
    expect(await (await request(path)).text()).toBe('saved')
  expect(request('other.html')).toBeUndefined()
  expect(request('', 'POST')).toBeUndefined()
})
test('Online play survives blocked storage and failed cache writes', async () => {
  for (const cache of [
    null,
    {
      put: async () => {
        throw Error('quota')
      },
    },
  ]) {
    const request = service(async () => new Response('live'), cache)
    expect(await (await request()).text()).toBe('live')
  }
})
test('A partial download cannot replace the offline game. Server errors use the last copy.', async () => {
  const writes = []
  const cache = {
    put: async (url, response) => writes.push([url, await response.text()]),
    match: async () => new Response('saved'),
  }
  for (const status of [200, 206, 503]) {
    const request = service(async () => new Response('data', { status }), cache)
    expect(await (await request()).text()).toBe(status === 503 ? 'saved' : 'data')
  }
  expect(writes).toEqual([[root + 'index.html', 'data']])
})
