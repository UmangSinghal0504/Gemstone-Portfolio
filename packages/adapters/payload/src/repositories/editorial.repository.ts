import type { EditorialRepositoryPort } from '@gemstone/core';

import { mapBlogPost, mapBlogPostCard } from '../mappers/editorial.mapper';
import type { ContentTransport } from '../transport/content-transport.port';
import { publishedWhere } from './query.helpers';

export function createPayloadEditorialRepository(
  transport: ContentTransport,
): EditorialRepositoryPort {
  return {
    async listBlogPosts(options) {
      const docs = await transport.findMany('blog-posts', {
        where: publishedWhere(),
        depth: 1,
        limit: options?.limit ?? 12,
        page: options?.page ?? 1,
        sort: '-publishedAt',
      });
      return docs.map(mapBlogPostCard).filter((p): p is NonNullable<typeof p> => p !== null);
    },

    async findBlogPostBySlug(slug: string) {
      const doc = await transport.findOne('blog-posts', {
        where: publishedWhere({ slug: { equals: slug } }),
        depth: 1,
      });
      return doc ? mapBlogPost(doc) : null;
    },
  };
}
