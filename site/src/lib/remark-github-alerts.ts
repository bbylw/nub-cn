/* Render GitHub-style alert blockquotes as the site's <Callout>.

   Markdown has no native handling for GitHub's alert syntax — `> [!NOTE]`,
   `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]` — so without this the
   marker renders as literal `[!NOTE]` text inside a plain blockquote. This walks
   the mdast, finds a blockquote whose first line is an alert marker, strips the
   marker, and rewrites the blockquote into the `<Callout>` registered in the MDX
   component map. */

const ALERTS: Record<string, { type: string; title: string }> = {
  NOTE: { type: 'info', title: '注意' },
  TIP: { type: 'success', title: '提示' },
  IMPORTANT: { type: 'info', title: '重要' },
  WARNING: { type: 'warn', title: '警告' },
  CAUTION: { type: 'error', title: '小心' },
}

const MARKER = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][^\S\n]*(?:\n|$)/i

interface MdNode {
  type?: string
  value?: unknown
  name?: string
  attributes?: unknown[]
  data?: unknown
  children?: MdNode[]
}

function toCallout(blockquote: MdNode): MdNode | undefined {
  const firstPara = blockquote.children?.[0]
  if (firstPara?.type !== 'paragraph') return undefined
  const lead = firstPara.children?.[0]
  if (lead?.type !== 'text' || typeof lead.value !== 'string') return undefined

  const m = lead.value.match(MARKER)
  if (!m) return undefined
  const meta = ALERTS[m[1]!.toUpperCase()]
  if (!meta) return undefined

  lead.value = lead.value.slice(m[0].length)
  if (lead.value === '' && firstPara.children?.length === 1) {
    blockquote.children?.shift()
  }

  const callout: MdNode = {
    type: 'mdxJsxFlowElement',
    name: 'Callout',
    attributes: [
      { type: 'mdxJsxAttribute', name: 'type', value: meta.type },
      { type: 'mdxJsxAttribute', name: 'title', value: meta.title },
    ],
    children: blockquote.children ?? [],
    data: { _mdxExplicitJsx: true },
  }
  return callout
}

export function remarkGithubAlerts() {
  return (tree: unknown) => {
    const walk = (node: MdNode) => {
      if (!Array.isArray(node.children)) return
      node.children = node.children.map((child) => {
        if (child.type === 'blockquote') {
          const callout = toCallout(child)
          if (callout) return callout
        }
        walk(child)
        return child
      })
    }
    walk(tree as MdNode)
  }
}
