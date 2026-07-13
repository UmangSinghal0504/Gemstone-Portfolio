import type { CatalogRepositoryPort } from '@gemstone/core';

import {
  mapCategory,
  mapCollection,
  mapCollectionDetail,
  mapGemstone,
  mapGemstoneCardOnly,
} from '../mappers/catalog.mapper';
import type { ContentTransport } from '../transport/content-transport.port';
import { docSeoNoIndex, publicGemstoneWhere, publishedWhere } from './query.helpers';

function parseNumericIds(ids: string[]): number[] {
  return ids.map(Number).filter((n) => Number.isFinite(n));
}

/** Relationship value for Payload `equals` filters (ID or populated doc). */
function relationEqualsValue(raw: unknown): string | number | undefined {
  if (raw == null) return undefined;
  if (typeof raw === 'number') return raw;
  if (typeof raw === 'string') return raw;
  if (typeof raw === 'object' && 'id' in raw) {
    const id = (raw as { id: unknown }).id;
    if (typeof id === 'number' || typeof id === 'string') return id;
  }
  return undefined;
}

function categoryIdEquals(categoryId: string): string | number {
  const numeric = Number(categoryId);
  return Number.isFinite(numeric) ? numeric : categoryId;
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

      let categoryFilter: Record<string, unknown> | undefined;
      if (categorySlug) {
        const category = await this.findCategoryBySlug(categorySlug);
        if (!category) return [];
        categoryFilter = { category: { equals: categoryIdEquals(category.id) } };
      }

      const docs = await transport.findMany('gemstones', {
        where: publicGemstoneWhere(categoryFilter),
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

      const seen = new Set<string>();
      const related: ReturnType<typeof mapGemstoneCardOnly>[] = [];

      const pushDocs = (docs: Record<string, unknown>[]) => {
        for (const doc of docs) {
          const card = mapGemstoneCardOnly(doc);
          if (!card || seen.has(card.id)) continue;
          seen.add(card.id);
          related.push(card);
          if (related.length >= limit) break;
        }
      };

      const collectionIds = Array.isArray(source.collections)
        ? source.collections
            .map((item) => relationEqualsValue(item))
            .filter((id): id is string | number => id != null)
        : [];

      if (collectionIds.length > 0) {
        const collectionDocs = await transport.findMany('gemstones', {
          where: publicGemstoneWhere({
            collections: { in: collectionIds },
            slug: { not_equals: gemstoneSlug },
          }),
          depth: 2,
          limit,
          sort: '-displayPriority',
        });
        pushDocs(collectionDocs);
      }

      if (related.length < limit) {
        const categoryId = relationEqualsValue(source.category);
        if (categoryId != null) {
          const categoryDocs = await transport.findMany('gemstones', {
            where: publicGemstoneWhere({
              category: { equals: categoryId },
              slug: { not_equals: gemstoneSlug },
            }),
            depth: 2,
            limit,
            sort: '-displayPriority',
          });
          pushDocs(categoryDocs);
        }
      }

      return related.filter((g): g is NonNullable<typeof g> => g !== null).slice(0, limit);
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

    async listPublicGemstoneSlugs() {
      const docs = await transport.findMany('gemstones', {
        where: publicGemstoneWhere(),
        depth: 0,
        limit: 1000,
        sort: 'slug',
      });
      return docs
        .map((doc) => {
          if (docSeoNoIndex(doc)) return null;
          const slug = String(doc.slug ?? '').trim();
          return slug ? { slug } : null;
        })
        .filter((entry): entry is { slug: string } => entry !== null);
    },

    async listPublicCollectionSlugs() {
      const docs = await transport.findMany('collections', {
        where: publishedWhere(),
        depth: 0,
        limit: 500,
        sort: 'slug',
      });
      return docs
        .map((doc) => {
          if (docSeoNoIndex(doc)) return null;
          const slug = String(doc.slug ?? '').trim();
          return slug ? { slug } : null;
        })
        .filter((entry): entry is { slug: string } => entry !== null);
    },
  };
}
