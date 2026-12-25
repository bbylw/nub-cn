/* Shiki highlighting for every fenced code block.

   Replaces the fumadocs `rehypeCode` pipeline: highlights with the `vesper`
   theme, runs the site's diff + console transformers, and wraps each block in
   the `<figure class="shiki">` chrome the site's CSS paints (title bar, copy
   button, wide breakout). */

import type { Element, ElementContent, Root } from 'hast'
import { visit } from 'unist-util-visit'
import { createHighlighter, type Highlighter, type ShikiTransformer } from 'shiki'
import { transformerDiff } from './shiki-diff'
import { transformerConsole } from './shiki-console'

const LANGS = [
  'bash',
  'sh',
  'shell',
  'shellscript',
  'shellsession',
  'console',
  'zsh',
  'typescript',
  'ts',
  'tsx',
  'jsx',
  'javascript',
  'js',
  'json',
  'jsonc',
  'json5',
  'yaml',
  'toml',
  'ini',
  'text',
  'plaintext',
  'dockerfile',
  'diff',
  'ansi',
  'mdx',
  'markdown',
  'html',
  'css',
  'sql',
  'rust',
  'python',
  'powershell',
  'bat',
  'http',
  'nix',
]

let highlighterPromise: Promise<Highlighter> | undefined

function getHighlighter(): Promise<Highlighter> {
  highlighterPromise ??= createHighlighter({
    themes: ['vesper'],
    langs: LANGS,
  }).catch((error) => {
    highlighterPromise = undefined
    throw error
  })
  return highlighterPromise
}

const COPY_ICON: Element = {
  type: 'element',
  tagName: 'svg',
  properties: {
    width: '15',
    height: '15',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
  },
  children: [
    {
      type: 'element',
      tagName: 'rect',
      properties: { x: '9', y: '9', width: '11', height: '11', rx: '2' },
      children: [],
    },
    {
      type: 'element',
      tagName: 'path',
      properties: { d: 'M5 15V5a2 2 0 0 1 2-2h10' },
      children: [],
    },
  ],
}

function textOf(node: ElementContent | Element): string {
  if (node.type === 'text') return node.value
  if (node.type === 'element') return node.children.map(textOf).join('')
  return ''
}

function parseMeta(meta: string): { title?: string; wide: boolean } {
  const titleMatch = /\btitle=(?:"([^"]*)"|'([^']*)')/.exec(meta)
  return {
    title: titleMatch ? (titleMatch[1] ?? titleMatch[2] ?? '') : undefined,
    wide: /\bwide\b/.test(meta),
  }
}

function parsePre(node: Element): { lang: string; code: string; meta: string } | undefined {
  const head = node.children.find(
    (child): child is Element => child.type === 'element' && child.tagName === 'code',
  )
  if (!head) return undefined
  const classes: unknown = head.properties?.className
  const classList: string[] = Array.isArray(classes)
    ? classes.map(String)
    : typeof classes === 'string'
      ? classes.split(/\s+/)
      : []
  const languageClass = classList.find((name) => name.startsWith('language-'))
  const metaValue =
    (head.data as { meta?: unknown } | undefined)?.meta ?? head.properties?.metastring
  const meta = typeof metaValue === 'string' ? metaValue : ''
  return {
    lang: languageClass ? languageClass.slice('language-'.length) : 'text',
    code: textOf(head),
    meta,
  }
}

export function rehypeShiki() {
  return async (tree: Root) => {
    const targets: Element[] = []
    visit(tree, 'element', (node: Element) => {
      if (node.tagName === 'pre' && parsePre(node)) targets.push(node)
    })
    if (targets.length === 0) return

    const highlighter = await getHighlighter()

    for (const pre of targets) {
      const parsed = parsePre(pre)!
      const meta = parseMeta(parsed.meta)
      let lang = parsed.lang
      if (!highlighter.getLoadedLanguages().includes(lang)) lang = 'text'

      const transformers: ShikiTransformer[] = [transformerDiff(), transformerConsole()]
      const result = highlighter.codeToHast(parsed.code, {
        lang,
        theme: 'vesper',
        transformers,
      })

      const preNode = result.children.find(
        (child): child is Element => child.type === 'element' && child.tagName === 'pre',
      )
      if (!preNode) continue

      // Drop Shiki's inline background/color so the site's panel CSS owns them.
      if (preNode.properties) delete preNode.properties.style

      const figureChildren: ElementContent[] = []
      if (meta.title) {
        figureChildren.push({
          type: 'element',
          tagName: 'div',
          properties: { className: ['nub-code-title'] },
          children: [{ type: 'text', value: meta.title }],
        })
      }
      figureChildren.push(preNode)
      figureChildren.push({
        type: 'element',
        tagName: 'button',
        properties: {
          type: 'button',
          className: ['nub-code-copy'],
          'data-copy-code': '',
          'aria-label': '复制代码',
        },
        children: [COPY_ICON],
      })

      const figure: Element = {
        type: 'element',
        tagName: 'figure',
        properties: {
          className: ['shiki'],
          'data-language': lang,
          ...(meta.wide ? { 'data-wide': '' } : {}),
        },
        children: figureChildren,
      }

      // Replace the original <pre> in its parent with the figure.
      replaceNode(tree, pre, figure)
    }
  }
}

function replaceNode(root: Root, target: Element, replacement: Element): void {
  type AnyNode = { children?: unknown[] }
  const walk = (node: AnyNode): boolean => {
    if (!node.children) return false
    const index = node.children.indexOf(target)
    if (index !== -1) {
      node.children[index] = replacement
      return true
    }
    for (const child of node.children) {
      if (child && typeof child === 'object' && walk(child as AnyNode)) return true
    }
    return false
  }
  walk(root as unknown as AnyNode)
}

export { COPY_ICON }
