import type { PageRepositoryPort } from '@gemstone/core';

import { mapPage } from '../mappers/page.mapper';
import type { ContentTransport } from '../transport/content-transport.port';
import { docSeoNoIndex, publishedWhere } from './query.helpers';

export function createPayloadPageRepository(transport: ContentTransport): PageRepositoryPort {
  return {
    async findPublishedBySlug(slug: string) {
      const doc = await transport.findOne('pages', {
        where: publishedWhere({ slug: { equals: slug } }),
        depth: 2,
      });
      return doc ? mapPage(doc) : null;
    },

    async findPublishedHome() {
      return this.findPublishedBySlug('home');
    },

    async listPublishedSlugs() {
      const docs = await transport.findMany('pages', {
        where: publishedWhere(),
        depth: 0,
        limit: 500,
        sort: 'slug',
      });
      return docs
        .map((doc) => {
          if (docSeoNoIndex(doc)) return null;
          const slug = String(doc.slug ?? '').trim();
          if (!slug || slug === 'home') return null;
          const updatedAt =
            typeof doc.updatedAt === 'string'
              ? doc.updatedAt
              : doc.updatedAt instanceof Date
                ? doc.updatedAt.toISOString()
                : undefined;
          return { slug, updatedAt };
        })
        .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
    },
  };
}
