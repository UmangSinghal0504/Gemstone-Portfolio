import { describe, expect, it } from 'vitest';

import { createSeoService } from '@gemstone/core';

import { mapSiteDefaultSeo } from './seo.mapper';

describe('mapSiteDefaultSeo', () => {
  it('does not force noIndex on site default SEO', () => {
    const dto = mapSiteDefaultSeo(
      {
        metaTitleSuffix: ' · House of Gems',
        metaDescription: 'Rare gemstones',
        ogImage: null,
      },
      'House of Gems',
    );

    expect(dto).toMatchObject({
      metaTitle: 'House of Gems · House of Gems',
      metaDescription: 'Rare gemstones',
    });
    expect(dto?.noIndex).toBeUndefined();
  });

  it('maps explicit noIndex when present on the Payload SEO group', () => {
    const dto = mapSiteDefaultSeo(
      {
        metaTitleSuffix: null,
        metaDescription: null,
        ogImage: null,
        noIndex: true,
      },
      'House of Gems',
    );

    expect(dto?.noIndex).toBe(true);
  });
});

describe('mapSiteDefaultSeo integration with SeoService', () => {
  it('buildDefaultSiteMetadata is indexable when defaultSeo omits noIndex', () => {
    const seo = createSeoService();
    const defaultSeo = mapSiteDefaultSeo(
      { metaTitleSuffix: null, metaDescription: null, ogImage: null },
      'Gemstone Heritage',
    );

    const meta = seo.buildDefaultSiteMetadata(
      { businessName: 'Gemstone Heritage', defaultSeo },
      'http://localhost:3000',
    );

    expect(meta.noIndex).toBe(false);
  });
});
