import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { GitHubStarPill } from './github-star-pill'
import { SearchDialog } from './search-dialog'
import { ThemeToggle } from './theme-toggle'
import { Wordmark } from './wordmark'

function SearchIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  )
}

/* The home page's top bar: wordmark, 文档 link, search trigger, theme switch and
   the GitHub star pill. The pill is what StarNudge measures and points at. */
export function HomeNav() {
  const [searchOpen, setSearchOpen] = useState(false)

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

  return (
    <header id="nd-nav" className="sticky top-0 z-40 border-b border-fd-border bg-fd-background/85 backdrop-blur-md">
      <nav className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-6">
        <Link to="/" className="flex shrink-0 items-center" aria-label="Nub 首页">
          <Wordmark />
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <Link
            to="/docs"
            className="relative top-[0.8px] rounded-md px-2.5 py-1.5 text-sm text-fd-muted-foreground transition-colors hover:text-fd-foreground"
          >
            文档
          </Link>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex size-8 items-center justify-center rounded-md border border-fd-border bg-fd-card/50 text-fd-muted-foreground transition-colors hover:text-fd-foreground"
            aria-label="搜索文档"
          >
            <SearchIcon />
          </button>
          <ThemeToggle />
          <div className="hidden sm:block">
            <GitHubStarPill repo="nubjs/nub" />
          </div>
        </div>
      </nav>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  )
}
