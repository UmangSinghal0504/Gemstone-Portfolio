import type { ReactElement } from 'react';

import type { SearchFacetOption, SearchQuery } from '@gemstone/contracts';

import { ButtonLink } from '../primitives/Button';
import { cn } from '../utils/cn';
import { SEARCH_PATH, buildSearchHref } from './search-url';

export interface SearchEmptyStateProps {
  query: SearchQuery;
  suggestions?: SearchFacetOption[];
  className?: string;
}

/** Luxury editorial empty state with discovery suggestions. */
export function SearchEmptyState({
  query,
  suggestions = [],
  className,
}: SearchEmptyStateProps): ReactElement {
  const hint = query.q
    ? `No gemstones matched “${query.q}”.`
    : 'No gemstones matched the selected filters.';

  return (
    <section
      className={cn(
        'border border-ink/10 bg-gradient-to-b from-cream/60 to-ivory px-6 py-16 text-center sm:px-10',
        className,
      )}
    >
      <p className="text-xs uppercase tracking-luxe text-gold">No results</p>
      <h2 className="mt-4 font-serif text-3xl font-light text-ink sm:text-4xl">Refine your search</h2>
      <p className="mx-auto mt-4 max-w-lg text-muted">{hint}</p>
      <p className="mx-auto mt-2 max-w-lg text-sm text-muted">
        Try a broader term, another origin, or clear filters to return to the full collection.
      </p>

      {suggestions.length > 0 ? (
        <div className="mx-auto mt-8 flex max-w-xl flex-wrap justify-center gap-2">
          {suggestions.slice(0, 6).map((item) => (
            <a
              key={item.slug}
              href={buildSearchHref({ category: item.slug })}
              className="border border-ink/15 px-4 py-2 text-[0.65rem] uppercase tracking-luxe text-ink/80 transition-colors hover:border-gold hover:text-ink"
            >
              {item.name}
            </a>
          ))}
        </div>
      ) : null}

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <ButtonLink href={SEARCH_PATH} variant="primary" size="md">
          Clear Filters
        </ButtonLink>
        <ButtonLink href="/gemstones" variant="outline" size="md">
          Browse gemstones
        </ButtonLink>
      </div>
    </section>
  );
}
