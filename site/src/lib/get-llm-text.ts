import type { InferPageType } from 'fumadocs-core/source';
import { source } from '@/lib/source';

type DocsPage = InferPageType<typeof source>;

interface LLMTextPageData {
  title: string;
  description?: string;
  content: string;
}

function getPageData(page: DocsPage): LLMTextPageData {
  return page?.data as unknown as LLMTextPageData;
}

/**
 * Render a single page (docs) to LLM-friendly Markdown.
 *
 * Uses `page.data.content`, which returns the raw MDX source for the page.
 */
export async function getLLMText(page: DocsPage): Promise<string> {
  const data = getPageData(page);
  const content = data.content;
  const description = data.description
    ? `\n> ${data.description}\n`
    : '\n';

  return `# ${data.title} (${page.url})
${description}
${content}`;
}
