import type { ReactElement } from 'react';

import type { GemstoneCardDto } from '@gemstone/contracts';

import { GemstoneCard } from '../catalog/GemstoneCard';
import { cn } from '../utils/cn';
import { WishlistActions } from './WishlistActions';

export interface WishlistGridProps {
  gemstones: GemstoneCardDto[];
  className?: string;
}

/** Wishlist results grid — reuses GemstoneCard with action row. */
export function WishlistGrid({ gemstones, className }: WishlistGridProps): ReactElement {
  return (
    <ul
      className={cn(
        'grid list-none grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3',
        className,
      )}
    >
      {gemstones.map((gemstone) => (
        <li key={gemstone.id}>
          <GemstoneCard gemstone={gemstone} />
          <WishlistActions gemstone={gemstone} />
        </li>
      ))}
    </ul>
  );
}
