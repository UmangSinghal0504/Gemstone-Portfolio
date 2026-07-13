import type { CSSProperties, ReactElement } from 'react';

import type { GemstoneCardDto } from '@gemstone/contracts';

import { GemstoneCard } from '../catalog/GemstoneCard';
import { cn } from '../utils/cn';

export interface SearchResultsGridProps {
  gemstones: GemstoneCardDto[];
  className?: string;
}

/** Animated results grid — reuses GemstoneCard without redesign. */
export function SearchResultsGrid({ gemstones, className }: SearchResultsGridProps): ReactElement {
  return (
    <div className={cn('grid gap-x-8 gap-y-14 sm:grid-cols-2 xl:grid-cols-3', className)}>
      {gemstones.map((gemstone, index) => (
        <div
          key={gemstone.id}
          className="motion-safe:animate-fade-up motion-reduce:animate-none"
          style={{ animationDelay: `${Math.min(index, 8) * 60}ms` } satisfies CSSProperties}
        >
          <GemstoneCard gemstone={gemstone} />
        </div>
      ))}
    </div>
  );
}
