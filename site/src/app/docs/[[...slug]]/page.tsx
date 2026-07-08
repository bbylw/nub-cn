import type { Metadata } from 'next';
import { source } from '@/lib/source';
import {
  DocsPage,
  DocsBody,
  DocsDescription,
  DocsTitle,
} from 'fumadocs-ui/page';
import { notFound } from 'next/navigation';
import { AIActions } from '@/components/ai-actions';
import { GitHubStarButton } from '@/components/github-star-button';
import { TocStarNudge } from '@/components/toc-star-nudge';
import { getMDXComponents } from '../../../../mdx-components';

interface DocsPageData {
  title: string;
  description?: string;
  full?: boolean;
  body: React.FC<{ components?: Record<string, React.ComponentType<unknown>> }>;
  toc: { title: React.ReactNode; url: string; depth: number }[];
}

function getDocsPageData(page: ReturnType<typeof source.getPage>): DocsPageData {
  return page?.data as unknown as DocsPageData;
}

/* Footer rendered below the prev/next pager: a GitHub-style Star button with a
   live stargazer count, with generous vertical breathing room above + below. */
function PageStarFooter() {
  return (
    <div className="my-10 flex items-center justify-center">
      <GitHubStarButton repo="nubjs/nub" />
    </div>
  );
}

export default async function Page(props: {
  params: Promise<{ slug?: string[] }>;
}) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const data = getDocsPageData(page);
  const MDXContent = data.body;

  return (
    <DocsPage
      toc={data.toc}
      full={data.full}
      tableOfContent={{ footer: <TocStarNudge href="https://github.com/nubjs/nub" /> }}
      footer={{ children: <PageStarFooter /> }}
    >
      <DocsTitle>{data.title}</DocsTitle>
      <DocsDescription>{data.description}</DocsDescription>
      <AIActions
        markdownUrl={`/llms${page.url}.mdx`}
        pageUrl={page.url}
        githubUrl="https://github.com/nubjs/nub"
      />
      {/* fumadocs' DocsPage emits no <main>/landmark; mark the prose body as the
          page's main landmark so the doc has exactly one (WCAG / Lighthouse). */}
      <DocsBody role="main">
        <MDXContent components={getMDXComponents({}) as Record<string, React.ComponentType<unknown>>} />
      </DocsBody>
    </DocsPage>
  );
}

export function generateStaticParams() {
  return source.generateParams();
}

/* Pages mapping to a concrete command surface get the command spelling as the
   social-card eyebrow (matching the sidebar chips in docs/layout.tsx); others
   fall back to a plain "Documentation" label. */
const EYEBROW_BY_URL: Record<string, string> = {
  '/docs/runtime': 'nub <file>',
  '/docs/runner': 'nubx',
  '/docs/runner/run': 'nub run',
  '/docs/runner/exec': 'nub exec',
  '/docs/runner/dlx': 'nub dlx',
  '/docs/install': 'nub install',
  '/docs/node': 'nub node',
  '/docs/pm': 'nub pm',
  '/docs/watch': 'nub watch',
};

/* Use the static OG image for all docs pages (dynamic OG not supported with static export). */
function ogImageUrl(): string {
  return '/og.svg';
}

export async function generateMetadata(props: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const data = getDocsPageData(page);
  const { title, description } = data;
  const ogImage = ogImageUrl();

  return {
    title,
    description,
    // Self-canonical: each docs page points at its own URL rather than
    // inheriting the root layout's `/` canonical.
    alternates: { canonical: page.url },
    openGraph: {
      type: 'article',
      url: page.url,
      title,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}
