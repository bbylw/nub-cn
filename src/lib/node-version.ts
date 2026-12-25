/* Single source of truth for the Node version shown in the homepage mockups and
   substituted into docs code samples. Resolved once at build time by
   plugins/env.ts (live release index from nodejs.org, with an offline fallback)
   so the server render and the hydrated client agree. */

import { nodeVersion } from 'virtual:nub-env'

export type NodeVersion = { full: string; major: string }

export function getLatestNode(): NodeVersion {
  return nodeVersion
}
