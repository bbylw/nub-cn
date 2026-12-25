import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './App'
import { StarsContext } from './components/stars-context'
import { loadModule, pageFor } from './lib/content'
import { getStarCount } from './lib/stars'
import './styles/global.css'

const CHECK_ICON =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'

/** Delegated copy handler for every code block's copy button. */
function installCopyHandler(): void {
  document.addEventListener('click', (event) => {
    const target = event.target as Element | null
    const button = target?.closest?.('button[data-copy-code]') as HTMLButtonElement | null
    if (!button) return
    const figure = button.closest('figure')
    const pre = figure?.querySelector('pre')
    if (!pre) return
    const text = (pre.innerText ?? '').replace(/\n$/, '')
    void navigator.clipboard
      .writeText(text)
      .then(() => {
        if (button.dataset.copied) return
        const original = button.innerHTML
        button.dataset.copied = '1'
        button.innerHTML = CHECK_ICON
        window.setTimeout(() => {
          button.innerHTML = original
          delete button.dataset.copied
        }, 1600)
      })
      .catch(() => {
        /* clipboard unavailable */
      })
  })
}

/** Load the active docs/guides page module before hydrating so the first render
 *  matches the prerendered HTML. */
async function preloadCurrentRoute(): Promise<void> {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  const match = /^\/(docs|guides)(?:\/(.*))?$/.exec(path)
  if (!match) return
  const kind = match[1] as 'docs' | 'guides'
  const page = pageFor(kind, match[2] ?? '')
  if (!page) return
  try {
    await loadModule(page.file)
  } catch {
    /* fall through: the route will render its loading state */
  }
}

async function start(): Promise<void> {
  installCopyHandler()
  await preloadCurrentRoute()
  const container = document.getElementById('root')
  if (!container) return
  const app = (
    <StrictMode>
      <StarsContext.Provider value={getStarCount()}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </StarsContext.Provider>
    </StrictMode>
  )
  if (container.hasChildNodes()) hydrateRoot(container, app)
  else createRoot(container).render(app)
}

void start()
