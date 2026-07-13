import type { ReactElement } from 'react';

import type { SearchFacetOption, SearchQuery } from '@gemstone/contracts';

import { cn } from '../utils/cn';
import { buildSearchHref, patchSearchQuery } from './search-url';

export interface SearchQuickFiltersProps {
  query: SearchQuery;
  categories?: SearchFacetOption[];
  className?: string;
}

type QuickItem = {
  label: string;
  href: string;
  active: boolean;
};

/** One-tap discovery chips linked to URL state. */
export function SearchQuickFilters({
  query,
  categories = [],
  className,
}: SearchQuickFiltersProps): ReactElement {
  const items: QuickItem[] = [
    {
      label: 'Rare',
      href: buildSearchHref(patchSearchQuery(query, { rare: query.rare ? undefined : true })),
      active: query.rare === true,
    },
    {
      label: 'Investment Grade',
      href: buildSearchHref(
        patchSearchQuery(query, { investment: query.investment ? undefined : true }),
      ),
      active: query.investment === true,
    },
    {
      label: 'Available',
      href: buildSearchHref(
        patchSearchQuery(query, {
          availability: query.availability === 'available' ? undefined : 'available',
        }),
      ),
      active: query.availability === 'available',
    },
    {
      label: 'Price on Request',
      href: buildSearchHref(
        patchSearchQuery(query, {
          priceOnRequest: query.priceOnRequest ? undefined : true,
        }),
      ),
      active: query.priceOnRequest === true,
    },
    ...categories.slice(0, 4).map((category) => ({
      label: category.name,
      href: buildSearchHref(
        patchSearchQuery(query, {
          category: query.category === category.slug ? undefined : category.slug,
        }),
      ),
      active: query.category === category.slug,
    })),
  ];

  return (
    <div className={cn('flex flex-wrap items-center justify-center gap-2 sm:gap-3', className)}>
      {items.map((item) => (
        <a
          key={item.label}
          href={item.href}
          className={cn(
            'border px-4 py-2 text-[0.65rem] uppercase tracking-luxe transition-colors duration-300',
            item.active
              ? 'border-ink bg-ink text-ivory'
              : 'border-ink/15 bg-transparent text-ink/75 hover:border-gold hover:text-ink',
          )}
        >
          {item.label}
        </a>
      ))}
    </div>
  );
}
