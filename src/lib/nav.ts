/* Sidebar navigation for docs and guides, mirroring the upstream site's page
   hierarchy with Chinese titles.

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
          { title: 'Varlock', href: '/docs/runtime/varlock' },
          { title: '加载器', href: '/docs/runtime/loaders' },
          { title: '现代 API', href: '/docs/runtime/modern-apis' },
          { title: 'Web Workers', href: '/docs/runtime/workers' },
          { title: 'Web Storage', href: '/docs/runtime/web-storage' },
          { title: '线程池', href: '/docs/runtime/threadpool' },
          { title: '调试', href: '/docs/runtime/debugging' },
        ],
      },
      { title: '监听模式', href: '/docs/watch', chip: 'nub watch' },
      { title: '脚本运行器', href: '/docs/run', chip: 'nub run' },
      { title: 'bin 运行器', href: '/docs/nubx', chip: 'nubx' },
      { title: '统一运行器', href: '/docs/standalone', chip: 'nubr' },
      { title: '创建 Nub 项目', href: '/docs/init' },
      {
        title: '包管理器',
        href: '/docs/install',
        chip: 'nub install',
        items: [
          { title: 'pnpm', href: '/docs/install/pnpm' },
          { title: 'npm', href: '/docs/install/npm' },
          { title: 'Bun', href: '/docs/install/bun' },
          { title: 'Yarn', href: '/docs/install/yarn' },
          { title: '存储与布局', href: '/docs/install/virtual-store' },
        ],
      },
      { title: 'Node 管理器', href: '/docs/node', chip: 'nub node' },
      {
        title: '包元管理器',
        href: '/docs/pm',
        chip: 'nub pm',
        items: [{ title: 'Corepack 风格垫片', href: '/docs/pm/pm-shim' }],
      },
      { title: '配置参考', href: '/docs/config', chip: 'nub.jsonc' },
      {
        title: '部署',
        href: '/docs/deployment',
        items: [
          { title: 'GitHub Action', href: '/docs/deployment/github-action' },
          { title: 'Docker', href: '/docs/deployment/docker' },
          { title: 'Vercel', href: '/docs/deployment/vercel' },
          { title: 'Cloudflare', href: '/docs/deployment/cloudflare' },
          { title: 'Railway', href: '/docs/deployment/railway' },
          { title: 'Render', href: '/docs/deployment/render' },
          { title: 'AWS Lambda', href: '/docs/deployment/aws-lambda' },
          { title: 'Google Cloud Run', href: '/docs/deployment/google-cloud-run' },
        ],
      },
      { title: '插件', href: '/docs/plugins' },
      { title: '常见问题', href: '/docs/faq' },
    ],
  },
  {
    label: '指南',
    items: [
      { title: '指南', href: '/guides' },
      { title: '从 Bun 迁移到 Nub', href: '/guides/bun-to-nub' },
      { title: '在 Nub 上运行 NestJS', href: '/guides/nestjs' },
      { title: '在 Turborepo 中使用 Nub', href: '/guides/turborepo' },
      { title: 'Nub 与 Vite+ 对比', href: '/guides/vite-plus' },
    ],
  },
]

export const EYEBROW_BY_URL: Record<string, string> = {
  '/docs/runtime': 'nub <file>',
  '/docs/run': 'nub run',
  '/docs/nubx': 'nubx',
  '/docs/install': 'nub install',
  '/docs/node': 'nub node',
  '/docs/pm': 'nub pm',
  '/docs/watch': 'nub watch',
  '/docs/standalone': 'nubr',
  '/docs/config': 'nub.jsonc',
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

export function parentSectionFor(url: string, groups: NavGroup[]): NavItem | undefined {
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
