import type { MediaAssetDto } from '@gemstone/contracts';

export const COMPARE_MAX = 4;
export const COMPARE_STORAGE_KEY = 'gemstone.compare.v1';
export const COMPARE_PATH = '/compare';

/** Lightweight tray item — enough for the sticky bar without a full gemstone fetch. */
export type ComparisonItem = {
  id: string;
  slug: string;
  name: string;
  featuredImage: MediaAssetDto;
  categoryName?: string;
};

export function buildCompareHref(slugs: string[]): string {
  const unique = [...new Set(slugs.map((slug) => slug.trim()).filter(Boolean))].slice(0, COMPARE_MAX);
  if (unique.length === 0) return COMPARE_PATH;
  return `${COMPARE_PATH}?g=${unique.map(encodeURIComponent).join(',')}`;
}

export function parseCompareSlugs(value: string | string[] | undefined): string[] {
  const raw = Array.isArray(value) ? value.join(',') : (value ?? '');
  return [
    ...new Set(
      raw
        .split(',')
        .map((slug) => slug.trim())
        .filter(Boolean),
    ),
  ].slice(0, COMPARE_MAX);
}

export function readComparisonStorage(): ComparisonItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is ComparisonItem => {
        if (!item || typeof item !== 'object') return false;
        const row = item as ComparisonItem;
        return Boolean(row.id && row.slug && row.name && row.featuredImage);
      })
      .slice(0, COMPARE_MAX);
  } catch {
    return [];
  }
}

export function writeComparisonStorage(items: ComparisonItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(items.slice(0, COMPARE_MAX)));
  } catch {
    // Ignore quota / private-mode failures.
  }
}
