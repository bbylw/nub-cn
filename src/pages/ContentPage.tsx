import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { AIActions } from '@/components/ai-actions'
import { DocsLayout } from '@/components/docs-layout'
import { GitHubStarButton } from '@/components/github-star-button'
import { loadModule, pageFor, peekModule, type MdxModule, type PageMeta } from '@/lib/content'
import { mdxComponents } from '@/lib/mdx-components'
import { useDocumentHead } from '@/lib/meta'
import { EYEBROW_BY_URL } from '@/lib/nav'
import { GITHUB_URL } from '@/lib/site'
import { NotFoundPage } from './NotFoundPage'

function ContentPageInner({ page, kind }: { page: PageMeta; kind: 'docs' | 'guides' }) {
  const [mod, setMod] = useState<MdxModule | null>(() => peekModule(page.file) ?? null)

  useEffect(() => {
    if (mod) return
    let alive = true
    loadModule(page.file).then((loaded) => {
      if (alive) setMod(loaded)
    })
    return () => {
      alive = false
    }
  }, [page.file, mod])

  useDocumentHead({
    title: page.title,
    description: page.description,
    canonical: page.url,
    type: 'article',
  })

  if (!mod) {
    return (
      <DocsLayout currentUrl={page.url} toc={[]}>
        <div className="py-24 text-sm text-fd-muted-foreground">加载中…</div>
      </DocsLayout>
    )
  }

  const MDXContent = mod.default
  const toc = mod.toc && mod.toc.length > 0 ? mod.toc : page.toc
  const eyebrow = EYEBROW_BY_URL[page.url] ?? (kind === 'guides' ? '指南' : '文档')

  return (
    <DocsLayout currentUrl={page.url} toc={toc}>
      <header className="mb-6">
        <p className="eyebrow text-fd-primary">{eyebrow}</p>
        <h1 className="mt-2 text-balance font-display text-3xl font-medium leading-tight tracking-tight md:text-4xl">
          {page.title}
        </h1>
        {page.description ? (
          <p className="mt-3 text-lg leading-relaxed text-fd-muted-foreground">{page.description}</p>
        ) : null}
      </header>
      <AIActions
        markdownUrl={`/llms${page.url}.mdx`}
        pageUrl={page.url}
        githubUrl={GITHUB_URL}
      />
      {/* Mark the prose body as the page's main landmark so the doc has exactly
          one (WCAG / Lighthouse). */}
      <div role="main" className="prose max-w-none">
        <MDXContent components={mdxComponents} />
      </div>
      {kind === 'docs' ? (
        <div className="my-10 flex items-center justify-center">
          <GitHubStarButton repo="nubjs/nub" />
        </div>
      ) : null}
    </DocsLayout>
  )
}

export function ContentPage({ kind }: { kind: 'docs' | 'guides' }) {
  const params = useParams()
  const slug = params['*'] ?? ''
  const page = pageFor(kind, slug)
  if (!page) return <NotFoundPage />
  return <ContentPageInner key={page.url} page={page} kind={kind} />
}
