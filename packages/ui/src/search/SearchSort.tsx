'use client';

import type { ChangeEvent, ReactElement } from 'react';

import type { SearchQuery, SearchSort } from '@gemstone/contracts';

import { cn } from '../utils/cn';
import { SEARCH_SORT_OPTIONS, buildSearchHref, patchSearchQuery } from './search-url';

export interface SearchSortProps {
  query: SearchQuery;
  onNavigate?: (href: string) => void;
  className?: string;
}

/** Sorting dropdown — updates shareable URL state. */
export function SearchSortSelect({ query, onNavigate, className }: SearchSortProps): ReactElement {
  const value = query.sort ?? 'priority';

  const onChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const sort = event.target.value as SearchSort;
    const href = buildSearchHref(patchSearchQuery(query, { sort }));
    if (onNavigate) {
      onNavigate(href);
      return;
    }
    window.location.assign(href);
  };

  return (
    <label className={cn('inline-flex items-center gap-3 text-xs uppercase tracking-luxe text-muted', className)}>
      <span>Sort</span>
      <select
        value={value}
        onChange={onChange}
        className="min-h-[2.75rem] border border-ink/15 bg-ivory px-3 py-2 text-xs uppercase tracking-luxe text-ink focus:border-gold focus:outline-none"
      >
        {SEARCH_SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
