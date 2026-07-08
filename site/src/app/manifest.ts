import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Nub',
    short_name: 'Nub',
    description:
      'Nub 是一个 TypeScript 优先的 Node.js 工具包：在原生 Node 上运行 TypeScript 文件，更快的 npm run，兼容 pnpm 的包管理器，以及内置的 Node 版本管理器。无锁定。',
    start_url: '/',
    display: 'standalone',
    theme_color: '#100f0d',
    background_color: '#100f0d',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
