/* Build-time substitution of current Node version into docs code samples.
   Replaces `{{NODE_VERSION}}` (full, e.g. 26.3.0) and `{{NODE_MAJOR}}` (e.g. 26)
   inside fenced code blocks and inline code, so version-pin examples track the
   newest Node release on each docs rebuild instead of drifting.

   Tokens MUST live inside fenced code or inline code only — MDX evaluates `{…}`
   in prose as a JS expression. */

import { getNodeVersion } from '../../plugins/env'

interface MdNode {
  type?: string
  value?: unknown
  children?: MdNode[]
}

export function remarkNodeVersion() {
  return async (tree: unknown): Promise<void> => {
    const { full, major } = await getNodeVersion()
    const substitute = (value: string): string =>
      value.split('{{NODE_VERSION}}').join(full).split('{{NODE_MAJOR}}').join(major)

    const walk = (node: unknown): void => {
      if (!node || typeof node !== 'object') return
      const n = node as MdNode
      if ((n.type === 'code' || n.type === 'inlineCode') && typeof n.value === 'string') {
        n.value = substitute(n.value)
      }
      if (Array.isArray(n.children)) for (const child of n.children) walk(child)
    }
    walk(tree)
  }
}
