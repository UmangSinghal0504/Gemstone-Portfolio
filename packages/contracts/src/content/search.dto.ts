import { z } from 'zod';

import { gemstoneCardDtoSchema } from './catalog.dto';

export const searchSortSchema = z.enum([
  'latest',
  'alphabetical',
  'priority',
  'investment',
  'rare',
]);

export const searchQuerySchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  collection: z.string().optional(),
  origin: z.string().optional(),
  treatment: z.string().optional(),
  laboratory: z.string().optional(),
  tag: z.string().optional(),
  rare: z.boolean().optional(),
  investment: z.boolean().optional(),
  availability: z.enum(['available', 'reserved', 'sold', 'archived']).optional(),
  priceOnRequest: z.boolean().optional(),
  caratMin: z.number().optional(),
  caratMax: z.number().optional(),
  shape: z.string().optional(),
  cut: z.string().optional(),
  color: z.string().optional(),
  clarity: z.string().optional(),
  sort: searchSortSchema.optional(),
  page: z.number().int().positive().optional(),
  limit: z.number().int().positive().max(96).optional(),
});

export const searchFacetOptionSchema = z.object({
  slug: z.string(),
  name: z.string(),
  count: z.number().int().nonnegative().optional(),
});

export const searchFacetsSchema = z.object({
  categories: z.array(searchFacetOptionSchema),
  collections: z.array(searchFacetOptionSchema),
  origins: z.array(searchFacetOptionSchema),
  treatments: z.array(searchFacetOptionSchema),
  laboratories: z.array(searchFacetOptionSchema),
  tags: z.array(searchFacetOptionSchema),
  shapes: z.array(searchFacetOptionSchema),
  cuts: z.array(searchFacetOptionSchema),
  colors: z.array(searchFacetOptionSchema),
  clarities: z.array(searchFacetOptionSchema),
  availabilities: z.array(searchFacetOptionSchema),
});

export const searchSuggestionSchema = z.object({
  type: z.enum(['gemstone', 'collection', 'category', 'origin', 'reference']),
  label: z.string(),
  value: z.string(),
  href: z.string().optional(),
  meta: z.string().optional(),
});

export const searchResultSchema = z.object({
  items: z.array(gemstoneCardDtoSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  query: searchQuerySchema,
  facets: searchFacetsSchema,
  suggestions: z.array(searchSuggestionSchema).optional(),
});

export type SearchSort = z.infer<typeof searchSortSchema>;
export type SearchQuery = z.infer<typeof searchQuerySchema>;
export type SearchFacetOption = z.infer<typeof searchFacetOptionSchema>;
export type SearchFacets = z.infer<typeof searchFacetsSchema>;
export type SearchSuggestion = z.infer<typeof searchSuggestionSchema>;
export type SearchResult = z.infer<typeof searchResultSchema>;
