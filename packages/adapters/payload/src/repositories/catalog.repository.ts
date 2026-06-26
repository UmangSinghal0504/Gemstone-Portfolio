import type { CatalogRepositoryPort } from '@gemstone/core';

import {
  mapCategory,
  mapCollection,
  mapGemstone,
  mapGemstoneCardOnly,
} from '../mappers/catalog.mapper';
import type { ContentTransport } from '../transport/content-transport.port';
import { publicGemstoneWhere, publishedWhere } from './query.helpers';

export function createPayloadCatalogRepository(
  transport: ContentTransport,
): CatalogRepositoryPort {
  return {
    async findGemstoneBySlug(slug: string) {
      const doc = await transport.findOne('gemstones', {
        where: publicGemstoneWhere({ slug: { equals: slug } }),
        depth: 2,
      });
      return doc ? mapGemstone(doc) : null;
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

    async findCollectionBySlug(slug: string) {
      const doc = await transport.findOne('collections', {
        where: publishedWhere({ slug: { equals: slug } }),
        depth: 1,
      });
      return doc ? mapCollection(doc) : null;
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

    async findCategoryBySlug(slug: string) {
      const doc = await transport.findOne('categories', {
        where: publishedWhere({ slug: { equals: slug } }),
        depth: 0,
      });
      return doc ? mapCategory(doc) : null;
    },
  };
}
