const root = self.registration.scope
const cacheName = 'spellwake-' + root
const assets = ['index.html', 'icon.png', 'wizard-192.png', 'apple-touch-icon.png', 'manifest.webmanifest'].map(name => root + name)

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)))
})
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

// All game code, textures, fonts and sounds are in the page.
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = request.url.split('?')[0]
  const key = url === root ? assets[0] : url
  if (!assets.includes(key)) return
  event.respondWith(load(request, key))
})

async function load(request, key) {
  // Storage can be blocked or evicted independently of the network.
  const cache = await caches.open(cacheName).catch(() => null)
  if (!cache) return fetch(request, { cache: 'no-cache' })
  const cached = () => cache.match(key).catch(() => null)
  try {
    const response = await fetch(request, { cache: 'no-cache' })
    if (response.ok) {
      // Do not replace the offline game with a partial response or a redirect.
      if (response.status === 200 && !response.redirected)
        await cache.put(key, response.clone()).catch(() => {})
      return response
    }
    return (await cached()) || response
  } catch {
    return (await cached()) || Response.error()
  }
}
