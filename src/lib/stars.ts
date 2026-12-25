/* Stargazer count for nubjs/nub, resolved at build time by plugins/env.ts. */

import { stars } from 'virtual:nub-env'

export function getStarCount(): number | null {
  return stars
}

/** Compact thousands formatting matching GitHub's "1.1k" presentation. */
export function formatStars(count: number): string {
  if (count < 1000) return String(count)
  const k = count / 1000
  return k < 10 ? `${k.toFixed(1).replace(/\.0$/, '')}k` : `${Math.round(k)}k`
}
