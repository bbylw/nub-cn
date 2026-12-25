/* Per-route document head: rendered to static HTML at build time by
   scripts/prerender.mjs and kept in sync during client-side navigation. */

import { useEffect } from 'react'
import { DESCRIPTION, JSON_LD, SITE_NAME, SITE_URL, TITLE } from './site'

export interface HeadData {
  title: string
  description: string
  /** Route path, e.g. `/docs/runtime`; made absolute against SITE_URL. */
  canonical: string
  type?: 'website' | 'article'
  image?: string
  jsonLd?: boolean
}

export const HOME_HEAD: HeadData = {
  title: TITLE,
  description: DESCRIPTION,
  canonical: '/',
  type: 'website',
  image: '/og.svg',
  jsonLd: true,
}

export function pageTitle(title: string): string {
  return title === TITLE ? title : `${title} — ${SITE_NAME}`
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function absolute(path: string): string {
  if (/^https?:\/\//.test(path)) return path
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

/** Render the route's head tags as an HTML string (for the static build). */
export function renderHead(data: HeadData): string {
  const title = pageTitle(data.title)
  const canonical = absolute(data.canonical)
  const image = absolute(data.image ?? '/og.svg')
  const type = data.type ?? 'website'
  const tags: string[] = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(data.description)}" />`,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(data.description)}" />`,
    `<meta property="og:image" content="${escapeHtml(image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(data.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
    `<link rel="icon" type="image/svg+xml" href="/icon.svg" />`,
    `<link rel="alternate icon" href="/favicon.ico" sizes="32x32" />`,
    `<link rel="apple-touch-icon" href="/apple-touch-icon.png" />`,
    `<link rel="manifest" href="/manifest.webmanifest" />`,
    `<meta name="theme-color" media="(prefers-color-scheme: light)" content="#faf7f0" />`,
    `<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#100f0d" />`,
  ]
  if (data.jsonLd) {
    tags.push(
      `<script type="application/ld+json">${JSON.stringify(JSON_LD).replace(/</g, '\\u003c')}</script>`,
    )
  }
  return tags.join('\n    ')
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertLink(rel: string, href: string): void {
  let el = document.head.querySelector(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

/** Keep document.title and the social meta tags in sync on client navigation. */
export function useDocumentHead(data: HeadData): void {
  const { title, description, canonical, type, image } = data
  useEffect(() => {
    const fullTitle = pageTitle(title)
    const url = absolute(canonical)
    const img = absolute(image ?? '/og.svg')
    document.title = fullTitle
    upsertMeta('name', 'description', description)
    upsertLink('canonical', url)
    upsertMeta('property', 'og:type', type ?? 'website')
    upsertMeta('property', 'og:url', url)
    upsertMeta('property', 'og:title', fullTitle)
    upsertMeta('property', 'og:description', description)
    upsertMeta('property', 'og:image', img)
    upsertMeta('name', 'twitter:title', fullTitle)
    upsertMeta('name', 'twitter:description', description)
    upsertMeta('name', 'twitter:image', img)
  }, [title, description, canonical, type, image])
}
