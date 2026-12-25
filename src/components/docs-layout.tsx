import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { publishedPages } from '@/lib/content'
import { filterNavGroups, neighbors as navNeighbors, type NavGroup, type NavItem } from '@/lib/nav'
import { GITHUB_URL } from '@/lib/site'
import type { TocEntry } from '@/lib/remark-toc'
import { GitHubStarPill } from './github-star-pill'
import { SearchDialog } from './search-dialog'
import { ThemeToggle } from './theme-toggle'
import { TocStarNudge } from './toc-star-nudge'
import { Wordmark } from './wordmark'

function MenuIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  )
}

function ChevronLeft() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m15 18-6-6 6-6" />
    </svg>
  )
}

function ChevronRight() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m9 18 6-6-6-6" />
    </svg>
  )
}

function Chip({ command }: { command: string }) {
  return (
    <code className="shrink-0 whitespace-nowrap rounded border border-fd-border/50 bg-fd-muted px-1 py-px font-mono text-[0.58rem] leading-tight font-normal text-fd-muted-foreground">
      {command}
    </code>
  )
}

function NavLink({
  item,
  current,
  onNavigate,
  nested = false,
}: {
  item: NavItem
  current: string
  onNavigate?: () => void
  nested?: boolean
}) {
  const active = item.href === current
  return (
    <Link
      to={item.href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={`flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-sm transition-colors ${
        active
          ? 'bg-fd-primary/10 font-medium text-fd-primary'
          : 'text-fd-muted-foreground hover:bg-fd-accent/60 hover:text-fd-foreground'
      } ${nested ? 'ps-5' : ''}`}
      style={{ fontStretch: nested ? undefined : '110%' }}
    >
      <span className="min-w-0">{item.title}</span>
      {item.chip ? <Chip command={item.chip} /> : null}
    </Link>
  )
}

function SidebarNav({ groups, current, onNavigate }: { groups: NavGroup[]; current: string; onNavigate?: () => void }) {
  return (
    <nav aria-label="文档导航" className="flex flex-col gap-5 px-3 pb-10 pt-5">
      {groups.map((group, gi) => (
        <div key={group.label ?? gi}>
          {group.label ? (
            <p className="mb-2 px-2.5 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-fd-muted-foreground/80">
              {group.label}
            </p>
          ) : null}
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => (
              <li key={item.href}>
                <NavLink item={item} current={current} onNavigate={onNavigate} />
                {item.items ? (
                  <ul className="mt-0.5 flex flex-col gap-0.5">
                    {item.items.map((child) => (
                      <li key={child.href}>
                        <NavLink item={child} current={current} onNavigate={onNavigate} nested />
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

function useActiveHeading(toc: TocEntry[]): string | null {
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    const onScroll = () => {
      let current: string | null = null
      for (const item of toc) {
        const id = decodeURIComponent(item.url.slice(1))
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= 120) current = item.url
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [toc])
  return active
}

function Toc({ toc }: { toc: TocEntry[] }) {
  const active = useActiveHeading(toc)
  if (toc.length === 0) return null
  return (
    <div>
      <p className="mb-3 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-fd-muted-foreground">本页目录</p>
      <ul className="flex flex-col gap-1 border-l border-fd-border text-sm">
        {toc.map((item) => {
          const isActive = active === item.url
          return (
            <li key={item.url}>
              <a
                href={item.url}
                className={`block border-l-2 py-1 pe-2 text-[0.8rem] leading-snug transition-colors ${
                  item.depth >= 3 ? 'ps-5' : 'ps-3'
                } ${
                  isActive
                    ? '-ml-px border-fd-primary text-fd-primary'
                    : '-ml-px border-transparent text-fd-muted-foreground hover:text-fd-foreground'
                }`}
              >
                {item.title}
              </a>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Pager({ prev, next }: { prev?: NavItem; next?: NavItem }) {
  if (!prev && !next) return null
  return (
    <nav
      aria-label="翻页"
      className="mt-12 grid gap-3 border-t border-fd-border pt-6 sm:mt-16 sm:grid-cols-2 sm:gap-4 sm:pt-8"
    >
      {prev ? (
        <Link
          to={prev.href}
          className="group flex flex-col gap-1.5 rounded-lg border border-fd-border p-4 text-sm transition-colors hover:border-fd-primary/40 hover:bg-fd-accent/40"
        >
          <span className="inline-flex items-center gap-1 text-xs text-fd-muted-foreground">
            <ChevronLeft /> 上一页
          </span>
          <span className="font-medium text-fd-foreground">{prev.title}</span>
        </Link>
      ) : (
        <span className="hidden sm:block" />
      )}
      {next ? (
        <Link
          to={next.href}
          className="group flex flex-col gap-1.5 rounded-lg border border-fd-border p-4 text-sm transition-colors hover:border-fd-primary/40 hover:bg-fd-accent/40 sm:col-start-2 sm:items-end"
        >
          <span className="inline-flex items-center gap-1 text-xs text-fd-muted-foreground">
            下一页 <ChevronRight />
          </span>
          <span className="font-medium text-fd-foreground">{next.title}</span>
        </Link>
      ) : null}
    </nav>
  )
}

export function DocsLayout({
  currentUrl,
  toc,
  children,
}: {
  currentUrl: string
  toc: TocEntry[]
  children: ReactNode
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const groups = useMemo(() => {
    const published = new Set(publishedPages().map((page) => page.url))
    return filterNavGroups(published)
  }, [])
  const { prev, next } = useMemo(() => navNeighbors(currentUrl, groups), [currentUrl, groups])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (mobileOpen) setMobileOpen(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUrl])

  return (
    <div id="nd-docs-layout" className="flex min-h-screen flex-col">
      <header id="nd-nav" className="sticky top-0 z-40 border-b border-fd-border bg-fd-background/85 backdrop-blur-md">
        <nav className="mx-auto flex h-14 max-w-[80rem] items-center gap-2 px-4 md:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? '关闭导航' : '打开导航'}
            aria-expanded={mobileOpen}
            className="inline-flex size-8 items-center justify-center rounded-md border border-fd-border text-fd-muted-foreground lg:hidden"
          >
            {mobileOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
          <Link to="/" className="flex shrink-0 items-center" aria-label="Nub 首页">
            <Wordmark />
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex h-8 items-center gap-2 rounded-md border border-fd-border bg-fd-card/50 px-2.5 text-xs text-fd-muted-foreground transition-colors hover:text-fd-foreground"
              aria-label="搜索文档"
            >
              <SearchIcon />
              <span className="hidden sm:inline">搜索</span>
              <kbd className="hidden rounded border border-fd-border px-1 font-mono text-[10px] sm:inline">⌘K</kbd>
            </button>
            <ThemeToggle />
            <div className="hidden sm:block">
              <GitHubStarPill repo="nubjs/nub" />
            </div>
          </div>
        </nav>
      </header>

      <div className="mx-auto flex w-full max-w-[80rem] flex-1">
        <aside
          id="nd-sidebar"
          className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-[290px] shrink-0 overflow-y-auto border-r border-fd-border nub-scrollbar lg:block"
        >
          <SidebarNav groups={groups} current={currentUrl} />
        </aside>

        {mobileOpen ? (
          <div className="fixed inset-0 top-14 z-30 lg:hidden">
            <div className="absolute inset-0 bg-fd-overlay" onClick={() => setMobileOpen(false)} />
            <aside className="relative h-full w-[290px] max-w-[85vw] overflow-y-auto border-r border-fd-border bg-fd-background nub-scrollbar">
              <SidebarNav groups={groups} current={currentUrl} onNavigate={() => setMobileOpen(false)} />
            </aside>
          </div>
        ) : null}

        <main className="min-w-0 flex-1 px-4 py-8 md:px-8 lg:px-12">
          <div className="flex gap-12">
            <article id="nd-page" className="min-w-0 flex-1">
              {children}
              <Pager prev={prev} next={next} />
            </article>
            <aside className="hidden w-[220px] shrink-0 xl:block">
              <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pb-16 nub-scrollbar">
                <Toc toc={toc} />
                <div className="mt-6">
                  <TocStarNudge href={GITHUB_URL} />
                </div>
              </div>
            </aside>
          </div>
        </main>
      </div>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}
