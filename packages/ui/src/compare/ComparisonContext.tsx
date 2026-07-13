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

import type { GemstoneCardDto } from '@gemstone/contracts';

import {
  COMPARE_MAX,
  type ComparisonItem,
  buildCompareHref,
  readComparisonStorage,
  writeComparisonStorage,
} from './compare-state';

export type ComparisonToast = {
  id: number;
  message: string;
};

type GemstoneRef = Pick<GemstoneCardDto, 'id' | 'slug' | 'name' | 'featuredImage' | 'categoryName'>;

type ComparisonContextValue = {
  items: ComparisonItem[];
  count: number;
  ready: boolean;
  isSelected: (id: string) => boolean;
  add: (gemstone: GemstoneRef) => boolean;
  remove: (id: string) => void;
  clear: () => void;
  replaceAll: (gemstones: GemstoneRef[]) => void;
  toggle: (gemstone: GemstoneRef) => boolean;
  compareHref: string;
  toast: ComparisonToast | null;
  dismissToast: () => void;
};

const ComparisonContext = createContext<ComparisonContextValue | null>(null);

function toItem(gemstone: GemstoneRef): ComparisonItem {
  return {
    id: gemstone.id,
    slug: gemstone.slug,
    name: gemstone.name,
    featuredImage: gemstone.featuredImage,
    categoryName: gemstone.categoryName,
  };
}

export function ComparisonProvider({ children }: { children: ReactNode }): ReactElement {
  const [items, setItems] = useState<ComparisonItem[]>([]);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<ComparisonToast | null>(null);

  useEffect(() => {
    setItems(readComparisonStorage());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    writeComparisonStorage(items);
  }, [items, ready]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const dismissToast = useCallback(() => setToast(null), []);

  const showLimitToast = useCallback(() => {
    setToast({
      id: Date.now(),
      message: 'You may compare up to four gemstones. Remove one to add another.',
    });
  }, []);

  const isSelected = useCallback((id: string) => items.some((item) => item.id === id), [items]);

  const add = useCallback(
    (gemstone: GemstoneRef) => {
      let didAdd = false;
      setItems((current) => {
        if (current.some((item) => item.id === gemstone.id)) {
          didAdd = true;
          return current;
        }
        if (current.length >= COMPARE_MAX) {
          showLimitToast();
          return current;
        }
        didAdd = true;
        return [...current, toItem(gemstone)];
      });
      return didAdd;
    },
    [showLimitToast],
  );

  const remove = useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const replaceAll = useCallback((gemstones: GemstoneRef[]) => {
    setItems(gemstones.slice(0, COMPARE_MAX).map(toItem));
  }, []);

  const toggle = useCallback(
    (gemstone: GemstoneRef) => {
      const exists = items.some((item) => item.id === gemstone.id);
      if (exists) {
        remove(gemstone.id);
        return false;
      }
      return add(gemstone);
    },
    [add, items, remove],
  );

  const value = useMemo<ComparisonContextValue>(
    () => ({
      items,
      count: items.length,
      ready,
      isSelected,
      add,
      remove,
      clear,
      replaceAll,
      toggle,
      compareHref: buildCompareHref(items.map((item) => item.slug)),
      toast,
      dismissToast,
    }),
    [items, ready, isSelected, add, remove, clear, replaceAll, toggle, toast, dismissToast],
  );

  return <ComparisonContext.Provider value={value}>{children}</ComparisonContext.Provider>;
}

export function useComparison(): ComparisonContextValue {
  const value = useContext(ComparisonContext);
  if (!value) {
    throw new Error('useComparison must be used within ComparisonProvider');
  }
  return value;
}

export function useComparisonOptional(): ComparisonContextValue | null {
  return useContext(ComparisonContext);
}
