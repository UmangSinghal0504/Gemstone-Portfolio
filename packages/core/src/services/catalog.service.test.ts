import { describe, expect, it, vi } from 'vitest';

import type { GemstoneCardDto, PageBlockDto } from '@gemstone/contracts';

import { createCatalogService } from './catalog.service';
import type { CatalogRepositoryPort } from '../ports/content.ports';

describe('CatalogService.enrichPageBlocks', () => {
  const sampleGemstone: GemstoneCardDto = {
    id: '1',
    name: 'Sapphire',
    slug: 'sapphire',
    featuredImage: {
      id: 'm1',
      alt: 'Sapphire',
      kind: 'image',
      urls: { original: 'https://example.com/s.jpg' },
    },
    priceOnRequest: true,
  };

  it('resolves gemstoneShowcase featured mode', async () => {
    const listFeaturedGemstones = vi.fn(async () => [sampleGemstone]);
    const catalog: CatalogRepositoryPort = {
      findGemstoneBySlug: async () => null,
      listGemstones: async () => [],
      listFeaturedGemstones,
      listGemstonesByIds: async () => [],
      listRelatedGemstones: async () => [],
      findCollectionBySlug: async () => null,
      findCollectionDetailBySlug: async () => null,
      listCollections: async () => [],
      listCollectionsByIds: async () => [],
      findCategoryBySlug: async () => null,
      listPublicGemstoneSlugs: async () => [],
      listPublicCollectionSlugs: async () => [],
    };

    const service = createCatalogService({ catalog });
    const blocks: PageBlockDto[] = [
      { type: 'gemstoneShowcase', id: 'g1', data: { mode: 'featured', limit: 3 } },
    ];

    const enriched = await service.enrichPageBlocks(blocks);

    expect(listFeaturedGemstones).toHaveBeenCalledWith({ limit: 3 });
    expect(enriched[0]?.data.gemstones).toEqual([sampleGemstone]);
  });

  it('resolves collectionShowcase by manual ids', async () => {
    const listCollectionsByIds = vi.fn(async () => [
      {
        id: 'c1',
        name: 'Blues',
        slug: 'blues',
      },
    ]);
    const catalog: CatalogRepositoryPort = {
      findGemstoneBySlug: async () => null,
      listGemstones: async () => [],
      listFeaturedGemstones: async () => [],
      listGemstonesByIds: async () => [],
      listRelatedGemstones: async () => [],
      findCollectionBySlug: async () => null,
      findCollectionDetailBySlug: async () => null,
      listCollections: async () => [],
      listCollectionsByIds,
      findCategoryBySlug: async () => null,
      listPublicGemstoneSlugs: async () => [],
      listPublicCollectionSlugs: async () => [],
    };

    const service = createCatalogService({ catalog });
    const blocks: PageBlockDto[] = [
      {
        type: 'collectionShowcase',
        id: 'c1',
        data: { collectionIds: ['c1'] },
      },
    ];

    const enriched = await service.enrichPageBlocks(blocks);

    expect(listCollectionsByIds).toHaveBeenCalledWith(['c1']);
    expect(enriched[0]?.data.collections).toHaveLength(1);
  });
});
