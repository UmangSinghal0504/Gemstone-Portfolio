import type { SearchQuery, SearchResult, SearchSuggestion } from '@gemstone/contracts';

import type { SearchRepositoryPort } from '../ports/content.ports';

export interface SearchServiceDeps {
  search: SearchRepositoryPort;
}

/** Catalog discovery orchestration — React owns UX; this service returns data only. */
export function createSearchService({ search }: SearchServiceDeps) {
  return {
    searchGemstones(query: SearchQuery = {}): Promise<SearchResult> {
      return search.searchGemstones(query);
    },

    suggest(q: string, limit = 8): Promise<SearchSuggestion[]> {
      const trimmed = q.trim();
      if (!trimmed) return Promise.resolve([]);
      return search.suggest(trimmed, limit);
    },
  };
}

export type SearchService = ReturnType<typeof createSearchService>;
