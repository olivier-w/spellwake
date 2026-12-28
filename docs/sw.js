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
  const cache = await caches.open(cacheName)
  try {
    const response = await fetch(request, { cache: 'no-cache' })
    if (response.ok) {
      await cache.put(key, response.clone()).catch(() => {})
      return response
    }
    return (await cache.match(key)) || response
  } catch {
    return (await cache.match(key)) || Response.error()
  }
}
