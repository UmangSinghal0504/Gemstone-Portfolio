import { describe, expect, it, vi } from 'vitest';

import { createPayloadCatalogRepository } from './catalog.repository';
import type { ContentTransport } from '../transport/content-transport.port';

describe('PayloadCatalogRepository category queries', () => {
  it('listRelatedGemstones filters by category id, not category.slug', async () => {
    const findOne = vi
      .fn()
      .mockResolvedValueOnce({
        id: 1,
        slug: 'ruby',
        category: { id: 3, name: 'Ruby', slug: 'ruby' },
      });
    const findMany = vi.fn(async () => []);
    const transport = { findOne, findMany } as unknown as ContentTransport;
    const repo = createPayloadCatalogRepository(transport);

    await repo.listRelatedGemstones('ruby', 4);

    expect(findMany).toHaveBeenCalledWith(
      'gemstones',
      expect.objectContaining({
        where: {
          and: [
            { _status: { equals: 'published' } },
            {
              visibility: { equals: 'public' },
              category: { equals: 3 },
              slug: { not_equals: 'ruby' },
            },
          ],
        },
      }),
    );
  });

  it('listGemstones resolves category slug to category id before querying', async () => {
    const findOne = vi.fn(async (collection) => {
      if (collection === 'categories') {
        return { id: 3, name: 'Ruby', slug: 'ruby', _status: 'published' };
      }
      return null;
    });
    const findMany = vi.fn(async () => []);
    const transport = { findOne, findMany } as unknown as ContentTransport;
    const repo = createPayloadCatalogRepository(transport);

    await repo.listGemstones({ categorySlug: 'ruby' });

    expect(findOne).toHaveBeenCalledWith(
      'categories',
      expect.objectContaining({
        where: {
          and: [{ _status: { equals: 'published' } }, { slug: { equals: 'ruby' } }],
        },
      }),
    );
    expect(findMany).toHaveBeenCalledWith(
      'gemstones',
      expect.objectContaining({
        where: {
          and: [
            { _status: { equals: 'published' } },
            { visibility: { equals: 'public' }, category: { equals: 3 } },
          ],
        },
      }),
    );
  });
});
