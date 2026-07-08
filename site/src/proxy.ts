import { NextRequest, NextResponse } from 'next/server';

/**
 * Content negotiation: when an AI agent or CLI requests a canonical docs URL
 * with `Accept: text/markdown`, serve the pre-built raw-markdown variant from
 * the `/llms/` prefix instead of the rendered HTML page.
 *
 * Example:
 *   curl -H 'Accept: text/markdown' https://nubjs.com/docs/run
 *   -> 200 text/markdown (same body as /llms/docs/run.mdx)
 *
 * Normal browser requests (Accept: text/html or no Accept) pass through
 * unchanged. The trigger is the Accept header only — not the User-Agent.
 */

function acceptsMarkdown(accept: string): boolean {
  // Accept can be a comma-separated list of media-types with optional q-values,
  // e.g. "text/html,application/xhtml+xml,text/markdown;q=0.9,*/*;q=0.8".
  // We just need to detect the presence of text/markdown anywhere in the list.
  return accept.split(',').some((part) => part.trim().split(';')[0].trim() === 'text/markdown');
}

export function proxy(req: NextRequest) {
  const accept = req.headers.get('accept') ?? '';
  const { pathname } = req.nextUrl;

  if (acceptsMarkdown(accept)) {
    if (pathname.startsWith('/docs/')) {
      // /docs/run  ->  /llms/docs/run.mdx
      const slug = pathname.slice('/docs'.length); // e.g. "/run" or "/some/nested"
      return NextResponse.rewrite(new URL(`/llms/docs${slug}.mdx`, req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  // Run on /docs/* paths only. Excludes static assets, API routes,
  // and the /llms/* routes themselves.
  matcher: ['/docs/:path*'],
};
