import type { EditorialRepositoryPort } from '@gemstone/core';

import { mapTeamMember, mapTestimonial } from '../mappers/editorial-blocks.mapper';
import { mapBlogPost, mapBlogPostCard } from '../mappers/editorial.mapper';
import type { ContentTransport } from '../transport/content-transport.port';
import { docSeoNoIndex, publishedWhere } from './query.helpers';

function parseNumericIds(ids: string[]): number[] {
  return ids.map(Number).filter((n) => Number.isFinite(n));
}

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

    async listFeaturedTestimonials(options) {
      const docs = await transport.findMany('testimonials', {
        where: publishedWhere({ featured: { equals: true } }),
        depth: 1,
        limit: options?.limit ?? 6,
        sort: 'displayOrder',
      });
      return docs.map(mapTestimonial).filter((t): t is NonNullable<typeof t> => t !== null);
    },

    async listTestimonialsByIds(ids) {
      if (ids.length === 0) return [];
      const numericIds = parseNumericIds(ids);
      const where =
        numericIds.length > 0
          ? publishedWhere({ id: { in: numericIds } })
          : publishedWhere({ id: { in: ids } });

      const docs = await transport.findMany('testimonials', {
        where,
        depth: 1,
        limit: ids.length,
        sort: 'displayOrder',
      });

      const mapped = docs.map(mapTestimonial).filter((t): t is NonNullable<typeof t> => t !== null);
      const order = new Map(ids.map((id, index) => [id, index]));
      return mapped.sort(
        (a, b) => (order.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (order.get(b.id) ?? Number.MAX_SAFE_INTEGER),
      );
    },

    async listTeamMembersByIds(ids) {
      if (ids.length === 0) return [];
      const numericIds = parseNumericIds(ids);
      const where =
        numericIds.length > 0
          ? publishedWhere({ id: { in: numericIds } })
          : publishedWhere({ id: { in: ids } });

      const docs = await transport.findMany('team-members', {
        where,
        depth: 1,
        limit: ids.length,
        sort: 'displayOrder',
      });

      const mapped = docs.map(mapTeamMember).filter((m): m is NonNullable<typeof m> => m !== null);
      const order = new Map(ids.map((id, index) => [id, index]));
      return mapped.sort(
        (a, b) => (order.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (order.get(b.id) ?? Number.MAX_SAFE_INTEGER),
      );
    },

    async listPublishedBlogSlugs() {
      const docs = await transport.findMany('blog-posts', {
        where: publishedWhere(),
        depth: 0,
        limit: 500,
        sort: '-publishedAt',
      });
      const slugs: Array<{ slug: string; publishedAt?: string }> = [];
      for (const doc of docs) {
        if (docSeoNoIndex(doc)) continue;
        const slug = String(doc.slug ?? '').trim();
        if (!slug) continue;
        const publishedAt =
          typeof doc.publishedAt === 'string'
            ? doc.publishedAt
            : doc.publishedAt instanceof Date
              ? doc.publishedAt.toISOString()
              : undefined;
        slugs.push(publishedAt ? { slug, publishedAt } : { slug });
      }
      return slugs;
    },
  };
}
