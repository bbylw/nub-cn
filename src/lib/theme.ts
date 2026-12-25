/* Theme bootstrap: run before first paint (inline in index.html) so the `dark`
   class is on <html> before the page renders. Mirrors the previous site's
   next-themes behaviour: stored choice wins, otherwise follow the OS. */

export const THEME_BOOTSTRAP = `(function(){try{var t=localStorage.getItem('theme');var d=window.matchMedia('(prefers-color-scheme: dark)').matches;var dark=t==='dark'||(t!=='light'&&d);document.documentElement.classList.toggle('dark',dark);document.documentElement.style.colorScheme=dark?'dark':'light';}catch(e){document.documentElement.classList.add('dark');}})();`

export function readTheme(): 'light' | 'dark' {
  if (typeof document === 'undefined') return 'dark'
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

export function setTheme(theme: 'light' | 'dark'): void {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
  try {
    localStorage.setItem('theme', theme)
  } catch {
    /* storage unavailable */
  }
}

export function toggleTheme(): void {
  setTheme(readTheme() === 'dark' ? 'light' : 'dark')
}
