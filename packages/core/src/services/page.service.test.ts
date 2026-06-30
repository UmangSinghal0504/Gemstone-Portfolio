import { describe, expect, it } from 'vitest';

import type { PageDto } from '@gemstone/contracts';

import { createPageService } from './page.service';
import type { CatalogService } from './catalog.service';
import type { EditorialService } from './editorial.service';
import type { GlobalConfigRepositoryPort, PageRepositoryPort, SectionRepositoryPort } from '../ports/content.ports';

describe('PageService', () => {
  it('expands reusableSection blocks from the section repository', async () => {
    const pages: PageRepositoryPort = {
      findPublishedBySlug: async () => ({
        id: '1',
        title: 'Home',
        slug: 'home',
        layout: [
          { type: 'reusableSection', id: 'ref-1', data: { sectionId: 'sec-1' } },
          { type: 'divider', id: 'div-1', data: { spacing: 'medium' } },
        ],
      }),
      findPublishedHome: async () => null,
      listPublishedSlugs: async () => [],
    };

    const sections: SectionRepositoryPort = {
      findPublishedById: async (id) =>
        id === 'sec-1'
          ? {
              id: 'sec-1',
              title: 'Promo',
              slug: 'promo',
              layout: [{ type: 'callToAction', id: 'cta-1', data: { heading: 'Discover' } }],
            }
          : null,
    };

    const catalog = {
      enrichPageBlocks: async (blocks: PageDto['layout']) => blocks,
      getGemstoneBySlug: async () => null,
      listGemstones: async () => [],
      getCollectionBySlug: async () => null,
      getCollectionDetailBySlug: async () => null,
      listCollections: async () => [],
      getCategoryBySlug: async () => null,
    } satisfies CatalogService;

    const editorial = {
      enrichPageBlocks: async (blocks: PageDto['layout']) => blocks,
      listBlogPosts: async () => [],
      getBlogPostBySlug: async () => null,
    } satisfies EditorialService;

    const globalConfig: GlobalConfigRepositoryPort = {
      getSiteSettings: async () => null,
      getNavigation: async () => null,
      getFooter: async () => null,
    };

    const service = createPageService({ pages, sections, catalog, editorial, globalConfig });
    const page = await service.getPublishedBySlug('home');

    expect(page?.layout).toHaveLength(2);
    expect(page?.layout[0]).toMatchObject({ type: 'callToAction', id: 'cta-1' });
    expect(page?.layout[1]).toMatchObject({ type: 'divider', id: 'div-1' });
  });

  it('enriches contactInfo blocks with Site Settings contact address', async () => {
    const pages: PageRepositoryPort = {
      findPublishedBySlug: async () => ({
        id: '2',
        title: 'Contact',
        slug: 'contact',
        layout: [{ type: 'contactInfo', id: 'contact-1', data: { heading: 'Visit us', showMap: false } }],
      }),
      findPublishedHome: async () => null,
      listPublishedSlugs: async () => [],
    };

    const sections: SectionRepositoryPort = {
      findPublishedById: async () => null,
    };

    const catalog = {
      enrichPageBlocks: async (blocks: PageDto['layout']) => blocks,
      getGemstoneBySlug: async () => null,
      listGemstones: async () => [],
      getCollectionBySlug: async () => null,
      getCollectionDetailBySlug: async () => null,
      listCollections: async () => [],
      getCategoryBySlug: async () => null,
    } satisfies CatalogService;

    const editorial = {
      enrichPageBlocks: async (blocks: PageDto['layout']) => blocks,
      listBlogPosts: async () => [],
      getBlogPostBySlug: async () => null,
    } satisfies EditorialService;

    const globalConfig: GlobalConfigRepositoryPort = {
      getSiteSettings: async () => ({
        businessName: 'Gemstone Heritage',
        contact: {
          addressLine1: '4512 KGB KA RASTA',
          city: 'Jaipur',
          state: 'Rajasthan',
          postalCode: '302003',
          country: 'India',
        },
      }),
      getNavigation: async () => null,
      getFooter: async () => null,
    };

    const service = createPageService({ pages, sections, catalog, editorial, globalConfig });
    const page = await service.getPublishedBySlug('contact');

    expect(page?.layout[0]?.data.contact).toMatchObject({
      city: 'Jaipur',
      state: 'Rajasthan',
      postalCode: '302003',
      country: 'India',
    });
  });
});

describe('SeoService.buildPageMetadata', () => {
  it('merges page SEO with site defaults and builds canonical URL', async () => {
    const { createSeoService } = await import('./seo.service');
    const seo = createSeoService();

    const page: PageDto = {
      id: '1',
      title: 'About',
      slug: 'about',
      layout: [],
      seo: { metaTitle: 'About Us', metaDescription: 'Our heritage' },
    };

    const meta = seo.buildPageMetadata(
      page,
      {
        businessName: 'House of Gems',
        defaultSeo: { metaTitle: 'House of Gems', noIndex: true },
      },
      'http://localhost:3000',
    );

    expect(meta.title).toBe('About Us');
    expect(meta.description).toBe('Our heritage');
    expect(meta.canonicalUrl).toBe('http://localhost:3000/about');
    expect(meta.titleTemplate).toBeUndefined();
  });
});
