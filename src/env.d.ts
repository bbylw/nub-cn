/// <reference types="vite/client" />

declare module 'virtual:nub-content' {
  import type { PageMeta } from '../plugins/content'
  export const pages: PageMeta[]
  export const byUrl: Record<string, PageMeta>
}

declare module 'virtual:nub-env' {
  export const nodeVersion: { full: string; major: string }
  export const stars: number | null
}

declare module 'virtual:nub-highlights' {
  export const highlights: Record<string, string>
  export function lookup(lang: string, code: string): string | undefined
}

declare module '*.mdx' {
  import type { ComponentType } from 'react'
  import type { TocEntry } from './lib/remark-toc'
  const MDXContent: ComponentType<{ components?: Record<string, ComponentType<unknown>> }>
  export const frontmatter: Record<string, unknown>
  export const toc: TocEntry[]
  export default MDXContent
}
