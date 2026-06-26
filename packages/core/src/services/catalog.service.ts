import type {
  CategoryDto,
  CollectionDto,
  GemstoneCardDto,
  GemstoneDto,
} from '@gemstone/contracts';

import type { CatalogRepositoryPort } from '../ports/content.ports';

export interface CatalogServiceDeps {
  catalog: CatalogRepositoryPort;
}

/**
 * Temporary catalog orchestration layer (Phase 2.1a).
 * Will split into GemstoneService, CollectionService, and CategoryService.
 * Do not add unrelated catalog business logic here.
 */
export function createCatalogService({ catalog }: CatalogServiceDeps) {
  return {
    getGemstoneBySlug(slug: string): Promise<GemstoneDto | null> {
      return catalog.findGemstoneBySlug(slug);
    },

    listGemstones(options?: { limit?: number; categorySlug?: string }): Promise<GemstoneCardDto[]> {
      return catalog.listGemstones(options);
    },

    getCollectionBySlug(slug: string): Promise<CollectionDto | null> {
      return catalog.findCollectionBySlug(slug);
    },

    listCollections(options?: { limit?: number }): Promise<CollectionDto[]> {
      return catalog.listCollections(options);
    },

    getCategoryBySlug(slug: string): Promise<CategoryDto | null> {
      return catalog.findCategoryBySlug(slug);
    },
  };
}

export type CatalogService = ReturnType<typeof createCatalogService>;
