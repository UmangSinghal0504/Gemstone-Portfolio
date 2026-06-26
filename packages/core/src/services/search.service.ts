import type { SearchRepositoryPort } from '../ports/content.ports';

export interface SearchServiceDeps {
  search: SearchRepositoryPort;
}

/** Placeholder — Postgres FTS, Meilisearch, Elasticsearch, AI semantic search (future). */
export function createSearchService(_deps: SearchServiceDeps) {
  return {};
}

export type SearchService = ReturnType<typeof createSearchService>;
