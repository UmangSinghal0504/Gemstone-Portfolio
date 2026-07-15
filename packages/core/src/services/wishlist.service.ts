import type { WishlistItemDto } from '@gemstone/contracts';

import type { WishlistRepositoryPort } from '../ports/content.ports';

export interface WishlistServiceDeps {
  wishlist: WishlistRepositoryPort;
}

/** Wishlist orchestration — UI owns UX; persistence is swappable via the repository port. */
export function createWishlistService({ wishlist }: WishlistServiceDeps) {
  return {
    list(): Promise<WishlistItemDto[]> {
      return wishlist.list();
    },

    add(item: WishlistItemDto): Promise<WishlistItemDto[]> {
      return wishlist.add(item);
    },

    removeById(id: string): Promise<WishlistItemDto[]> {
      return wishlist.removeById(id);
    },

    clear(): Promise<void> {
      return wishlist.clear();
    },

    async has(id: string): Promise<boolean> {
      const items = await wishlist.list();
      return items.some((item) => item.id === id);
    },
  };
}

export type WishlistService = ReturnType<typeof createWishlistService>;
