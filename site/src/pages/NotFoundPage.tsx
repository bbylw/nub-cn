import { Link } from 'react-router'
import { HomeNav } from '@/components/home-nav'
import { useDocumentHead } from '@/lib/meta'

export function NotFoundPage() {
  useDocumentHead({
    title: '页面未找到',
    description: '你访问的页面不存在，或已被移动。',
    canonical: '/404',
  })

  return (
    <>
      <HomeNav />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-start px-6 py-28">
        <p className="eyebrow text-fd-primary">404</p>
        <h1 className="mt-3 font-display text-4xl font-medium tracking-tight">页面未找到</h1>
        <p className="mt-4 text-[15px] leading-relaxed text-fd-muted-foreground">
          你访问的页面不存在，或已被移动。可以从文档首页重新开始。
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/docs"
            className="inline-flex h-10 items-center rounded-md bg-fd-primary px-4 text-sm font-medium text-fd-primary-foreground transition-opacity hover:opacity-90"
          >
            查看文档
          </Link>
          <Link
            to="/"
            className="inline-flex h-10 items-center rounded-md border border-fd-border px-4 text-sm text-fd-foreground transition-colors hover:bg-fd-accent"
          >
            回到首页
          </Link>
        </div>
      </main>
    </>
  )
}
