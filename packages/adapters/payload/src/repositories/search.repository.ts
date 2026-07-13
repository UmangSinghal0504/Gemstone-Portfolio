import type {
  GemstoneCardDto,
  SearchFacets,
  SearchFacetOption,
  SearchQuery,
  SearchResult,
  SearchSort,
  SearchSuggestion,
} from '@gemstone/contracts';
import type { SearchRepositoryPort } from '@gemstone/core';

import { mapGemstoneCardOnly } from '../mappers/catalog.mapper';
import type { ContentTransport } from '../transport/content-transport.port';
import { docSeoNoIndex, publicGemstoneWhere, publishedWhere } from './query.helpers';

type NamedSlug = {
  id?: string | number;
  name?: string | null;
  slug?: string | null;
};

type SearchIndexEntry = {
  card: GemstoneCardDto;
  name: string;
  slug: string;
  referenceCode?: string;
  shortDescription?: string;
  categorySlug?: string;
  categoryName?: string;
  collectionSlugs: string[];
  collectionNames: string[];
  originSlug?: string;
  originName?: string;
  treatmentSlugs: string[];
  treatmentNames: string[];
  laboratorySlugs: string[];
  laboratoryNames: string[];
  tagSlugs: string[];
  tagNames: string[];
  isRare: boolean;
  isInvestmentGrade: boolean;
  availability?: GemstoneCardDto['availability'];
  priceOnRequest: boolean;
  caratWeight?: number;
  shape?: string;
  cut?: string;
  color?: string;
  clarity?: string;
  displayPriority: number;
  latestAt: number;
};

const DEFAULT_PAGE_SIZE = 24;
const INDEX_LIMIT = 1000;

const SHAPE_LABELS: Record<string, string> = {
  round: 'Round',
  oval: 'Oval',
  cushion: 'Cushion',
  emerald: 'Emerald',
  pear: 'Pear',
  marquise: 'Marquise',
  princess: 'Princess',
  heart: 'Heart',
  radiant: 'Radiant',
  asscher: 'Asscher',
  other: 'Other',
};

const AVAILABILITY_LABELS: Record<string, string> = {
  available: 'Available',
  reserved: 'Reserved',
  sold: 'Sold',
  archived: 'Archived',
};

function asOptionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function asOptionalNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function populated(raw: unknown): NamedSlug | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  return raw as NamedSlug;
}

function relationList(raw: unknown): NamedSlug[] {
  if (!Array.isArray(raw)) return [];
  return raw.map(populated).filter((item): item is NamedSlug => item != null);
}

function slugOf(item: NamedSlug | undefined): string | undefined {
  return asOptionalString(item?.slug);
}

function nameOf(item: NamedSlug | undefined): string | undefined {
  return asOptionalString(item?.name);
}

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function includesQuery(haystack: string | undefined, needle: string): boolean {
  if (!haystack) return false;
  return normalize(haystack).includes(needle);
}

function toTimestamp(value: unknown): number {
  if (typeof value !== 'string' || !value) return 0;
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : 0;
}

function shapeLabel(shape: string): string {
  return SHAPE_LABELS[shape] ?? shape.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function buildEntry(doc: Record<string, unknown>): SearchIndexEntry | null {
  if (docSeoNoIndex(doc)) return null;

  const card = mapGemstoneCardOnly(doc);
  if (!card) return null;

  const category = populated(doc.category);
  const origin = populated(doc.origin);
  const collections = relationList(doc.collections);
  const treatments = relationList(doc.treatments);
  const tags = relationList(doc.tags);
  const certificates = Array.isArray(doc.certificates) ? doc.certificates : [];

  const laboratorySlugs: string[] = [];
  const laboratoryNames: string[] = [];
  for (const cert of certificates) {
    if (!cert || typeof cert !== 'object') continue;
    const lab = populated((cert as { lab?: unknown }).lab);
    const labSlug = slugOf(lab);
    const labName = nameOf(lab);
    if (labSlug && !laboratorySlugs.includes(labSlug)) laboratorySlugs.push(labSlug);
    if (labName && !laboratoryNames.includes(labName)) laboratoryNames.push(labName);
  }

  const attrs =
    doc.attributes && typeof doc.attributes === 'object'
      ? (doc.attributes as Record<string, unknown>)
      : undefined;

  return {
    card,
    name: card.name,
    slug: card.slug,
    referenceCode: asOptionalString(doc.referenceCode),
    shortDescription: card.shortDescription,
    categorySlug: slugOf(category) ?? card.categorySlug,
    categoryName: nameOf(category) ?? card.categoryName,
    collectionSlugs: collections.map(slugOf).filter((s): s is string => Boolean(s)),
    collectionNames: collections.map(nameOf).filter((s): s is string => Boolean(s)),
    originSlug: slugOf(origin),
    originName: nameOf(origin),
    treatmentSlugs: treatments.map(slugOf).filter((s): s is string => Boolean(s)),
    treatmentNames: treatments.map(nameOf).filter((s): s is string => Boolean(s)),
    laboratorySlugs,
    laboratoryNames,
    tagSlugs: tags.map(slugOf).filter((s): s is string => Boolean(s)),
    tagNames: tags.map(nameOf).filter((s): s is string => Boolean(s)),
    isRare: doc.isRare === true,
    isInvestmentGrade: doc.isInvestmentGrade === true,
    availability: card.availability,
    priceOnRequest: card.priceOnRequest,
    caratWeight: asOptionalNumber(attrs?.caratWeight),
    shape: asOptionalString(attrs?.shape),
    cut: asOptionalString(attrs?.cut),
    color: asOptionalString(attrs?.color),
    clarity: asOptionalString(attrs?.clarity),
    displayPriority: asOptionalNumber(doc.displayPriority) ?? 0,
    latestAt: Math.max(
      toTimestamp(doc.publishedAt),
      toTimestamp(doc.updatedAt),
      toTimestamp(doc.createdAt),
    ),
  };
}

function matchesText(entry: SearchIndexEntry, q: string): boolean {
  const needle = normalize(q);
  if (!needle) return true;

  return (
    includesQuery(entry.name, needle) ||
    includesQuery(entry.referenceCode, needle) ||
    includesQuery(entry.shortDescription, needle) ||
    includesQuery(entry.categoryName, needle) ||
    includesQuery(entry.categorySlug, needle) ||
    includesQuery(entry.originName, needle) ||
    includesQuery(entry.originSlug, needle) ||
    entry.collectionNames.some((name) => includesQuery(name, needle)) ||
    entry.collectionSlugs.some((slug) => includesQuery(slug, needle)) ||
    entry.tagNames.some((name) => includesQuery(name, needle)) ||
    entry.tagSlugs.some((slug) => includesQuery(slug, needle)) ||
    entry.treatmentNames.some((name) => includesQuery(name, needle)) ||
    includesQuery(entry.color, needle) ||
    includesQuery(entry.shape, needle) ||
    includesQuery(entry.cut, needle) ||
    includesQuery(entry.clarity, needle)
  );
}

export function filterSearchIndex(entries: SearchIndexEntry[], query: SearchQuery): SearchIndexEntry[] {
  return entries.filter((entry) => {
    if (query.q && !matchesText(entry, query.q)) return false;
    if (query.category && entry.categorySlug !== query.category) return false;
    if (query.collection && !entry.collectionSlugs.includes(query.collection)) return false;
    if (query.origin && entry.originSlug !== query.origin) return false;
    if (query.treatment && !entry.treatmentSlugs.includes(query.treatment)) return false;
    if (query.laboratory && !entry.laboratorySlugs.includes(query.laboratory)) return false;
    if (query.tag && !entry.tagSlugs.includes(query.tag)) return false;
    if (query.rare === true && !entry.isRare) return false;
    if (query.investment === true && !entry.isInvestmentGrade) return false;
    if (query.availability && entry.availability !== query.availability) return false;
    if (query.priceOnRequest === true && !entry.priceOnRequest) return false;
    if (query.priceOnRequest === false && entry.priceOnRequest) return false;
    if (query.shape && entry.shape !== query.shape) return false;
    if (query.cut && normalize(entry.cut ?? '') !== normalize(query.cut)) return false;
    if (query.color && normalize(entry.color ?? '') !== normalize(query.color)) return false;
    if (query.clarity && normalize(entry.clarity ?? '') !== normalize(query.clarity)) return false;
    if (query.caratMin != null && (entry.caratWeight == null || entry.caratWeight < query.caratMin)) {
      return false;
    }
    if (query.caratMax != null && (entry.caratWeight == null || entry.caratWeight > query.caratMax)) {
      return false;
    }
    return true;
  });
}

export function sortSearchIndex(entries: SearchIndexEntry[], sort: SearchSort = 'priority'): SearchIndexEntry[] {
  const sorted = [...entries];

  sorted.sort((a, b) => {
    switch (sort) {
      case 'alphabetical':
        return a.name.localeCompare(b.name);
      case 'latest':
        return b.latestAt - a.latestAt || b.displayPriority - a.displayPriority;
      case 'investment':
        return (
          Number(b.isInvestmentGrade) - Number(a.isInvestmentGrade) ||
          b.displayPriority - a.displayPriority ||
          a.name.localeCompare(b.name)
        );
      case 'rare':
        return (
          Number(b.isRare) - Number(a.isRare) ||
          b.displayPriority - a.displayPriority ||
          a.name.localeCompare(b.name)
        );
      case 'priority':
      default:
        return b.displayPriority - a.displayPriority || a.name.localeCompare(b.name);
    }
  });

  return sorted;
}

function countBy(
  entries: SearchIndexEntry[],
  pick: (entry: SearchIndexEntry) => Array<{ slug: string; name: string }>,
): SearchFacetOption[] {
  const map = new Map<string, SearchFacetOption>();
  for (const entry of entries) {
    for (const item of pick(entry)) {
      if (!item.slug || !item.name) continue;
      const existing = map.get(item.slug);
      if (existing) {
        existing.count = (existing.count ?? 0) + 1;
      } else {
        map.set(item.slug, { slug: item.slug, name: item.name, count: 1 });
      }
    }
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function buildFacets(entries: SearchIndexEntry[]): SearchFacets {
  return {
    categories: countBy(entries, (e) =>
      e.categorySlug && e.categoryName ? [{ slug: e.categorySlug, name: e.categoryName }] : [],
    ),
    collections: countBy(entries, (e) =>
      e.collectionSlugs.map((slug, index) => ({
        slug,
        name: e.collectionNames[index] ?? slug,
      })),
    ),
    origins: countBy(entries, (e) =>
      e.originSlug && e.originName ? [{ slug: e.originSlug, name: e.originName }] : [],
    ),
    treatments: countBy(entries, (e) =>
      e.treatmentSlugs.map((slug, index) => ({
        slug,
        name: e.treatmentNames[index] ?? slug,
      })),
    ),
    laboratories: countBy(entries, (e) =>
      e.laboratorySlugs.map((slug, index) => ({
        slug,
        name: e.laboratoryNames[index] ?? slug,
      })),
    ),
    tags: countBy(entries, (e) =>
      e.tagSlugs.map((slug, index) => ({
        slug,
        name: e.tagNames[index] ?? slug,
      })),
    ),
    shapes: countBy(entries, (e) =>
      e.shape ? [{ slug: e.shape, name: shapeLabel(e.shape) }] : [],
    ),
    cuts: countBy(entries, (e) => (e.cut ? [{ slug: e.cut, name: e.cut }] : [])),
    colors: countBy(entries, (e) => (e.color ? [{ slug: e.color, name: e.color }] : [])),
    clarities: countBy(entries, (e) => (e.clarity ? [{ slug: e.clarity, name: e.clarity }] : [])),
    availabilities: countBy(entries, (e) =>
      e.availability
        ? [{ slug: e.availability, name: AVAILABILITY_LABELS[e.availability] ?? e.availability }]
        : [],
    ),
  };
}

export function buildSuggestions(entries: SearchIndexEntry[], q: string, limit = 8): SearchSuggestion[] {
  const needle = normalize(q);
  if (!needle) return [];

  const suggestions: SearchSuggestion[] = [];
  const seen = new Set<string>();

  const push = (suggestion: SearchSuggestion) => {
    const key = `${suggestion.type}:${suggestion.value}`;
    if (seen.has(key)) return;
    seen.add(key);
    suggestions.push(suggestion);
  };

  for (const entry of entries) {
    if (suggestions.length >= limit) break;

    if (includesQuery(entry.referenceCode, needle)) {
      push({
        type: 'reference',
        label: entry.referenceCode!,
        value: entry.referenceCode!,
        href: `/search?q=${encodeURIComponent(entry.referenceCode!)}`,
        meta: entry.name,
      });
    }

    if (includesQuery(entry.name, needle)) {
      push({
        type: 'gemstone',
        label: entry.name,
        value: entry.slug,
        href: `/gemstones/${entry.slug}`,
        meta: entry.categoryName,
      });
    }

    if (entry.categorySlug && entry.categoryName && includesQuery(entry.categoryName, needle)) {
      push({
        type: 'category',
        label: entry.categoryName,
        value: entry.categorySlug,
        href: `/search?category=${encodeURIComponent(entry.categorySlug)}`,
        meta: 'Category',
      });
    }

    if (entry.originSlug && entry.originName && includesQuery(entry.originName, needle)) {
      push({
        type: 'origin',
        label: entry.originName,
        value: entry.originSlug,
        href: `/search?origin=${encodeURIComponent(entry.originSlug)}`,
        meta: 'Origin',
      });
    }

    for (let i = 0; i < entry.collectionSlugs.length; i += 1) {
      const slug = entry.collectionSlugs[i]!;
      const name = entry.collectionNames[i] ?? slug;
      if (includesQuery(name, needle)) {
        push({
          type: 'collection',
          label: name,
          value: slug,
          href: `/search?collection=${encodeURIComponent(slug)}`,
          meta: 'Collection',
        });
      }
    }
  }

  return suggestions.slice(0, limit);
}

async function loadTaxonomyFallback(
  transport: ContentTransport,
  collection: string,
  published: boolean,
): Promise<SearchFacetOption[]> {
  const docs = await transport.findMany(collection, {
    where: published ? publishedWhere() : undefined,
    depth: 0,
    limit: 200,
    sort: 'name',
  });

  return docs
    .map((doc) => {
      const name = asOptionalString(doc.name);
      const slug = asOptionalString(doc.slug);
      if (!name || !slug) return null;
      return { slug, name };
    })
    .filter((item): item is SearchFacetOption => item != null);
}

function mergeFacetOptions(primary: SearchFacetOption[], fallback: SearchFacetOption[]): SearchFacetOption[] {
  const map = new Map<string, SearchFacetOption>();
  for (const option of fallback) map.set(option.slug, { ...option, count: option.count ?? 0 });
  for (const option of primary) {
    const existing = map.get(option.slug);
    map.set(option.slug, {
      slug: option.slug,
      name: option.name,
      count: option.count ?? existing?.count ?? 0,
    });
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function createPayloadSearchRepository(transport: ContentTransport): SearchRepositoryPort {
  async function loadIndex(): Promise<SearchIndexEntry[]> {
    const docs = await transport.findMany('gemstones', {
      where: publicGemstoneWhere(),
      depth: 2,
      limit: INDEX_LIMIT,
      sort: '-displayPriority',
    });

    return docs.map(buildEntry).filter((entry): entry is SearchIndexEntry => entry != null);
  }

  return {
    async searchGemstones(query: SearchQuery = {}): Promise<SearchResult> {
      const page = query.page && query.page > 0 ? query.page : 1;
      const pageSize = query.limit && query.limit > 0 ? Math.min(query.limit, 96) : DEFAULT_PAGE_SIZE;
      const sort = query.sort ?? 'priority';

      const index = await loadIndex();
      const filtered = filterSearchIndex(index, query);
      const sorted = sortSearchIndex(filtered, sort);
      const total = sorted.length;
      const start = (page - 1) * pageSize;
      const items = sorted.slice(start, start + pageSize).map((entry) => entry.card);

      const facetsFromResults = buildFacets(index);

      const [categories, collections, origins, treatments, laboratories, tags] = await Promise.all([
        loadTaxonomyFallback(transport, 'categories', true),
        loadTaxonomyFallback(transport, 'collections', true),
        loadTaxonomyFallback(transport, 'origins', false),
        loadTaxonomyFallback(transport, 'treatments', false),
        loadTaxonomyFallback(transport, 'laboratories', false),
        loadTaxonomyFallback(transport, 'tags', false),
      ]);

      const facets: SearchFacets = {
        categories: mergeFacetOptions(facetsFromResults.categories, categories),
        collections: mergeFacetOptions(facetsFromResults.collections, collections),
        origins: mergeFacetOptions(facetsFromResults.origins, origins),
        treatments: mergeFacetOptions(facetsFromResults.treatments, treatments),
        laboratories: mergeFacetOptions(facetsFromResults.laboratories, laboratories),
        tags: mergeFacetOptions(facetsFromResults.tags, tags),
        shapes: facetsFromResults.shapes,
        cuts: facetsFromResults.cuts,
        colors: facetsFromResults.colors,
        clarities: facetsFromResults.clarities,
        availabilities: facetsFromResults.availabilities.length
          ? facetsFromResults.availabilities
          : Object.entries(AVAILABILITY_LABELS).map(([slug, name]) => ({ slug, name, count: 0 })),
      };

      return {
        items,
        total,
        page,
        pageSize,
        query: { ...query, page, limit: pageSize, sort },
        facets,
        suggestions: query.q ? buildSuggestions(index, query.q) : undefined,
      };
    },

    async suggest(q: string, limit = 8): Promise<SearchSuggestion[]> {
      const index = await loadIndex();
      return buildSuggestions(index, q, limit);
    },
  };
}
