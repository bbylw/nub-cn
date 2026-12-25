/* Sidebar navigation for docs and guides.

   Every entry points at a page's href, carries the page title verbatim, and
   command pages get a right-aligned mono chip. Entries whose page is missing or
   marked `unpublished` are filtered out before rendering. */

export interface NavItem {
  title: string
  href: string
  chip?: string
  items?: NavItem[]
}

export interface NavGroup {
  label?: string
  items: NavItem[]
}

export const NAV_GROUPS: NavGroup[] = [
  {
    items: [
      { title: '介绍', href: '/docs' },
      {
        title: '运行时',
        href: '/docs/runtime',
        chip: 'nub <file>',
        items: [
          { title: 'TypeScript', href: '/docs/runtime/typescript' },
          { title: 'JSX', href: '/docs/runtime/jsx' },
          { title: '装饰器', href: '/docs/runtime/decorators' },
          { title: '模块解析', href: '/docs/runtime/resolution' },
          { title: '环境变量文件', href: '/docs/runtime/env' },
          { title: '加载器', href: '/docs/runtime/loaders' },
          { title: 'Web Workers', href: '/docs/runtime/workers' },
          { title: 'Web Storage', href: '/docs/runtime/web-storage' },
        ],
      },
      { title: '监听模式', href: '/docs/watch', chip: 'nub watch' },
      {
        title: '运行器',
        href: '/docs/runner',
        chip: 'nubx',
        items: [
          { title: '脚本运行器', href: '/docs/runner/run', chip: 'nub run' },
          { title: '本地 bin 运行器', href: '/docs/runner/exec', chip: 'nub exec' },
          { title: '远程二进制运行器', href: '/docs/runner/dlx', chip: 'nub dlx' },
        ],
      },
      {
        title: '包管理器',
        href: '/docs/install',
        chip: 'nub install',
        items: [
          { title: 'pnpm', href: '/docs/install/pnpm' },
          { title: 'npm', href: '/docs/install/npm' },
          { title: 'Bun', href: '/docs/install/bun' },
          { title: 'Yarn', href: '/docs/install/yarn' },
          { title: '虚拟存储', href: '/docs/install/virtual-store' },
        ],
      },
      { title: 'Node 管理器', href: '/docs/node', chip: 'nub node' },
      {
        title: '包元管理器',
        href: '/docs/pm',
        chip: 'nub pm',
        items: [{ title: '包管理器垫片', href: '/docs/pm-shim' }],
      },
      { title: '插件', href: '/docs/plugins' },
      { title: '常见问题', href: '/docs/faq' },
      { title: 'GitHub Action', href: '/docs/setup-nub' },
      { title: 'Docker', href: '/docs/docker' },
    ],
  },
  {
    label: '指南',
    items: [
      { title: '指南', href: '/guides' },
      { title: '从 Bun 迁移到 Nub', href: '/guides/bun-to-nub' },
      { title: '在 Turborepo 中使用 Nub', href: '/guides/turborepo' },
    ],
  },
]

export const EYEBROW_BY_URL: Record<string, string> = {
  '/docs/runtime': 'nub <file>',
  '/docs/runner': 'nubx',
  '/docs/runner/run': 'nub run',
  '/docs/runner/exec': 'nub exec',
  '/docs/runner/dlx': 'nub dlx',
  '/docs/install': 'nub install',
  '/docs/node': 'nub node',
  '/docs/pm': 'nub pm',
  '/docs/watch': 'nub watch',
}

export function filterNavGroups(publishedUrls: ReadonlySet<string>): NavGroup[] {
  const keep = (item: NavItem): NavItem | undefined => {
    if (!publishedUrls.has(item.href)) return undefined
    const items = item.items
      ?.map(keep)
      .filter((child): child is NavItem => child !== undefined)
    return { ...item, ...(items && items.length > 0 ? { items } : { items: undefined }) }
  }
  return NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.map(keep).filter((item): item is NavItem => item !== undefined),
  })).filter((group) => group.items.length > 0)
}

/** Depth-first flattening of the nav — the reading order for prev/next pager. */
export function flattenNav(groups: NavGroup[]): NavItem[] {
  const out: NavItem[] = []
  const visit = (items: NavItem[]) => {
    for (const item of items) {
      out.push(item)
      if (item.items) visit(item.items)
    }
  }
  for (const group of groups) visit(group.items)
  return out
}

export function neighbors(url: string, groups: NavGroup[]): { prev?: NavItem; next?: NavItem } {
  const flat = flattenNav(groups)
  const index = flat.findIndex((item) => item.href === url)
  if (index === -1) return {}
  return { prev: flat[index - 1], next: flat[index + 1] }
}

export function parentSectionFor(
  url: string,
  groups: NavGroup[],
): NavItem | undefined {
  for (const group of groups) {
    for (const item of group.items) {
      if (item.items?.some((sub) => sub.href === url)) return item
    }
  }
  return undefined
}

export function findNavItem(url: string, groups: NavGroup[]): NavItem | undefined {
  for (const group of groups) {
    for (const item of group.items) {
      if (item.href === url) return item
      const sub = item.items?.find((child) => child.href === url)
      if (sub) return sub
    }
  }
  return undefined
}
