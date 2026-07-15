import type { WishlistItemDto } from '@gemstone/contracts';

export const WISHLIST_STORAGE_KEY = 'gemstone.wishlist.v1';
export const WISHLIST_PATH = '/wishlist';

export type WishlistToast = {
  id: number;
  message: string;
};

function isWishlistItem(value: unknown): value is WishlistItemDto {
  if (!value || typeof value !== 'object') return false;
  const row = value as WishlistItemDto;
  return Boolean(row.id && row.slug && row.name && row.featuredImage && typeof row.priceOnRequest === 'boolean');
}

/** Read wishlist snapshots from localStorage (browser only). */
export function readWishlistStorage(): WishlistItemDto[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isWishlistItem);
  } catch {
    return [];
  }
}

/** Persist wishlist snapshots to localStorage (browser only). */
export function writeWishlistStorage(items: WishlistItemDto[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore quota / private-mode failures.
  }
}

/** LocalStorage wishlist repository — swap for a Payload adapter later without changing UI. */
export function createLocalStorageWishlistRepository() {
  return {
    async list(): Promise<WishlistItemDto[]> {
      return readWishlistStorage();
    },

    async add(item: WishlistItemDto): Promise<WishlistItemDto[]> {
      const current = readWishlistStorage();
      if (current.some((row) => row.id === item.id)) return current;
      const next = [
        {
          ...item,
          addedAt: item.addedAt ?? new Date().toISOString(),
        },
        ...current,
      ];
      writeWishlistStorage(next);
      return next;
    },

    async removeById(id: string): Promise<WishlistItemDto[]> {
      const next = readWishlistStorage().filter((item) => item.id !== id);
      writeWishlistStorage(next);
      return next;
    },

    async clear(): Promise<void> {
      writeWishlistStorage([]);
    },
  };
}

export type LocalStorageWishlistRepository = ReturnType<typeof createLocalStorageWishlistRepository>;
