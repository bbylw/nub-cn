import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite-plus'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import mdx from '@mdx-js/rollup'
import remarkFrontmatter from 'remark-frontmatter'
import remarkMdxFrontmatter from 'remark-mdx-frontmatter'
import remarkGfm from 'remark-gfm'
import { nubContent } from './plugins/content'
import { nubEnv } from './plugins/env'
import { nubHighlights } from './plugins/highlight'
import { remarkToc } from './src/lib/remark-toc'
import { remarkGithubAlerts } from './src/lib/remark-github-alerts'
import { remarkNodeVersion } from './src/lib/remark-node-version'
import { rehypeShiki } from './src/lib/rehype-shiki'

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  plugins: [
    nubContent(),
    nubEnv(),
    nubHighlights(),
    mdx({
      remarkPlugins: [
        remarkFrontmatter,
        remarkMdxFrontmatter,
        remarkGfm,
        remarkNodeVersion,
        remarkGithubAlerts,
        remarkToc,
      ],
      rehypePlugins: [rehypeShiki],
    }),
    react(),
    tailwindcss(),
  ],
  build: {
    target: 'es2022',
  },
  server: {
    host: '127.0.0.1',
  },
})
