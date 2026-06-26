import type { GemstoneCardDto, PageBlockDto } from '@gemstone/contracts';

import type { CatalogRepositoryPort } from '../ports/content.ports';

export interface CatalogServiceDeps {
  catalog: CatalogRepositoryPort;
}

async function resolveGemstoneShowcase(
  catalog: CatalogRepositoryPort,
  data: Record<string, unknown>,
): Promise<GemstoneCardDto[]> {
  const mode = String(data.mode ?? 'manual');
  const limit = typeof data.limit === 'number' ? data.limit : 6;

  if (mode === 'featured') {
    return catalog.listFeaturedGemstones({ limit });
  }

  if (mode === 'category') {
    const categorySlug = typeof data.categorySlug === 'string' ? data.categorySlug : undefined;
    if (categorySlug) {
      return catalog.listGemstones({ categorySlug, limit });
    }
  }

  const gemstoneIds = Array.isArray(data.gemstoneIds)
    ? data.gemstoneIds.filter((id): id is string => typeof id === 'string')
    : [];
  if (gemstoneIds.length > 0) {
    return catalog.listGemstonesByIds(gemstoneIds);
  }

  return catalog.listGemstones({ limit });
}

/**
 * Temporary catalog orchestration layer (Phase 2.1c).
 * Will split into GemstoneService, CollectionService, and CategoryService.
 */
export function createCatalogService({ catalog }: CatalogServiceDeps) {
  return {
    getGemstoneBySlug(slug: string) {
      return catalog.findGemstoneBySlug(slug);
    },

    listGemstones(options?: { limit?: number; categorySlug?: string }) {
      return catalog.listGemstones(options);
    },

    getCollectionBySlug(slug: string) {
      return catalog.findCollectionBySlug(slug);
    },

    getCollectionDetailBySlug(slug: string) {
      return catalog.findCollectionDetailBySlug(slug);
    },

    listCollections(options?: { limit?: number }) {
      return catalog.listCollections(options);
    },

    getCategoryBySlug(slug: string) {
      return catalog.findCategoryBySlug(slug);
    },

    /** Resolves showcase block data for CMS page rendering. */
    async enrichPageBlocks(blocks: PageBlockDto[]): Promise<PageBlockDto[]> {
      const enriched: PageBlockDto[] = [];

      for (const block of blocks) {
        if (block.type === 'gemstoneShowcase') {
          const gemstones = await resolveGemstoneShowcase(catalog, block.data);
          enriched.push({ ...block, data: { ...block.data, gemstones } });
          continue;
        }

        if (block.type === 'collectionShowcase') {
          const collectionIds = Array.isArray(block.data.collectionIds)
            ? block.data.collectionIds.filter((id): id is string => typeof id === 'string')
            : [];
          const collections =
            collectionIds.length > 0
              ? await catalog.listCollectionsByIds(collectionIds)
              : await catalog.listCollections({ limit: 6 });
          enriched.push({ ...block, data: { ...block.data, collections } });
          continue;
        }

        enriched.push(block);
      }

      return enriched;
    },
  };
}

export type CatalogService = ReturnType<typeof createCatalogService>;
