/* Build-time highlighting for the home page's <Source> code cards.

   The cards are authored inline in the home page JSX as literal
   `<Source lang="…" code={`…`} />` elements. Rather than ship Shiki to the
   browser, this plugin scans that file at build time, highlights every snippet
   with the same `vesper` theme the docs use, and exposes the HTML through
   `virtual:nub-highlights` keyed by `lang\0code`. */

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createHighlighter } from 'shiki'
import type { Plugin } from 'vite'

const VIRTUAL_ID = 'virtual:nub-highlights'
const RESOLVED_ID = '\0' + VIRTUAL_ID
const SOURCE_FILE = 'src/pages/HomePage.tsx'

interface Snippet {
  lang: string
  code: string
}

/** Scan `<Source ... />` elements and pull out their literal `lang` and `code`. */
export function extractSourceSnippets(source: string): Snippet[] {
  const snippets: Snippet[] = []
  let index = 0
  while (true) {
    const start = source.indexOf('<Source', index)
    if (start === -1) break
    index = start + '<Source'.length
    const tagEnd = source.indexOf('/>', index)
    if (tagEnd === -1) break
    const tag = source.slice(index, tagEnd)

    const langMatch = /\blang=(?:"([^"]*)"|'([^']*)')/.exec(tag)
    const lang = langMatch ? (langMatch[1] ?? langMatch[2] ?? 'tsx') : 'tsx'

    const codeMarker = /\bcode=\{\s*`/.exec(tag)
    if (!codeMarker) continue
    const codeStart = codeMarker.index + codeMarker[0].length
    let i = codeStart
    let code = ''
    while (i < tag.length) {
      const ch = tag[i]
      if (ch === '\\') {
        const next = tag[i + 1]
        if (next === '`' || next === '\\' || next === '$') {
          code += next
          i += 2
          continue
        }
        code += ch
        i += 1
        continue
      }
      if (ch === '`') break
      code += ch
      i += 1
    }
    snippets.push({ lang, code: code.trim() })
  }
  return snippets
}

function keyFor(lang: string, code: string): string {
  return `${lang}\u0000${code.trim()}`
}

export function nubHighlights(): Plugin {
  let root = process.cwd()
  return {
    name: 'nub-highlights',
    enforce: 'pre',
    configResolved(config) {
      root = config.root
    },
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID
      return undefined
    },
    async load(id) {
      if (id !== RESOLVED_ID) return undefined
      const file = join(root, SOURCE_FILE)
      this.addWatchFile(file)
      const source = readFileSync(file, 'utf8')
      const snippets = extractSourceSnippets(source)
      const highlighter = await createHighlighter({
        themes: ['vesper'],
        langs: [...new Set(snippets.map((s) => s.lang))],
      })
      const map: Record<string, string> = {}
      for (const snippet of snippets) {
        const html = highlighter.codeToHtml(snippet.code, {
          lang: snippet.lang,
          theme: 'vesper',
          transformers: [
            {
              name: 'nub:source-pre',
              pre(node) {
                delete node.properties.style
                node.properties.class =
                  'nub-code-fg overflow-x-auto bg-transparent px-5 py-4 font-mono text-[0.8rem] leading-7'
              },
            },
          ],
        })
        map[keyFor(snippet.lang, snippet.code)] = html
      }
      return `export const highlights = ${JSON.stringify(map)};\nexport function lookup(lang, code) { return highlights[lang + '\\u0000' + (code ?? '').trim()]; }\n`
    },
  }
}
