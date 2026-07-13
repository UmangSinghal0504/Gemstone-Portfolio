import { describe, expect, it } from 'vitest';

import {
  mapCategory,
  mapCollection,
  mapCollectionDetail,
  mapGemstone,
  mapGemstoneCardOnly,
} from './catalog.mapper';
import { assertNoPayloadInternals } from './test-helpers';

describe('catalog mappers', () => {
  it('maps GemstoneDto without Payload internal fields', () => {
    const dto = mapGemstone({
      id: 10,
      _status: 'published',
      createdBy: 1,
      name: 'Royal Blue Sapphire',
      slug: 'royal-blue-sapphire',
      shortDescription: 'Exceptional hue',
      category: { id: 2, name: 'Sapphire', slug: 'sapphire', _status: 'published' },
      media: {
        featuredImage: {
          id: 5,
          alt: 'Sapphire',
          filename: 'sapphire.jpg',
          mimeType: 'image/jpeg',
          width: 800,
          height: 600,
        },
      },
      pricing: { priceOnRequest: true },
      availability: 'available',
      seo: { metaTitle: 'Royal Blue Sapphire', noIndex: false },
    });

    expect(dto).toMatchObject({
      id: '10',
      name: 'Royal Blue Sapphire',
      slug: 'royal-blue-sapphire',
      categoryName: 'Sapphire',
      categorySlug: 'sapphire',
      priceOnRequest: true,
    });
    assertNoPayloadInternals(dto);
  });

  it('maps CollectionDto without Payload internal fields', () => {
    const dto = mapCollection({
      id: 3,
      _status: 'published',
      name: 'Royal Blue Collection',
      slug: 'royal-blue',
      subtitle: 'Curated blues',
      featured: true,
      coverImage: {
        id: 8,
        alt: 'Cover',
        filename: 'cover.jpg',
        mimeType: 'image/jpeg',
        width: 1200,
        height: 800,
      },
    });

    expect(dto?.slug).toBe('royal-blue');
    assertNoPayloadInternals(dto);
  });

  it('maps CollectionDetailDto with nested gemstone cards', () => {
    const dto = mapCollectionDetail({
      id: 3,
      name: 'Royal Blue Collection',
      slug: 'royal-blue',
      gemstones: [
        {
          id: 10,
          _status: 'published',
          name: 'Stone A',
          slug: 'stone-a',
          media: {
            featuredImage: {
              id: 1,
              alt: 'A',
              filename: 'a.jpg',
              mimeType: 'image/jpeg',
            },
          },
          pricing: { priceOnRequest: true },
        },
      ],
    });

    expect(dto?.gemstones).toHaveLength(1);
    expect(dto?.gemstones[0]?.slug).toBe('stone-a');
    assertNoPayloadInternals(dto);
  });

  it('maps CategoryDto without Payload internal fields', () => {
    const dto = mapCategory({
      id: 2,
      _status: 'published',
      name: 'Sapphire',
      slug: 'sapphire',
      description: {
        root: {
          type: 'root',
          children: [
            {
              type: 'paragraph',
              children: [{ type: 'text', text: 'Fine sapphires', version: 1 }],
              version: 1,
            },
          ],
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
        },
      },
    });

    expect(dto?.name).toBe('Sapphire');
    expect(dto?.description).toContain('Fine sapphires');
    assertNoPayloadInternals(dto);
  });

  it('maps GemstoneCardDto for listing grids', () => {
    const card = mapGemstoneCardOnly({
      id: 11,
      name: 'Emerald',
      slug: 'emerald-stone',
      media: {
        featuredImage: {
          id: 2,
          alt: 'Emerald',
          filename: 'e.jpg',
          mimeType: 'image/jpeg',
        },
      },
      pricing: { priceOnRequest: false, price: 10000 },
    });

    expect(card?.priceOnRequest).toBe(false);
    assertNoPayloadInternals(card);
  });

  it('maps GemstoneDto gallery media fields from CMS media group', () => {
    const dto = mapGemstone({
      id: 12,
      name: 'Ruby',
      slug: 'ruby',
      media: {
        featuredImage: {
          id: 1,
          alt: 'Ruby featured',
          filename: 'ruby.jpg',
          mimeType: 'image/jpeg',
        },
        gallery: [
          { id: 2, alt: 'Ruby side', filename: 'ruby-side.jpg', mimeType: 'image/jpeg' },
          { id: 3, alt: 'Ruby macro', filename: 'ruby-macro.jpg', mimeType: 'image/jpeg' },
        ],
        video360: {
          id: 4,
          alt: 'Ruby 360',
          filename: 'ruby-360.mp4',
          mimeType: 'video/mp4',
        },
        youtubeVideo: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      },
      pricing: { priceOnRequest: true },
    });

    expect(dto?.galleryImages).toHaveLength(2);
    expect(dto?.galleryImages?.[0]?.id).toBe('2');
    expect(dto?.video360?.kind).toBe('video');
    expect(dto?.youtubeVideoUrl).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    assertNoPayloadInternals(dto);
  });

  it('maps GemstoneDto detail fields from existing CMS relations and attributes', () => {
    const dto = mapGemstone({
      id: 13,
      name: 'Burma Ruby',
      slug: 'burma-ruby',
      referenceCode: 'GH-RUBY-013',
      isInvestmentGrade: true,
      isRare: true,
      attributes: {
        caratWeight: 3.2,
        color: 'Pigeon blood',
        clarity: 'VS',
        cut: 'Excellent',
        shape: 'cushion',
        dimensions: { length: 9.1, width: 8.4, depth: 5.2 },
      },
      origin: {
        id: 1,
        name: 'Mogok',
        slug: 'mogok',
        region: 'Myanmar',
        description: 'Historic ruby valley.',
        image: { id: 9, alt: 'Mogok', filename: 'mogok.jpg', mimeType: 'image/jpeg' },
      },
      treatments: [{ id: 2, name: 'Unheated', slug: 'unheated', description: 'No heat treatment.' }],
      certificates: [
        {
          id: 3,
          title: 'GIA Report',
          certificateNumber: '1234567890',
          summary: 'Natural ruby.',
          lab: { id: 4, name: 'GIA' },
          document: { id: 10, alt: 'Certificate', filename: 'cert.pdf', mimeType: 'application/pdf' },
        },
      ],
      collections: [{ id: 5, name: 'Heritage Rubies', slug: 'heritage-rubies' }],
      media: {
        featuredImage: {
          id: 1,
          alt: 'Ruby',
          filename: 'ruby.jpg',
          mimeType: 'image/jpeg',
        },
      },
      pricing: { priceOnRequest: true },
    });

    expect(dto?.referenceCode).toBe('GH-RUBY-013');
    expect(dto?.attributes?.caratWeight).toBe(3.2);
    expect(dto?.attributes?.shape).toBe('cushion');
    expect(dto?.origin?.name).toBe('Mogok');
    expect(dto?.treatments?.[0]?.name).toBe('Unheated');
    expect(dto?.certificates?.[0]?.laboratoryName).toBe('GIA');
    expect(dto?.collections?.[0]?.slug).toBe('heritage-rubies');
    expect(dto?.isInvestmentGrade).toBe(true);
    expect(dto?.isRare).toBe(true);
    assertNoPayloadInternals(dto);
  });
});
