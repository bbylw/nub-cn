/* Site-wide constants: origin, default metadata and the structured data emitted
   in the document head. */

export const SITE_URL = 'https://nubjs.com'

export const SITE_NAME = 'Nub'

export const TITLE = 'Nub — Node.js 全能工具包'

export const DESCRIPTION =
  'Nub 是一个 TypeScript 优先的 Node.js 工具包：在原生 Node 上运行 TypeScript 文件，更快的 npm run，兼容 pnpm 的包管理器，以及内置的 Node 版本管理器。无锁定。'

export const GITHUB_URL = 'https://github.com/nubjs/nub'

/** Current Nub release, substituted into docs code samples as `{{NUB_VERSION}}`. */
export const NUB_VERSION = '0.11.8'

export const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'SoftwareApplication',
      '@id': `${SITE_URL}/#software`,
      name: 'Nub',
      description: DESCRIPTION,
      url: SITE_URL,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'macOS, Linux, Windows',
      inLanguage: 'zh-CN',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      softwareRequirements: 'Node.js',
      author: { '@id': `${SITE_URL}/#org` },
    },
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#org`,
      name: 'Nub',
      url: SITE_URL,
      sameAs: [GITHUB_URL],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: 'Nub',
      url: SITE_URL,
      publisher: { '@id': `${SITE_URL}/#org` },
    },
  ],
}
