/* Assigns heading ids (github-slugger) and exports the page's table of contents
   as `toc` from every MDX module, so the docs shell can render the TOC and the
   heading anchors without re-parsing the source. */

import GithubSlugger from 'github-slugger'
import { toString } from 'mdast-util-to-string'
import { define } from 'unist-util-mdx-define'
import { valueToEstree } from 'estree-util-value-to-estree'
import type { Root } from 'mdast'
import type { VFile } from 'vfile'

export interface TocEntry {
  depth: number
  url: string
  title: string
}

interface MdNode {
  type?: string
  depth?: number
  children?: MdNode[]
  data?: Record<string, unknown>
}

export function remarkToc() {
  return (tree: Root, file: VFile) => {
    const slugger = new GithubSlugger()
    const toc: TocEntry[] = []

    const walk = (node: MdNode) => {
      if (node.type === 'heading' && typeof node.depth === 'number') {
        const title = toString(node as never)
        const id = slugger.slug(title)
        const data = (node.data ?? {}) as {
          hProperties?: Record<string, unknown>
        }
        node.data = {
          ...data,
          hProperties: { ...(data.hProperties ?? {}), id },
        }
        if (node.depth >= 2 && node.depth <= 4) {
          toc.push({ depth: node.depth, url: `#${id}`, title })
        }
      }
      if (Array.isArray(node.children)) for (const child of node.children) walk(child)
    }

    walk(tree as unknown as MdNode)
    define(tree, file, { toc: valueToEstree(toc) })
  }
}
