// Runs after `vite build`. Writes the finished page into dist/index.html, so visitors see the headline and the work
// even before (or without) the site's JavaScript. The browser then takes over the same markup (see src/main.jsx).
// If anything is off, the build stops here and the current live site simply stays up.
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { build } from 'vite'

const OUT = 'dist-ssr'
await build({
  logLevel: 'warn',
  build: { ssr: 'src/entry-server.jsx', outDir: OUT, emptyOutDir: true, copyPublicDir: false, rollupOptions: { input: 'src/entry-server.jsx', output: { entryFileNames: 'entry.mjs' } } },
})
const { render } = await import(new URL(`../${OUT}/entry.mjs`, import.meta.url))
const html = render()

const missing = [...new Set(html.match(/\/assets\/[^"' ,)]+/g) || [])].filter((u) => !existsSync(`dist${u}`))
if (missing.length) throw new Error(`Prerender points at files that are not in the build:\n${missing.join('\n')}`)
if (!html.includes('id="work"') || !html.includes('id="contact"')) throw new Error('Prerender is missing sections')

const page = readFileSync('dist/index.html', 'utf8')
const slot = '<div id="root"></div>'
if (!page.includes(slot)) throw new Error('Could not find the root element in dist/index.html')
writeFileSync('dist/index.html', page.replace(slot, () => `<div id="root">${html}</div>`))
rmSync(OUT, { recursive: true, force: true })
console.log(`Prerendered index.html (${Math.round(html.length / 1024)} KB of markup)`)
process.exit(0)
