'use client';

import type { ReactElement } from 'react';

import type { SearchQuery, SearchResult, SearchSuggestion } from '@gemstone/contracts';

import { Container } from '../layout/Container';
import { cn } from '../utils/cn';
import { SearchBar } from './SearchBar';
import { SearchCta } from './SearchCta';
import { SearchEmptyState } from './SearchEmptyState';
import { SearchFilterDrawer } from './SearchFilterDrawer';
import { SearchFilters } from './SearchFilters';
import { SearchHero } from './SearchHero';
import { SearchPagination } from './SearchPagination';
import { SearchQuickFilters } from './SearchQuickFilters';
import { SearchResultsGrid } from './SearchResultsGrid';
import { SearchSortSelect } from './SearchSort';
import {
  SEARCH_PATH,
  buildSearchHref,
  countActiveSearchFilters,
  hasActiveSearchFilters,
  patchSearchQuery,
} from './search-url';

export interface SearchPageViewProps {
  result: SearchResult;
  /** Optional live autocomplete suggestions (may update as the user types). */
  suggestions?: SearchSuggestion[];
  /** Optional autocomplete endpoint returning `{ suggestions: SearchSuggestion[] }`. */
  suggestEndpoint?: string;
  /** Navigate without a full document reload when provided by the host app. */
  onNavigate?: (href: string) => void;
  /** Debounced query updates (prefer history replace to avoid flooding back stack). */
  onQueryNavigate?: (href: string) => void;
  className?: string;
}

/** Luxury editorial search page — React owns layout; CMS data arrives via props. */
export function SearchPageView({
  result,
  suggestions,
  suggestEndpoint,
  onNavigate,
  onQueryNavigate,
  className,
}: SearchPageViewProps): ReactElement {
  const query: SearchQuery = result.query;
  const activeFilterCount = countActiveSearchFilters(query);
  const resolvedSuggestions = suggestions ?? result.suggestions ?? [];

  const navigate = (href: string) => {
    if (onNavigate) {
      onNavigate(href);
      return;
    }
    window.location.assign(href);
  };

  const navigateQuery = (href: string) => {
    if (onQueryNavigate) {
      onQueryNavigate(href);
      return;
    }
    navigate(href);
  };

  const onSearchQueryNavigate = (q: string) => {
    navigateQuery(buildSearchHref(patchSearchQuery(query, { q: q || undefined })));
  };

  const start = result.total === 0 ? 0 : (result.page - 1) * result.pageSize + 1;
  const end = Math.min(result.page * result.pageSize, result.total);

  return (
    <article className={cn('bg-ivory', className)}>
      <SearchHero />

      <Container as="div" className="pb-10 pt-2 sm:pb-12">
        <SearchBar
          value={query.q ?? ''}
          suggestions={resolvedSuggestions}
          suggestEndpoint={suggestEndpoint}
          onQueryNavigate={onSearchQueryNavigate}
          onNavigate={navigate}
        />
        <div className="mt-8">
          <SearchQuickFilters query={query} categories={result.facets.categories} />
        </div>
      </Container>

      <Container as="div" className="pb-16 lg:pb-24">
        <div className="mb-8 flex flex-col gap-4 border-y border-ink/10 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <SearchFilterDrawer activeCount={activeFilterCount}>
              <SearchFilters query={query} facets={result.facets} idPrefix="mobile-search-filter" />
              {hasActiveSearchFilters(query) ? (
                <a
                  href={SEARCH_PATH}
                  className="mt-8 inline-block text-xs uppercase tracking-luxe text-gold transition-colors hover:text-ink"
                >
                  Clear all filters
                </a>
              ) : null}
            </SearchFilterDrawer>
            <p className="text-sm text-muted">
              {result.total === 0 ? (
                'No pieces found'
              ) : (
                <>
                  Showing <span className="text-ink">{start}–{end}</span> of{' '}
                  <span className="text-ink">{result.total}</span>
                </>
              )}
            </p>
          </div>
          <SearchSortSelect query={query} onNavigate={navigate} />
        </div>

        <div className="grid gap-10 lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-12">
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <p className="mb-5 font-serif text-2xl font-light text-ink">Refine</p>
              <SearchFilters query={query} facets={result.facets} idPrefix="desktop-search-filter" />
              {hasActiveSearchFilters(query) ? (
                <a
                  href={SEARCH_PATH}
                  className="mt-8 inline-block text-xs uppercase tracking-luxe text-gold transition-colors hover:text-ink"
                >
                  Clear all filters
                </a>
              ) : null}
            </div>
          </aside>

          <div>
            {result.items.length > 0 ? (
              <>
                <SearchResultsGrid gemstones={result.items} />
                <SearchPagination
                  query={query}
                  page={result.page}
                  pageSize={result.pageSize}
                  total={result.total}
                  className="mt-14"
                />
              </>
            ) : (
              <SearchEmptyState query={query} suggestions={result.facets.categories} />
            )}
          </div>
        </div>
      </Container>

      <SearchCta />
    </article>
  );
}
