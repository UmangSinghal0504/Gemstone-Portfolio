import { describe, expect, it, vi } from 'vitest';

import type { WishlistItemDto } from '@gemstone/contracts';

import type { WishlistRepositoryPort } from '../ports/content.ports';
import { createWishlistService } from './wishlist.service';

const sample: WishlistItemDto = {
  id: '1',
  name: 'Ruby',
  slug: 'ruby',
  featuredImage: {
    id: 'm1',
    alt: 'Ruby',
    kind: 'image',
    urls: { original: 'https://example.com/ruby.jpg' },
  },
  priceOnRequest: true,
};

describe('createWishlistService', () => {
  it('delegates list/add/remove/clear to the repository port', async () => {
    const wishlist: WishlistRepositoryPort = {
      list: vi.fn().mockResolvedValue([sample]),
      add: vi.fn().mockResolvedValue([sample]),
      removeById: vi.fn().mockResolvedValue([]),
      clear: vi.fn().mockResolvedValue(undefined),
    };

    const service = createWishlistService({ wishlist });

    await expect(service.list()).resolves.toEqual([sample]);
    await expect(service.add(sample)).resolves.toEqual([sample]);
    await expect(service.removeById('1')).resolves.toEqual([]);
    await expect(service.clear()).resolves.toBeUndefined();
    await expect(service.has('1')).resolves.toBe(true);

    expect(wishlist.list).toHaveBeenCalled();
    expect(wishlist.add).toHaveBeenCalledWith(sample);
    expect(wishlist.removeById).toHaveBeenCalledWith('1');
    expect(wishlist.clear).toHaveBeenCalled();
  });
});
