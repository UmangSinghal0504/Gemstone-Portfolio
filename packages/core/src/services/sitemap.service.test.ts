import { describe, expect, it } from 'vitest';

import { createSitemapService } from './sitemap.service';
import type {
  CatalogRepositoryPort,
  EditorialRepositoryPort,
  PageRepositoryPort,
} from '../ports/content.ports';

describe('SitemapService', () => {
  const pages: PageRepositoryPort = {
    findPublishedBySlug: async () => null,
    findPublishedHome: async () => null,
    listPublishedSlugs: async () => [{ slug: 'about', updatedAt: '2026-01-01T00:00:00.000Z' }],
  };

  const catalog: CatalogRepositoryPort = {
    findGemstoneBySlug: async () => null,
    listGemstones: async () => [],
    listFeaturedGemstones: async () => [],
    listGemstonesByIds: async () => [],
    listRelatedGemstones: async () => [],
    findCollectionBySlug: async () => null,
    findCollectionDetailBySlug: async () => null,
    listCollections: async () => [],
    listCollectionsByIds: async () => [],
    findCategoryBySlug: async () => null,
    listPublicGemstoneSlugs: async () => [{ slug: 'sapphire' }],
    listPublicCollectionSlugs: async () => [{ slug: 'blues' }],
  };

  const editorial: EditorialRepositoryPort = {
    listBlogPosts: async () => [],
    findBlogPostBySlug: async () => null,
    listFeaturedTestimonials: async () => [],
    listTestimonialsByIds: async () => [],
    listTeamMembersByIds: async () => [],
    listPublishedBlogSlugs: async () => [{ slug: 'heritage', publishedAt: '2026-02-01T00:00:00.000Z' }],
  };

  it('aggregates public sitemap entries from all content repositories', async () => {
    const service = createSitemapService({ pages, catalog, editorial });
    const entries = await service.listPublicEntries();

    expect(entries.some((e) => e.path === '/')).toBe(true);
    expect(entries.some((e) => e.path === '/about')).toBe(true);
    expect(entries.some((e) => e.path === '/gemstones/sapphire')).toBe(true);
    expect(entries.some((e) => e.path === '/collections/blues')).toBe(true);
    expect(entries.some((e) => e.path === '/journal/heritage')).toBe(true);
  });

  it('builds robots policy with sitemap URL', () => {
    const service = createSitemapService({ pages, catalog, editorial });
    const policy = service.buildRobotsPolicy('https://example.com', true);

    expect(policy.allowAll).toBe(true);
    expect(policy.sitemapUrl).toBe('https://example.com/sitemap.xml');
    expect(policy.disallowPaths).toContain('/api/');
  });
});
