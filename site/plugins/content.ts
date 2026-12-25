import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { parse as parseYaml } from 'yaml'
import GithubSlugger from 'github-slugger'
import type { Plugin } from 'vite'

export interface TocItem {
  depth: number
  url: string
  title: string
}

export interface PageMeta {
  kind: 'docs' | 'guides'
  slug: string
  url: string
  title: string
  description: string
  file: string
  toc: TocItem[]
  unpublished: boolean
}

export interface RawPage extends PageMeta {
  content: string
}

const VIRTUAL_ID = 'virtual:nub-content'
const RESOLVED_ID = '\0' + VIRTUAL_ID

/** Parse YAML frontmatter from an MDX source string. */
export function parseFrontmatter(source: string): Record<string, unknown> {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source)
  if (!match) return {}
  try {
    const parsed = parseYaml(match[1] ?? '')
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

/** Strip Markdown inline formatting so heading text matches mdast's toString. */
function plainHeadingText(raw: string): string {
  let text = raw.trim()
  text = text.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
  text = text.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  text = text.replace(/`([^`]*)`/g, '$1')
  text = text.replace(/(\*\*|__)(.*?)\1/g, '$2')
  text = text.replace(/(\*|_)(.*?)\1/g, '$2')
  text = text.replace(/~~(.*?)~~/g, '$1')
  text = text.replace(/<[^>]+>/g, '')
  text = text.replace(/\\([\\`*_{}[\]()#+\-.!])/g, '$1')
  return text.trim()
}

/** Walk Markdown headings, skipping fenced code, producing the same slugs as remarkToc. */
export function extractToc(source: string): TocItem[] {
  const body = source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '')
  const slugger = new GithubSlugger()
  const toc: TocItem[] = []
  let fence: string | null = null
  for (const line of body.split(/\r?\n/)) {
    const fenceMatch = /^\s*(```+|~~~+)/.exec(line)
    if (fenceMatch) {
      const marker = fenceMatch[1]![0]!
      if (fence === null) fence = marker
      else if (fence === marker) fence = null
      continue
    }
    if (fence !== null) continue
    const heading = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line)
    if (!heading) continue
    const depth = heading[1]!.length
    const title = plainHeadingText(heading[2] ?? '')
    if (!title) continue
    const id = slugger.slug(title)
    if (depth >= 2 && depth <= 4) toc.push({ depth, url: `#${id}`, title })
  }
  return toc
}

function walkMdx(dir: string, out: string[]): void {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    const st = statSync(full)
    if (st.isDirectory()) walkMdx(full, out)
    else if (entry.endsWith('.mdx')) out.push(full)
  }
}

function collect(contentDir: string, kind: 'docs' | 'guides', siteRoot: string): RawPage[] {
  const dir = join(contentDir, kind)
  const files: string[] = []
  try {
    walkMdx(dir, files)
  } catch {
    return []
  }
  const pages: RawPage[] = []
  for (const file of files.sort()) {
    const rel = relative(dir, file).split(sep).join('/')
    let slug = rel.replace(/\.mdx$/, '')
    if (slug === 'index') slug = ''
    else if (slug.endsWith('/index')) slug = slug.slice(0, -'/index'.length)
    const source = readFileSync(file, 'utf8')
    const fm = parseFrontmatter(source)
    const url = slug ? `/${kind}/${slug}` : `/${kind}`
    pages.push({
      kind,
      slug,
      url,
      title: typeof fm.title === 'string' ? fm.title : slug || kind,
      description: typeof fm.description === 'string' ? fm.description : '',
      file: '/' + relative(siteRoot, file).split(sep).join('/'),
      toc: extractToc(source),
      unpublished: fm.unpublished === true,
      content: source,
    })
  }
  return pages
}

export function scanContent(siteRoot: string): RawPage[] {
  const contentDir = join(siteRoot, 'content')
  return [...collect(contentDir, 'docs', siteRoot), ...collect(contentDir, 'guides', siteRoot)]
}

/**
 * Vite plugin exposing the content manifest as `virtual:nub-content` and
 * re-scanning content in dev when a file changes.
 */
export function nubContent(): Plugin {
  let siteRoot = process.cwd()
  const generate = () => {
    const pages = scanContent(siteRoot)
    const manifest = pages.map(({ content: _content, ...meta }) => meta)
    return `export const pages = ${JSON.stringify(manifest)};\nexport const byUrl = Object.fromEntries(pages.map((p) => [p.url, p]));\n`
  }
  return {
    name: 'nub-content',
    enforce: 'pre',
    configResolved(config) {
      siteRoot = config.root
    },
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID
      return undefined
    },
    load(id) {
      if (id !== RESOLVED_ID) return undefined
      const code = generate()
      if (this.addWatchFile) {
        const contentDir = join(siteRoot, 'content')
        const files: string[] = []
        walkMdx(contentDir, files)
        for (const file of files) this.addWatchFile(file)
      }
      return code
    },
    configureServer(server) {
      const contentDir = join(siteRoot, 'content')
      server.watcher.add(contentDir)
      const refresh = (file: string) => {
        if (!file.includes(`${sep}content${sep}`)) return
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', refresh)
      server.watcher.on('change', refresh)
      server.watcher.on('unlink', refresh)
    },
  }
}
