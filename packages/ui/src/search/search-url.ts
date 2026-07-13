import type { SearchQuery, SearchSort } from '@gemstone/contracts';

export const SEARCH_PATH = '/search';

export const SEARCH_SORT_OPTIONS: Array<{ value: SearchSort; label: string }> = [
  { value: 'priority', label: 'Display priority' },
  { value: 'latest', label: 'Newest' },
  { value: 'alphabetical', label: 'Alphabetical' },
  { value: 'investment', label: 'Investment Grade first' },
  { value: 'rare', label: 'Rare first' },
];

type SearchParamRecord = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function asBool(value: string | undefined): boolean | undefined {
  if (value === 'true' || value === '1') return true;
  if (value === 'false' || value === '0') return false;
  return undefined;
}

function asNumber(value: string | undefined): number | undefined {
  if (value == null || value === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

function asSort(value: string | undefined): SearchSort | undefined {
  if (
    value === 'latest' ||
    value === 'alphabetical' ||
    value === 'priority' ||
    value === 'investment' ||
    value === 'rare'
  ) {
    return value;
  }
  return undefined;
}

function asAvailability(
  value: string | undefined,
): SearchQuery['availability'] | undefined {
  if (value === 'available' || value === 'reserved' || value === 'sold' || value === 'archived') {
    return value;
  }
  return undefined;
}

/** Parses Next.js / URLSearchParams-like records into a SearchQuery. */
export function parseSearchQuery(params: SearchParamRecord): SearchQuery {
  return {
    q: first(params.q)?.trim() || undefined,
    category: first(params.category)?.trim() || undefined,
    collection: first(params.collection)?.trim() || undefined,
    origin: first(params.origin)?.trim() || undefined,
    treatment: first(params.treatment)?.trim() || undefined,
    laboratory: first(params.laboratory)?.trim() || undefined,
    tag: first(params.tag)?.trim() || undefined,
    rare: asBool(first(params.rare)),
    investment: asBool(first(params.investment)),
    availability: asAvailability(first(params.availability)),
    priceOnRequest: asBool(first(params.priceOnRequest)),
    caratMin: asNumber(first(params.caratMin)),
    caratMax: asNumber(first(params.caratMax)),
    shape: first(params.shape)?.trim() || undefined,
    cut: first(params.cut)?.trim() || undefined,
    color: first(params.color)?.trim() || undefined,
    clarity: first(params.clarity)?.trim() || undefined,
    sort: asSort(first(params.sort)),
    page: asNumber(first(params.page)),
    limit: asNumber(first(params.limit)),
  };
}

/** Builds a shareable /search URL from a query object. */
export function buildSearchHref(query: SearchQuery = {}, pathname = SEARCH_PATH): string {
  const params = new URLSearchParams();

  const set = (key: string, value: string | number | boolean | undefined) => {
    if (value == null || value === '') return;
    if (typeof value === 'boolean') {
      if (value) params.set(key, 'true');
      return;
    }
    params.set(key, String(value));
  };

  set('q', query.q);
  set('category', query.category);
  set('collection', query.collection);
  set('origin', query.origin);
  set('treatment', query.treatment);
  set('laboratory', query.laboratory);
  set('tag', query.tag);
  set('rare', query.rare);
  set('investment', query.investment);
  set('availability', query.availability);
  set('priceOnRequest', query.priceOnRequest);
  set('caratMin', query.caratMin);
  set('caratMax', query.caratMax);
  set('shape', query.shape);
  set('cut', query.cut);
  set('color', query.color);
  set('clarity', query.clarity);
  if (query.sort && query.sort !== 'priority') set('sort', query.sort);
  if (query.page && query.page > 1) set('page', query.page);
  if (query.limit && query.limit !== 24) set('limit', query.limit);

  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

/** Merges a patch into the current query (clears page when filters change). */
export function patchSearchQuery(current: SearchQuery, patch: Partial<SearchQuery>): SearchQuery {
  const next: SearchQuery = { ...current, ...patch };

  const filterChanged = Object.keys(patch).some((key) => key !== 'page' && key !== 'limit');
  if (filterChanged && patch.page == null) {
    next.page = undefined;
  }

  for (const key of Object.keys(next) as Array<keyof SearchQuery>) {
    const value = next[key];
    if (value == null || value === '') {
      delete next[key];
    }
  }

  return next;
}

export function hasActiveSearchFilters(query: SearchQuery): boolean {
  return Boolean(
    query.q ||
      query.category ||
      query.collection ||
      query.origin ||
      query.treatment ||
      query.laboratory ||
      query.tag ||
      query.rare ||
      query.investment ||
      query.availability ||
      query.priceOnRequest != null ||
      query.caratMin != null ||
      query.caratMax != null ||
      query.shape ||
      query.cut ||
      query.color ||
      query.clarity,
  );
}

export function countActiveSearchFilters(query: SearchQuery): number {
  let count = 0;
  if (query.q) count += 1;
  if (query.category) count += 1;
  if (query.collection) count += 1;
  if (query.origin) count += 1;
  if (query.treatment) count += 1;
  if (query.laboratory) count += 1;
  if (query.tag) count += 1;
  if (query.rare) count += 1;
  if (query.investment) count += 1;
  if (query.availability) count += 1;
  if (query.priceOnRequest != null) count += 1;
  if (query.caratMin != null || query.caratMax != null) count += 1;
  if (query.shape) count += 1;
  if (query.cut) count += 1;
  if (query.color) count += 1;
  if (query.clarity) count += 1;
  return count;
}
