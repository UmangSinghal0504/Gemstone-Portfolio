'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';

import type { GemstoneCardDto, WishlistItemDto } from '@gemstone/contracts';

import {
  createLocalStorageWishlistRepository,
  type WishlistToast,
} from './wishlist-state';

export type WishlistApi = {
  list(): Promise<WishlistItemDto[]>;
  add(item: WishlistItemDto): Promise<WishlistItemDto[]>;
  removeById(id: string): Promise<WishlistItemDto[]>;
  clear(): Promise<void>;
  has?(id: string): Promise<boolean>;
};

type GemstoneRef = GemstoneCardDto;

type WishlistContextValue = {
  items: WishlistItemDto[];
  count: number;
  ready: boolean;
  isSaved: (id: string) => boolean;
  add: (gemstone: GemstoneRef) => Promise<boolean>;
  remove: (id: string) => Promise<void>;
  clear: () => Promise<void>;
  toggle: (gemstone: GemstoneRef) => Promise<boolean>;
  toast: WishlistToast | null;
  dismissToast: () => void;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

function toItem(gemstone: GemstoneRef): WishlistItemDto {
  return {
    id: gemstone.id,
    name: gemstone.name,
    slug: gemstone.slug,
    shortDescription: gemstone.shortDescription,
    featuredImage: gemstone.featuredImage,
    categoryName: gemstone.categoryName,
    categorySlug: gemstone.categorySlug,
    priceOnRequest: gemstone.priceOnRequest,
    availability: gemstone.availability,
    addedAt: new Date().toISOString(),
  };
}

function defaultApi(): WishlistApi {
  const repository = createLocalStorageWishlistRepository();
  return {
    list: () => repository.list(),
    add: (item) => repository.add(item),
    removeById: (id) => repository.removeById(id),
    clear: () => repository.clear(),
    async has(id) {
      const items = await repository.list();
      return items.some((item) => item.id === id);
    },
  };
}

export interface WishlistProviderProps {
  children: ReactNode;
  /** Prefer `createWishlistService(...)` from `@gemstone/core/client` in the app shell. */
  api?: WishlistApi;
}

export function WishlistProvider({ children, api }: WishlistProviderProps): ReactElement {
  const resolvedApi = useMemo(() => api ?? defaultApi(), [api]);
  const [items, setItems] = useState<WishlistItemDto[]>([]);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<WishlistToast | null>(null);

  useEffect(() => {
    let cancelled = false;
    void resolvedApi.list().then((next) => {
      if (cancelled) return;
      setItems(next);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [resolvedApi]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const dismissToast = useCallback(() => setToast(null), []);

  const announce = useCallback((message: string) => {
    setToast({ id: Date.now(), message });
  }, []);

  const isSaved = useCallback((id: string) => items.some((item) => item.id === id), [items]);

  const add = useCallback(
    async (gemstone: GemstoneRef) => {
      if (items.some((item) => item.id === gemstone.id)) return true;
      const next = await resolvedApi.add(toItem(gemstone));
      setItems(next);
      announce(`${gemstone.name} saved to your wishlist.`);
      return true;
    },
    [announce, items, resolvedApi],
  );

  const remove = useCallback(
    async (id: string) => {
      const existing = items.find((item) => item.id === id);
      const next = await resolvedApi.removeById(id);
      setItems(next);
      if (existing) announce(`${existing.name} removed from your wishlist.`);
    },
    [announce, items, resolvedApi],
  );

  const clear = useCallback(async () => {
    await resolvedApi.clear();
    setItems([]);
    announce('Wishlist cleared.');
  }, [announce, resolvedApi]);

  const toggle = useCallback(
    async (gemstone: GemstoneRef) => {
      if (items.some((item) => item.id === gemstone.id)) {
        await remove(gemstone.id);
        return false;
      }
      return add(gemstone);
    },
    [add, items, remove],
  );

  const value = useMemo<WishlistContextValue>(
    () => ({
      items,
      count: items.length,
      ready,
      isSaved,
      add,
      remove,
      clear,
      toggle,
      toast,
      dismissToast,
    }),
    [items, ready, isSaved, add, remove, clear, toggle, toast, dismissToast],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const value = useContext(WishlistContext);
  if (!value) {
    throw new Error('useWishlist must be used within WishlistProvider');
  }
  return value;
}

export function useWishlistOptional(): WishlistContextValue | null {
  return useContext(WishlistContext);
}
