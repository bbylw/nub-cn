import type { MetadataRoute } from 'next';
import { source } from '@/lib/source';

const SITE = 'https://nubjs.com';

// Fully static — the URL set only changes on rebuild.
export const dynamic = 'force-static';
export const revalidate = false;

/**
 * XML sitemap covering every indexable HTML route: the marketing home,
 * and every docs page. The AI-readable `.mdx` / `.txt`
 * routes are intentionally omitted — they are agent endpoints, not pages we want
 * search engines to index as content.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
  ];

  const docsRoutes: MetadataRoute.Sitemap = source.getPages().map((page: ReturnType<typeof source.getPages>[number]) => ({
    url: `${SITE}${page.url}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: page.url === '/docs' ? 0.9 : 0.8,
  }));

  return [...staticRoutes, ...docsRoutes];
}
