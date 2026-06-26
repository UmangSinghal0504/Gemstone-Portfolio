import type { PageRepositoryPort } from '@gemstone/core';

import { mapPage } from '../mappers/page.mapper';
import type { ContentTransport } from '../transport/content-transport.port';
import { publishedWhere } from './query.helpers';

export function createPayloadPageRepository(transport: ContentTransport): PageRepositoryPort {
  return {
    async findPublishedBySlug(slug: string) {
      const doc = await transport.findOne('pages', {
        where: publishedWhere({ slug: { equals: slug } }),
        depth: 1,
      });
      return doc ? mapPage(doc) : null;
    },

    async findPublishedHome() {
      return this.findPublishedBySlug('home');
    },
  };
}
