import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router'
import { publishedPages } from '@/lib/content'

interface SearchEntry {
  url: string
  title: string
  description: string
  headings: { title: string; url: string }[]
}

function buildIndex(): SearchEntry[] {
  return publishedPages().map((page) => ({
    url: page.url,
    title: page.title,
    description: page.description,
    headings: page.toc.map((item) => ({ title: item.title, url: item.url })),
  }))
}

function score(entry: SearchEntry, query: string): number {
  const q = query.toLowerCase()
  const title = entry.title.toLowerCase()
  const desc = entry.description.toLowerCase()
  if (title === q) return 100
  if (title.startsWith(q)) return 80
  if (title.includes(q)) return 60
  if (desc.includes(q)) return 40
  if (entry.url.toLowerCase().includes(q)) return 30
  if (entry.headings.some((h) => h.title.toLowerCase().includes(q))) return 20
  return 0
}

/** ⌘K / Ctrl-K search over every published docs and guides page. */
export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const index = useMemo(buildIndex, [])

  const results = useMemo(() => {
    const q = query.trim()
    if (!q) return index.slice(0, 12)
    return index
      .map((entry) => ({ entry, s: score(entry, q) }))
      .filter((item) => item.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 12)
      .map((item) => item.entry)
  }, [index, query])

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActive(0)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const timer = window.setTimeout(() => inputRef.current?.focus(), 10)
    return () => {
      document.removeEventListener('keydown', onKey)
      window.clearTimeout(timer)
    }
  }, [open, onClose])

  if (!open || typeof document === 'undefined') return null

  function go(entry: SearchEntry | undefined) {
    if (!entry) return
    onClose()
    navigate(entry.url)
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="搜索文档">
      <div className="fixed inset-0 bg-fd-overlay backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-xl overflow-hidden rounded-xl border border-fd-border bg-fd-popover shadow-2xl">
        <div className="flex items-center gap-2 border-b border-fd-border px-4">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-fd-muted-foreground" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setActive((i) => Math.min(i + 1, results.length - 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActive((i) => Math.max(i - 1, 0))
              } else if (e.key === 'Enter') {
                e.preventDefault()
                go(results[active])
              }
            }}
            placeholder="搜索文档…"
            className="h-12 w-full bg-transparent text-[15px] text-fd-foreground outline-none placeholder:text-fd-muted-foreground"
          />
          <kbd className="rounded border border-fd-border px-1.5 py-0.5 font-mono text-[10px] text-fd-muted-foreground">ESC</kbd>
        </div>
        <ul className="max-h-[60vh] overflow-y-auto p-2 nub-scrollbar">
          {results.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm text-fd-muted-foreground">没有匹配的页面</li>
          ) : (
            results.map((entry, i) => (
              <li key={entry.url}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(entry)}
                  className={`flex w-full flex-col items-start gap-0.5 rounded-lg px-3 py-2 text-left ${
                    i === active ? 'bg-fd-accent text-fd-accent-foreground' : 'text-fd-foreground'
                  }`}
                >
                  <span className="text-sm font-medium">{entry.title}</span>
                  <span className="line-clamp-1 text-xs text-fd-muted-foreground">{entry.description || entry.url}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>,
    document.body,
  )
}
