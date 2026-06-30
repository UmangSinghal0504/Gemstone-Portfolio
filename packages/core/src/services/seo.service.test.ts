import { describe, expect, it } from 'vitest';

import { createSeoService } from './seo.service';

describe('SeoService editorial metadata', () => {
  it('builds journal list and post canonical URLs with merged SEO', () => {
    const seo = createSeoService();
    const settings = {
      businessName: 'House of Gems',
      defaultSeo: { metaTitle: 'House of Gems', noIndex: true },
    };

    const listMeta = seo.buildCatalogMetadata(
      {
        name: 'Journal',
        slug: 'journal',
        pathPrefix: '/journal',
        fallbackDescription: 'Stories from our atelier.',
      },
      settings,
      'http://localhost:3000',
    );

    expect(listMeta.title).toBe('Journal');
    expect(listMeta.canonicalUrl).toBe('http://localhost:3000/journal');
    expect(listMeta.description).toBe('Stories from our atelier.');
    expect(listMeta.noIndex).toBe(false);

    const postMeta = seo.buildCatalogMetadata(
      {
        name: 'The Art of Sapphires',
        slug: 'art-of-sapphires',
        pathPrefix: '/journal/art-of-sapphires',
        seo: { metaTitle: 'Sapphire Editorial', metaDescription: 'Deep dive' },
        fallbackDescription: 'Excerpt fallback',
        ogImageUrl: 'https://example.com/og.jpg',
      },
      settings,
      'http://localhost:3000',
    );

    expect(postMeta.title).toBe('Sapphire Editorial');
    expect(postMeta.description).toBe('Deep dive');
    expect(postMeta.canonicalUrl).toBe('http://localhost:3000/journal/art-of-sapphires');
    expect(postMeta.ogImageUrl).toBe('https://example.com/og.jpg');
  });
});
