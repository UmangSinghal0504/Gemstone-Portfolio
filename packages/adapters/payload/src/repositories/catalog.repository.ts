import type { CatalogRepositoryPort } from '@gemstone/core';

import {
  mapCategory,
  mapCollection,
  mapCollectionDetail,
  mapGemstone,
  mapGemstoneCardOnly,
} from '../mappers/catalog.mapper';
import type { ContentTransport } from '../transport/content-transport.port';
import { publicGemstoneWhere, publishedWhere } from './query.helpers';

function parseNumericIds(ids: string[]): number[] {
  return ids.map(Number).filter((n) => Number.isFinite(n));
}

export function createPayloadCatalogRepository(
  transport: ContentTransport,
): CatalogRepositoryPort {
  return {
    async findGemstoneBySlug(slug: string) {
      const doc = await transport.findOne('gemstones', {
        where: publicGemstoneWhere({ slug: { equals: slug } }),
        depth: 2,
      });
      if (!doc) return null;

      const gemstone = mapGemstone(doc);
      if (!gemstone) return null;

      const related = await this.listRelatedGemstones(slug, 4);
      return related.length > 0 ? { ...gemstone, relatedGemstones: related } : gemstone;
    },

    async listGemstones(options) {
      const limit = options?.limit ?? 24;
      const categorySlug = options?.categorySlug;

      const where = categorySlug
        ? publicGemstoneWhere({
            category: { slug: { equals: categorySlug } },
          })
        : publicGemstoneWhere();

      const docs = await transport.findMany('gemstones', {
        where,
        depth: 2,
        limit,
        sort: '-displayPriority',
      });

      return docs.map(mapGemstoneCardOnly).filter((g): g is NonNullable<typeof g> => g !== null);
    },

    async listFeaturedGemstones(options) {
      const docs = await transport.findMany('gemstones', {
        where: publicGemstoneWhere({ featured: { equals: true } }),
        depth: 2,
        limit: options?.limit ?? 6,
        sort: '-displayPriority',
      });
      return docs.map(mapGemstoneCardOnly).filter((g): g is NonNullable<typeof g> => g !== null);
    },

    async listGemstonesByIds(ids) {
      if (ids.length === 0) return [];
      const numericIds = parseNumericIds(ids);
      const where =
        numericIds.length > 0
          ? publicGemstoneWhere({ id: { in: numericIds } })
          : publicGemstoneWhere({ id: { in: ids } });

      const docs = await transport.findMany('gemstones', {
        where,
        depth: 2,
        limit: ids.length,
        sort: '-displayPriority',
      });

      const mapped = docs.map(mapGemstoneCardOnly).filter((g): g is NonNullable<typeof g> => g !== null);
      const order = new Map(ids.map((id, index) => [id, index]));
      return mapped.sort(
        (a, b) => (order.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (order.get(b.id) ?? Number.MAX_SAFE_INTEGER),
      );
    },

    async listRelatedGemstones(gemstoneSlug, limit = 4) {
      const source = await transport.findOne('gemstones', {
        where: publicGemstoneWhere({ slug: { equals: gemstoneSlug } }),
        depth: 1,
      });
      if (!source) return [];

      const category = source.category;
      const categorySlug =
        category && typeof category === 'object'
          ? (category as { slug?: string }).slug
          : undefined;
      if (!categorySlug) return [];

      const docs = await transport.findMany('gemstones', {
        where: {
          and: [
            { _status: { equals: 'published' } },
            { visibility: { equals: 'public' } },
            { category: { slug: { equals: categorySlug } } },
            { slug: { not_equals: gemstoneSlug } },
          ],
        },
        depth: 2,
        limit,
        sort: '-displayPriority',
      });

      return docs.map(mapGemstoneCardOnly).filter((g): g is NonNullable<typeof g> => g !== null);
    },

    async findCollectionBySlug(slug: string) {
      const doc = await transport.findOne('collections', {
        where: publishedWhere({ slug: { equals: slug } }),
        depth: 1,
      });
      return doc ? mapCollection(doc) : null;
    },

    async findCollectionDetailBySlug(slug: string) {
      const doc = await transport.findOne('collections', {
        where: publishedWhere({ slug: { equals: slug } }),
        depth: 2,
      });
      return doc ? mapCollectionDetail(doc) : null;
    },

    async listCollections(options) {
      const docs = await transport.findMany('collections', {
        where: publishedWhere(),
        depth: 1,
        limit: options?.limit ?? 24,
        sort: 'displayOrder',
      });
      return docs.map(mapCollection).filter((c): c is NonNullable<typeof c> => c !== null);
    },

    async listCollectionsByIds(ids) {
      if (ids.length === 0) return [];
      const numericIds = parseNumericIds(ids);
      const where =
        numericIds.length > 0
          ? publishedWhere({ id: { in: numericIds } })
          : publishedWhere({ id: { in: ids } });

      const docs = await transport.findMany('collections', {
        where,
        depth: 1,
        limit: ids.length,
        sort: 'displayOrder',
      });

      const mapped = docs.map(mapCollection).filter((c): c is NonNullable<typeof c> => c !== null);
      const order = new Map(ids.map((id, index) => [id, index]));
      return mapped.sort(
        (a, b) => (order.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (order.get(b.id) ?? Number.MAX_SAFE_INTEGER),
      );
    },

    async findCategoryBySlug(slug: string) {
      const doc = await transport.findOne('categories', {
        where: publishedWhere({ slug: { equals: slug } }),
        depth: 0,
      });
      return doc ? mapCategory(doc) : null;
    },
  };
}
