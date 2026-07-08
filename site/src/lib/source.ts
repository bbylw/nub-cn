import { loader } from 'fumadocs-core/source';
import { docs, guides } from '@/.source/server';

export const source = loader(docs.toFumadocsSource(), {
  baseUrl: '/docs',
});

export const guidesSource = loader(guides.toFumadocsSource(), {
  baseUrl: '/guides',
});
