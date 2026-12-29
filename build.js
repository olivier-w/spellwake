import { networkInterfaces } from 'node:os'

const read = (path) => Bun.file(path).text()
const font = async (family, axes) => {
  const file = Bun.file(
    `node_modules/@fontsource-variable/${family}/files/${family}-latin-${axes}-normal.woff2`,
  )
  return Buffer.from(await file.arrayBuffer()).toString('base64')
}
const iphone = process.argv.includes('iphone')
const result = await Bun.build({
  entrypoints: ['src/spellwake/main.js'],
  minify: true,
  format: 'iife',
  define: { 'process.env.SPELLWAKE_IPHONE': JSON.stringify(iphone) },
})
if (!result.success) throw new AggregateError(result.logs)
const code = await result.outputs[0].text()
const [fraunces, sans] = await Promise.all([font('fraunces', 'full'), font('dm-sans', 'wght')])
const licenses = await Promise.all(
  ['three', '@fontsource-variable/dm-sans', '@fontsource-variable/fraunces'].map((name) =>
    read('node_modules/' + name + '/LICENSE'),
  ),
)
const imageURL = async (path) => {
  const file = Bun.file(path)
  return `data:${file.type};base64,${Buffer.from(await file.bytes()).toString('base64')}`
}
const controls = await imageURL('src/spellwake/controls.webp')
const localIcon = `<link rel="icon" href="${await imageURL('docs/wizard-192.png')}">`
const sheets = await Promise.all(
  [1, 2, 3, 4].map(async (i) => {
    const src = await imageURL(`src/spellwake/relics-${i}.webp`)
    return `<img alt="" src="${src}">`
  }),
)
const lands = await Promise.all(
  [1, 2, 3, 4, 5].map(async (i) => {
    const src = await imageURL(`src/spellwake/lands-${i}.webp`)
    return `<img alt="" src="${src}">`
  }),
)
const waypoints = await imageURL('src/spellwake/waypoints.webp')
const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<meta name="theme-color" content="#101131">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<title>Spellwake</title>
${localIcon}
<style>
@font-face{font-family:Fraunces;src:url(data:font/woff2;base64,${fraunces});font-weight:100 900}
@font-face{font-family:DM;src:url(data:font/woff2;base64,${sans});font-weight:100 900}
${await read('src/spellwake/style.css')}
body { --tray:url('${await imageURL('src/spellwake/tray.webp')}') }
#mage { background-image: url('${await imageURL('src/spellwake/wizard.webp')}') }
</style>
<body>
<div hidden id="art"><img id="controls" alt="" src="${controls}"></div>
<script id="foley" type="application/octet-stream">${Buffer.from(await Bun.file('src/spellwake/foley.wav').bytes()).toString('base64')}</script>
<div hidden id="relics">${sheets.join('')}</div>
<div hidden id="lands">${lands.join('')}<img id="waypoints" alt="" src="${waypoints}"></div>
<div hidden id="decor"><img id="charms" alt="" src="${await imageURL('src/spellwake/charms.webp')}"><img id="materials" alt="" src="${await imageURL('src/spellwake/materials.webp')}"><img id="keepsakes" alt="" src="${await imageURL('src/spellwake/keepsakes.webp')}"><img id="valley" alt="" src="${await imageURL('src/spellwake/valley.webp')}"></div>
<canvas id="world" aria-hidden="true"></canvas>
<canvas id="breeze" aria-hidden="true"></canvas>
<main id="stage"></main>
<script>${code.replaceAll(/<\/script/gi, '<\\/script')}</script>
<!--${licenses.join('\n').replaceAll('--', '- -')}-->
</body></html>`
if (iphone) {
  await Bun.write('mobile/game.json', JSON.stringify({ html }))
  console.log('Built the iPhone game')
  process.exit(0)
}
await Bun.write('Spellwake.html', html)
await Bun.write('Pocket Puzzles.html', html)
const page = html
  .replace(
    localIcon,
    `<link rel="icon" type="image/png" sizes="192x192" href="./wizard-192.png">
<link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png">
<link rel="manifest" href="./manifest.webmanifest">`,
  )
  .replace(
    '</body>',
    `<script>
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(console.warn)
}
</script></body>`,
  )
await Bun.write('docs/index.html', page)
console.log('Built Spellwake.html')
if (process.argv.includes('serve')) {
  const files = new Set([
    'index.html',
    'sw.js',
    'manifest.webmanifest',
    'apple-touch-icon.png',
    'wizard-192.png',
    'icon.png',
  ])
  const server = Bun.serve({
    hostname: process.argv.includes('--lan') ? '0.0.0.0' : '127.0.0.1',
    port: process.argv.includes('--lan') ? 4322 : 4321,
    fetch(request) {
      const path = new URL(request.url).pathname
      const name = path === '/' ? 'index.html' : path.slice(1)
      if (!files.has(name)) return new Response(null, { status: 404 })
      const file = Bun.file('docs/' + name)
      return new Response(file, {
        headers: {
          'Content-Type': name === 'manifest.webmanifest' ? 'application/manifest+json' : file.type,
          'Cache-Control': 'no-cache',
        },
      })
    },
  })
  console.log(server.url.href)
  if (process.argv.includes('--lan'))
    for (const list of Object.values(networkInterfaces())) {
      for (const net of list)
        if (!net.internal && net.family === 'IPv4') console.log(`http://${net.address}:${server.port}/`)
    }
}
