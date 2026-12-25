/* Content manifest + MDX module loader.

   The manifest comes from `virtual:nub-content` (built by plugins/content.ts
   from the MDX frontmatter); the page bodies are code-split and loaded on
   demand. The prerender script preloads every module before rendering; the
   client preloads the active route before hydrating so the first paint is the
   server HTML. */

import type { ComponentType } from 'react'
import { pages, byUrl } from 'virtual:nub-content'
import type { PageMeta } from '../../plugins/content'
import type { TocEntry } from './remark-toc'

export type { PageMeta, TocEntry }

export { pages, byUrl }

export interface MdxModule {
  default: ComponentType<{ components?: Record<string, ComponentType<unknown>> }>
  frontmatter: Record<string, unknown>
  toc: TocEntry[]
}

const loaders = import.meta.glob('/content/**/*.mdx') as Record<string, () => Promise<MdxModule>>
const cache = new Map<string, MdxModule>()
const pending = new Map<string, Promise<MdxModule>>()

export function peekModule(file: string): MdxModule | undefined {
  return cache.get(file)
}

export function loadModule(file: string): Promise<MdxModule> {
  const cached = cache.get(file)
  if (cached) return Promise.resolve(cached)
  let promise = pending.get(file)
  if (!promise) {
    const loader = loaders[file]
    if (!loader) return Promise.reject(new Error(`Unknown content file: ${file}`))
    promise = loader().then((mod) => {
      cache.set(file, mod)
      pending.delete(file)
      return mod
    })
    pending.set(file, promise)
  }
  return promise
}

export async function preloadAll(): Promise<void> {
  await Promise.all(Object.keys(loaders).map((file) => loadModule(file)))
}

/** Resolve a docs/guides slug (wildcard param, '' for the index) to its page. */
export function pageFor(kind: 'docs' | 'guides', slug: string): PageMeta | undefined {
  const clean = slug.replace(/^\/+|\/+$/g, '')
  const url = clean ? `/${kind}/${clean}` : `/${kind}`
  const page = byUrl[url]
  return page && !page.unpublished ? page : undefined
}

/** Every published page in a section (used by sitemap and llms indexes). */
export function publishedPages(kind?: 'docs' | 'guides'): PageMeta[] {
  return pages.filter((p) => !p.unpublished && (!kind || p.kind === kind))
}
