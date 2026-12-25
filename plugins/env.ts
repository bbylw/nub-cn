/* Build-time environment values that must be identical on the server render and
   in the client bundle: the latest Node release (for the homepage mockups and
   docs code samples) and the nubjs/nub stargazer count. Fetched once per build
   with graceful fallbacks so an offline build never breaks. */

import type { Plugin } from 'vite'

const VIRTUAL_ID = 'virtual:nub-env'
const RESOLVED_ID = '\0' + VIRTUAL_ID

const NODE_FALLBACK = { full: '26.3.0', major: '26' }
const STARS_FALLBACK: number | null = null

let nodeVersionPromise: Promise<{ full: string; major: string }> | undefined

export function getNodeVersion(): Promise<{ full: string; major: string }> {
  nodeVersionPromise ??= (async () => {
    try {
      const res = await fetch('https://nodejs.org/dist/index.json', {
        signal: AbortSignal.timeout(4000),
      })
      if (!res.ok) return NODE_FALLBACK
      const all = (await res.json()) as { version: string }[]
      // nodejs.org lists the next major's alphas first.
      const latest = all.find(({ version }) => !version.includes('-'))
      const full = latest?.version.replace(/^v/, '')
      if (!full) return NODE_FALLBACK
      return { full, major: full.split('.')[0]! }
    } catch {
      return NODE_FALLBACK
    }
  })()
  return nodeVersionPromise
}

let starsPromise: Promise<number | null> | undefined

export function getStars(): Promise<number | null> {
  starsPromise ??= (async () => {
    try {
      const res = await fetch('https://api.github.com/repos/nubjs/nub', {
        headers: { Accept: 'application/vnd.github+json' },
        signal: AbortSignal.timeout(4000),
      })
      if (!res.ok) return STARS_FALLBACK
      const data = (await res.json()) as { stargazers_count?: number }
      return typeof data.stargazers_count === 'number' ? data.stargazers_count : STARS_FALLBACK
    } catch {
      return STARS_FALLBACK
    }
  })()
  return starsPromise
}

export function nubEnv(): Plugin {
  return {
    name: 'nub-env',
    enforce: 'pre',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID
      return undefined
    },
    async load(id) {
      if (id !== RESOLVED_ID) return undefined
      const [nodeVersion, stars] = await Promise.all([getNodeVersion(), getStars()])
      return `export const nodeVersion = ${JSON.stringify(nodeVersion)};\nexport const stars = ${JSON.stringify(stars)};\n`
    },
  }
}
