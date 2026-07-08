import {
  defineConfig,
  defineDocs,
} from 'fumadocs-mdx/config';
import { transformerDiff } from './src/lib/shiki-diff';
import { transformerConsole } from './src/lib/shiki-console';
import { remarkNodeVersion } from './src/lib/remark-node-version';

export const docs = defineDocs({
  dir: 'content/docs',
});

export const guides = defineDocs({
  dir: 'content/guides',
});

export default defineConfig({
  mdxOptions: {
    remarkPlugins: [remarkNodeVersion()],
    rehypeCodeOptions: {
      themes: {
        light: 'vesper',
        dark: 'vesper',
      },
      transformers: [transformerDiff(), transformerConsole()],
    },
  },
});
