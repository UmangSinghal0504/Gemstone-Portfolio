import { describe, expect, it } from 'vitest';

import { mapPageBlocks } from './blocks.mapper';
import { mapPage } from './page.mapper';
import { mapMediaAsset } from './media.mapper';
import { assertNoPayloadInternals } from './test-helpers';

describe('mapMediaAsset', () => {
  it('strips Payload internals and maps to MediaAssetDto', () => {
    const dto = mapMediaAsset({
      id: 42,
      _status: 'published',
      createdBy: { id: 1 },
      alt: 'Blue sapphire',
      filename: 'sapphire.jpg',
      mimeType: 'image/jpeg',
      width: 1200,
      height: 800,
      sizes: {
        thumbnail: { filename: 'sapphire-400.jpg', width: 400, height: 267 },
        card: { filename: 'sapphire-800.jpg', width: 800, height: 533 },
        hero: { filename: 'sapphire-1600.jpg', width: 1600, height: 1067 },
      },
    });

    expect(dto).toBeDefined();
    expect(dto!.id).toBe('42');
    expect(dto!.alt).toBe('Blue sapphire');
    assertNoPayloadInternals(dto);
  });
});

describe('mapPageBlocks', () => {
  it('maps hero banner media and removes Payload fields from block data', () => {
    const blocks = mapPageBlocks([
      {
        blockType: 'heroBanner',
        id: 'block-1',
        _status: 'published',
        heading: 'Rare Gems',
        subheading: 'Curated collection',
        background: {
          id: 7,
          alt: 'Hero',
          filename: 'hero.jpg',
          mimeType: 'image/jpeg',
          width: 1920,
          height: 1080,
        },
        ctas: [{ label: 'Explore', url: '/about', style: 'primary' }],
      },
    ]);

    expect(blocks).toHaveLength(1);
    expect(blocks[0]!.type).toBe('heroBanner');
    expect(blocks[0]!.data.heading).toBe('Rare Gems');
    expect(blocks[0]!.data.background).toMatchObject({ id: '7', alt: 'Hero' });
    assertNoPayloadInternals(blocks);
  });

  it('maps reusableSection to sectionId only', () => {
    const blocks = mapPageBlocks([
      {
        blockType: 'reusableSection',
        id: 'block-2',
        section: { id: 99, slug: 'promo', _status: 'published' },
      },
    ]);

    expect(blocks[0]!.data).toEqual({ sectionId: '99' });
    assertNoPayloadInternals(blocks);
  });
});

describe('mapPage', () => {
  it('maps a published page without Payload document fields', () => {
    const page = mapPage({
      id: 1,
      _status: 'published',
      createdBy: 2,
      updatedBy: 2,
      title: 'About Us',
      slug: 'about',
      layout: [
        {
          blockType: 'callToAction',
          id: 'cta-1',
          heading: 'Visit us',
          body: 'By appointment',
        },
      ],
      seo: {
        metaTitle: 'About · House of Gems',
        metaDescription: 'Our story',
        noIndex: false,
      },
      publishedAt: '2026-01-15T12:00:00.000Z',
    });

    expect(page).toMatchObject({
      id: '1',
      title: 'About Us',
      slug: 'about',
    });
    assertNoPayloadInternals(page);
  });
});
