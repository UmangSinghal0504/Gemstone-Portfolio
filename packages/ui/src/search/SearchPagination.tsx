import type { ReactElement } from 'react';

import type { SearchQuery } from '@gemstone/contracts';

import { cn } from '../utils/cn';
import { buildSearchHref, patchSearchQuery } from './search-url';

export interface SearchPaginationProps {
  query: SearchQuery;
  page: number;
  pageSize: number;
  total: number;
  className?: string;
}

/** Simple editorial pagination with shareable page URLs. */
export function SearchPagination({
  query,
  page,
  pageSize,
  total,
  className,
}: SearchPaginationProps): ReactElement | null {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (totalPages <= 1) return null;

  const prevHref =
    page > 1 ? buildSearchHref(patchSearchQuery(query, { page: page - 1 })) : undefined;
  const nextHref =
    page < totalPages ? buildSearchHref(patchSearchQuery(query, { page: page + 1 })) : undefined;

  return (
    <nav
      aria-label="Search results pages"
      className={cn('flex items-center justify-between gap-4 border-t border-ink/10 pt-8', className)}
    >
      {prevHref ? (
        <a href={prevHref} className="text-xs uppercase tracking-luxe text-gold transition-colors hover:text-ink">
          Previous
        </a>
      ) : (
        <span className="text-xs uppercase tracking-luxe text-muted/50">Previous</span>
      )}
      <p className="text-xs uppercase tracking-luxe text-muted">
        Page {page} of {totalPages}
      </p>
      {nextHref ? (
        <a href={nextHref} className="text-xs uppercase tracking-luxe text-gold transition-colors hover:text-ink">
          Next
        </a>
      ) : (
        <span className="text-xs uppercase tracking-luxe text-muted/50">Next</span>
      )}
    </nav>
  );
}
