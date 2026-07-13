import { describe, expect, it } from 'vitest';

import type { GemstoneCardDto } from '@gemstone/contracts';

import {
  buildFacets,
  filterSearchIndex,
  sortSearchIndex,
} from './search.repository';

function card(partial: Partial<GemstoneCardDto> & Pick<GemstoneCardDto, 'id' | 'name' | 'slug'>): GemstoneCardDto {
  return {
    featuredImage: {
      id: '1',
      alt: partial.name,
      kind: 'image',
      urls: { original: 'https://example.com/g.jpg' },
    },
    priceOnRequest: true,
    ...partial,
  };
}

function entry(
  overrides: Partial<Parameters<typeof filterSearchIndex>[0][number]> & {
    id: string;
    name: string;
    slug: string;
  },
) {
  const { id, name, slug, ...rest } = overrides;
  return {
    card: card({ id, name, slug }),
    name,
    slug,
    collectionSlugs: [],
    collectionNames: [],
    treatmentSlugs: [],
    treatmentNames: [],
    laboratorySlugs: [],
    laboratoryNames: [],
    tagSlugs: [],
    tagNames: [],
    isRare: false,
    isInvestmentGrade: false,
    priceOnRequest: true,
    displayPriority: 0,
    latestAt: 0,
    ...rest,
  };
}

describe('search repository filtering', () => {
  const index = [
    entry({
      id: '1',
      name: 'Burma Ruby',
      slug: 'burma-ruby',
      categorySlug: 'ruby',
      categoryName: 'Ruby',
      originSlug: 'burma',
      originName: 'Burma',
      isRare: true,
      isInvestmentGrade: true,
      shape: 'oval',
      displayPriority: 10,
      latestAt: 200,
      referenceCode: 'GH-RUBY-013',
    }),
    entry({
      id: '2',
      name: 'Ceylon Sapphire',
      slug: 'ceylon-sapphire',
      categorySlug: 'sapphire',
      categoryName: 'Sapphire',
      originSlug: 'ceylon',
      originName: 'Ceylon',
      collectionSlugs: ['investment'],
      collectionNames: ['Investment'],
      shape: 'round',
      displayPriority: 5,
      latestAt: 100,
    }),
  ];

  it('filters by text query across name and reference', () => {
    expect(filterSearchIndex(index, { q: 'ruby' })).toHaveLength(1);
    expect(filterSearchIndex(index, { q: 'GH-RUBY' })[0]?.slug).toBe('burma-ruby');
  });

  it('filters by category, origin, collection, rare, investment, and shape', () => {
    expect(filterSearchIndex(index, { category: 'ruby' })).toHaveLength(1);
    expect(filterSearchIndex(index, { origin: 'burma' })).toHaveLength(1);
    expect(filterSearchIndex(index, { collection: 'investment' })).toHaveLength(1);
    expect(filterSearchIndex(index, { rare: true })).toHaveLength(1);
    expect(filterSearchIndex(index, { investment: true })).toHaveLength(1);
    expect(filterSearchIndex(index, { shape: 'oval' })).toHaveLength(1);
  });

  it('sorts by latest, alphabetical, rare, and investment', () => {
    expect(sortSearchIndex(index, 'latest')[0]?.slug).toBe('burma-ruby');
    expect(sortSearchIndex(index, 'alphabetical')[0]?.slug).toBe('burma-ruby');
    expect(sortSearchIndex(index, 'rare')[0]?.slug).toBe('burma-ruby');
    expect(sortSearchIndex(index, 'investment')[0]?.slug).toBe('burma-ruby');
  });

  it('builds facet options from the index', () => {
    const facets = buildFacets(index);
    expect(facets.categories.map((c) => c.slug).sort()).toEqual(['ruby', 'sapphire']);
    expect(facets.shapes.some((s) => s.slug === 'oval')).toBe(true);
  });
});
