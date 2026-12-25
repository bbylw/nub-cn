/* Generators for the non-HTML files the static build emits: llms.txt, the
   per-page raw markdown endpoints, llms-full.txt, sitemap.xml, robots.txt,
   manifest.webmanifest and the README's stars.svg badge. */

import { publishedPages, type PageMeta } from './content'
import { filterNavGroups, flattenNav } from './nav'
import { DESCRIPTION, SITE_URL } from './site'

/** Docs pages in sidebar order (nav order), not filesystem order. */
export function orderedDocPages(): PageMeta[] {
  const published = publishedPages()
  const byUrl = new Map(published.map((page) => [page.url, page]))
  const groups = filterNavGroups(new Set(byUrl.keys()))
  const ordered: PageMeta[] = []
  const seen = new Set<string>()
  for (const item of flattenNav(groups)) {
    const page = byUrl.get(item.href)
    if (page && !seen.has(page.url)) {
      seen.add(page.url)
      ordered.push(page)
    }
  }
  for (const page of published) {
    if (!seen.has(page.url)) ordered.push(page)
  }
  return ordered
}

/** `/llms.txt` — the llmstxt.org index. */
export function renderLlmsTxt(): string {
  const lines: string[] = []
  lines.push('# Nub')
  lines.push('')
  lines.push(
    '> Nub 是一个增强你已安装 Node 的 Rust CLI：快速脚本运行器和 TypeScript 直接可用的运行时。此文件将文档索引为 Markdown，供 LLM 使用。',
  )
  lines.push('')

  const section = (title: string, pages: PageMeta[]) => {
    if (pages.length === 0) return
    lines.push(`## ${title}`)
    lines.push('')
    for (const page of pages) {
      const mdUrl = `${SITE_URL}/llms${page.url}.mdx`
      const desc = page.description.trim()
      lines.push(desc ? `- [${page.title}](${mdUrl}): ${desc}` : `- [${page.title}](${mdUrl})`)
    }
    lines.push('')
  }

  section('文档', orderedDocPages().filter((page) => page.kind === 'docs'))
  section('指南', publishedPages('guides'))

  return lines.join('\n')
}

/** Raw per-page Markdown served at `/llms/<page url>.mdx`. */
export function renderPageMarkdown(page: PageMeta, raw: string): string {
  const description = page.description ? `\n> ${page.description}\n` : '\n'
  return `# ${page.title} (${page.url})\n${description}\n${raw}`
}

/** `/llms-full.txt` — every docs page concatenated for an LLM context window. */
export function renderLlmsFull(pages: PageMeta[], rawByFile: Record<string, string>): string {
  return pages
    .filter((page) => page.kind === 'docs')
    .map((page) => renderPageMarkdown(page, rawByFile[page.file] ?? ''))
    .join('\n\n')
}

export function renderSitemap(): string {
  const now = new Date().toISOString().slice(0, 10)
  const urls: { loc: string; priority: string }[] = [
    { loc: `${SITE_URL}/`, priority: '1.0' },
    ...publishedPages().map((page) => ({
      loc: `${SITE_URL}${page.url}`,
      priority: page.url === '/docs' || page.url === '/guides' ? '0.9' : '0.8',
    })),
  ]
  const body = urls
    .map(
      ({ loc, priority }) =>
        `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`,
    )
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
}

export function renderRobots(): string {
  return `User-Agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\nHost: ${SITE_URL}\n`
}

export function renderManifest(): string {
  return JSON.stringify(
    {
      name: 'Nub',
      short_name: 'Nub',
      description: DESCRIPTION,
      start_url: '/',
      display: 'standalone',
      theme_color: '#100f0d',
      background_color: '#100f0d',
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2,
  )
}

/* ------------------------------------------------------------------ stars.svg
   A GitHub-style "Star" button for the README. Replicates GitHub's dark-theme
   button: outline star + "Star" label + a rounded count pill. The count-up is
   declarative SMIL so it plays inside GitHub's script-disabled <img> embed. */

const STAR_PATH =
  'M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Zm0 2.445L6.615 5.5a.75.75 0 0 1-.564.41l-3.097.45 2.24 2.184a.75.75 0 0 1 .216.664l-.528 3.084 2.769-1.456a.75.75 0 0 1 .698 0l2.77 1.456-.53-3.084a.75.75 0 0 1 .216-.664l2.24-2.183-3.096-.45a.75.75 0 0 1-.564-.41L8 2.694Z'

const C = {
  btnBg: '#21262d',
  btnBorder: '#30363d',
  text: '#e6edf3',
  countBg: '#30363d',
}

const H = 30
const ICON = 16
const PAD_L = 13
const ICON_GAP = 6
const LABEL_W = 25.5
const LABEL_GAP = 8
const PILL_PAD = 7
const PILL_H = 17
const PILL_PAD_R = 12
const DIGIT_H = 20

const FONT = '600 12px -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif'
const COUNT_FONT = '600 12px ui-monospace,"SF Mono",Menlo,monospace'

function countPill(str: string, pillX: number, count: number): { svg: string; width: number } {
  const cellW = 7.4
  const commaW = 3.8
  let inner = 0
  for (const ch of str) inner += ch === ',' ? commaW : cellW
  const pillW = inner + PILL_PAD * 2
  const pillY = (H - PILL_H) / 2
  const baseY = pillY + PILL_H / 2 + 12 * 0.34
  const baseLocal = PILL_H / 2 + 12 * 0.34

  const digitChars = str.replace(/,/g, '')
  const placeOf: number[] = []
  for (let i = 0; i < digitChars.length; i++) {
    placeOf.push(Math.pow(10, digitChars.length - 1 - i))
  }

  const anim =
    '<animateTransform attributeName="transform" type="translate" from="0 0" to="0 -TRAVEL" dur="6.5s" calcMode="spline" keyTimes="0;1" keySplines="0.7 0 0.3 1" repeatCount="1" fill="freeze"/>'

  let cx = pillX + PILL_PAD
  let digitIdx = 0
  const cells: string[] = []
  for (const ch of str) {
    if (ch >= '0' && ch <= '9') {
      const pv = placeOf[digitIdx]!
      const steps = Math.floor(count / pv)
      const glyphs: string[] = []
      for (let s = 0; s <= steps; s++) {
        glyphs.push(
          `<text x="${cellW / 2}" y="${baseLocal + s * DIGIT_H}" text-anchor="middle" class="cnt">${s % 10}</text>`,
        )
      }
      const travel = steps * DIGIT_H
      cells.push(
        `<svg x="${cx}" y="${pillY}" width="${cellW}" height="${PILL_H}"><g>${glyphs.join('')}${anim.replace('TRAVEL', String(travel))}</g></svg>`,
      )
      cx += cellW
      digitIdx++
    } else {
      cells.push(`<text x="${cx + commaW / 2}" y="${baseY}" text-anchor="middle" class="cnt">${ch}</text>`)
      cx += commaW
    }
  }
  const pill = `<rect x="${pillX}" y="${pillY}" width="${pillW}" height="${PILL_H}" rx="${PILL_H / 2}" fill="${C.countBg}"/>`
  return { svg: pill + '\n  ' + cells.join('\n  '), width: pillW }
}

export function renderStarsSvg(count: number): string {
  const countStr = count.toLocaleString('en-US')
  const iconY = (H - ICON) / 2
  const textBaseY = H / 2 + 12 * 0.34

  let x = PAD_L
  const star = `<path d="${STAR_PATH}" fill="${C.text}" transform="translate(${x} ${iconY})"/>`
  x += ICON + ICON_GAP

  const labelX = x
  x += LABEL_W + LABEL_GAP

  const pillX = x
  const { svg: pillSvg, width: pillW } = countPill(countStr, pillX, count)
  x += pillW + PILL_PAD_R

  const width = Math.round(x)

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${H}" viewBox="0 0 ${width} ${H}" role="img" aria-label="${count} GitHub stars">
  <style>
    .lbl{font:${FONT};fill:${C.text};}
    .cnt{font:${COUNT_FONT};fill:${C.text};font-variant-numeric:tabular-nums;}
  </style>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${H - 1}" rx="6" fill="${C.btnBg}" stroke="${C.btnBorder}"/>
  ${star}
  <text x="${labelX}" y="${textBaseY}" class="lbl">Star</text>
  ${pillSvg}
</svg>`
}
