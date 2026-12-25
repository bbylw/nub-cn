import { useEffect, useState } from 'react'
import { readTheme, toggleTheme } from '@/lib/theme'

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  )
}

/** Light/dark switch. Renders the same markup on the server and on first
 *  client render (the icon follows `document.documentElement.dark` after mount),
 *  so hydration never mismatches. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const [theme, setTheme] = useState<'light' | 'dark' | null>(null)

  useEffect(() => {
    setTheme(readTheme())
  }, [])

  function onClick() {
    toggleTheme()
    setTheme(readTheme())
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="切换深浅色主题"
      title="切换深浅色主题"
      className={`inline-flex size-8 items-center justify-center rounded-md border border-fd-border bg-fd-card/50 text-fd-muted-foreground transition-colors hover:text-fd-foreground ${className}`}
    >
      {theme === 'light' ? <MoonIcon /> : <SunIcon />}
    </button>
  )
}
