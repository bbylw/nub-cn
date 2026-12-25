/* Static prerender: renders every route with the SSR bundle into dist/<route>/index.html,
   then writes the non-HTML endpoints (llms.txt, llms-full.txt, llms/*.mdx, sitemap.xml,
   robots.txt, manifest.webmanifest, stars.svg) and 404.html. */

import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const serverEntry = join(root, 'dist-ssr', 'entry-server.js')

if (!existsSync(serverEntry)) {
  console.error(`prerender: missing SSR bundle at ${serverEntry}`)
  process.exit(1)
}

const server = await import(pathToFileURL(serverEntry).href)
await server.preload()

const template = readFileSync(join(root, 'dist-ssr', 'index.template.html'), 'utf8')

/** Inject the route head and body into the built index.html template. */
function assemble(headHtml, bodyHtml) {
  let html = template
  // Drop the dev-mode default title/description before inserting route tags.
  html = html.replace(/<title>[\s\S]*?<\/title>/, '')
  html = html.replace(/<meta\s+name="description"[\s\S]*?\/>/, '')
  if (!html.includes('<!--app-head-->')) {
    throw new Error('prerender: index.html template is missing the <!--app-head--> marker')
  }
  html = html.replace('<!--app-head-->', () => headHtml)
  if (!html.includes('<!--app-html-->')) {
    throw new Error('prerender: index.html template is missing the <!--app-html--> marker')
  }
  html = html.replace('<!--app-html-->', () => bodyHtml)
  return html
}

function writeRoute(routePath, html) {
  const clean = routePath.replace(/^\/+|\/+$/g, '')
  const dir = clean ? join(dist, clean) : dist
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), html)
}

let count = 0

// 1. Home
{
  const html = assemble(server.renderHead(server.HOME_HEAD), server.render('/'))
  writeRoute('/', html)
  count++
}

// 2. Docs + guides
for (const page of server.publishedPages()) {
  const head = server.renderHead({
    title: page.title,
    description: page.description,
    canonical: page.url,
    type: 'article',
  })
  writeRoute(page.url, assemble(head, server.render(page.url)))
  count++
}

// 3. 404 fallback
{
  const head = server.renderHead({
    title: '页面未找到',
    description: '你访问的页面不存在，或已被移动。',
    canonical: '/404',
  })
  writeFileSync(join(dist, '404.html'), assemble(head, server.render('/404')))
  count++
}

// 4. Non-HTML endpoints
const rawByFile = {}
for (const page of server.publishedPages()) {
  rawByFile[page.file] = readFileSync(join(root, page.file), 'utf8')
}

writeFileSync(join(dist, 'llms.txt'), server.renderLlmsTxt())
writeFileSync(join(dist, 'llms-full.txt'), server.renderLlmsFull(server.publishedPages(), rawByFile))
writeFileSync(join(dist, 'sitemap.xml'), server.renderSitemap())
writeFileSync(join(dist, 'robots.txt'), server.renderRobots())
writeFileSync(join(dist, 'manifest.webmanifest'), server.renderManifest())
writeFileSync(join(dist, 'stars.svg'), server.renderStarsSvg(server.getStarCount() ?? 1700))

for (const page of server.publishedPages()) {
  const rel = `llms${page.url}.mdx`.replace(/^\/+/, '')
  const out = join(dist, rel)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, server.renderPageMarkdown(page, rawByFile[page.file]))
}

console.log(`prerender: ${count} HTML routes, llms index, sitemap, robots, manifest, stars.svg`)
