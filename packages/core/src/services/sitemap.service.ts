import type { RobotsPolicyDto, SitemapEntryDto } from '@gemstone/contracts';

import type {
  CatalogRepositoryPort,
  EditorialRepositoryPort,
  PageRepositoryPort,
} from '../ports/content.ports';

export interface SitemapServiceDeps {
  pages: PageRepositoryPort;
  catalog: CatalogRepositoryPort;
  editorial: EditorialRepositoryPort;
}

/** Aggregates public URL slugs from content repositories for sitemap/robots generation. */
export function createSitemapService({ pages, catalog, editorial }: SitemapServiceDeps) {
  return {
    async listPublicEntries(): Promise<SitemapEntryDto[]> {
      const [cmsPages, gemstones, collections, blogPosts] = await Promise.all([
        pages.listPublishedSlugs(),
        catalog.listPublicGemstoneSlugs(),
        catalog.listPublicCollectionSlugs(),
        editorial.listPublishedBlogSlugs(),
      ]);

      const entries: SitemapEntryDto[] = [
        { path: '/', changeFrequency: 'daily', priority: 1 },
        { path: '/gemstones', changeFrequency: 'daily', priority: 0.9 },
        { path: '/collections', changeFrequency: 'weekly', priority: 0.8 },
        { path: '/journal', changeFrequency: 'weekly', priority: 0.8 },
        ...cmsPages.map((page) => ({
          path: `/${page.slug}`,
          lastModified: page.updatedAt,
          changeFrequency: 'weekly' as const,
          priority: 0.7,
        })),
        ...gemstones.map((item) => ({
          path: `/gemstones/${item.slug}`,
          changeFrequency: 'weekly' as const,
          priority: 0.6,
        })),
        ...collections.map((item) => ({
          path: `/collections/${item.slug}`,
          changeFrequency: 'monthly' as const,
          priority: 0.6,
        })),
        ...blogPosts.map((item) => ({
          path: `/journal/${item.slug}`,
          lastModified: item.publishedAt,
          changeFrequency: 'monthly' as const,
          priority: 0.5,
        })),
      ];

      return entries.filter((entry) => !entry.noIndex);
    },

    buildRobotsPolicy(siteUrl: string, allowIndexing = true): RobotsPolicyDto {
      return {
        allowAll: allowIndexing,
        disallowPaths: ['/api/', '/admin/'],
        sitemapUrl: new URL('/sitemap.xml', siteUrl).toString(),
      };
    },
  };
}

export type SitemapService = ReturnType<typeof createSitemapService>;
