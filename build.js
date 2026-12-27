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
const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<meta name="theme-color" content="#101131">
<title>Spellwake</title>
<link rel="icon" href="data:,">
<style>
@font-face{font-family:Fraunces;src:url(data:font/woff2;base64,${fraunces});font-weight:100 900}
@font-face{font-family:DM;src:url(data:font/woff2;base64,${sans});font-weight:100 900}
${await read('src/spellwake/style.css')}
</style>
<body>
<canvas id="world" aria-hidden="true"></canvas>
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
    '<link rel="icon" href="data:,">',
    `<link rel="icon" href="./icon.png">
<link rel="apple-touch-icon" href="./icon.png">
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
  const server = Bun.serve({
    hostname: process.argv.includes('--lan') ? '0.0.0.0' : '127.0.0.1',
    port: process.argv.includes('--lan') ? 4322 : 4321,
    fetch(request) {
      const path = new URL(request.url).pathname
      if (path !== '/' && path !== '/index.html') return new Response(null, { status: 404 })
      return new Response(Bun.file('Pocket Puzzles.html'), {
        headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' },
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
