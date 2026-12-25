import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import { App } from './App'
import { StarsContext } from './components/stars-context'
import { preloadAll, publishedPages, pages } from './lib/content'
import { getStarCount } from './lib/stars'
import { HOME_HEAD, pageTitle, renderHead } from './lib/meta'
import {
  orderedDocPages,
  renderLlmsFull,
  renderLlmsTxt,
  renderManifest,
  renderPageMarkdown,
  renderRobots,
  renderSitemap,
  renderStarsSvg,
} from './lib/static-routes'

export {
  HOME_HEAD,
  getStarCount,
  orderedDocPages,
  pageTitle,
  pages,
  publishedPages,
  renderHead,
  renderLlmsFull,
  renderLlmsTxt,
  renderManifest,
  renderPageMarkdown,
  renderRobots,
  renderSitemap,
  renderStarsSvg,
}

export async function preload(): Promise<void> {
  await preloadAll()
}

export function render(url: string): string {
  return renderToString(
    <StrictMode>
      <StarsContext.Provider value={getStarCount()}>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </StarsContext.Provider>
    </StrictMode>,
  )
}
