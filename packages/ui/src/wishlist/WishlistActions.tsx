'use client';

import type { ReactElement } from 'react';

import type { GemstoneCardDto } from '@gemstone/contracts';

import { useComparisonOptional } from '../compare/ComparisonContext';
import { Button, ButtonLink } from '../primitives/Button';
import { cn } from '../utils/cn';
import { useWishlistOptional } from './WishlistContext';

export interface WishlistActionsProps {
  gemstone: GemstoneCardDto;
  className?: string;
}

/** Per-card wishlist actions: remove, compare, consult, view. */
export function WishlistActions({ gemstone, className }: WishlistActionsProps): ReactElement {
  const wishlist = useWishlistOptional();
  const comparison = useComparisonOptional();
  const inCompare = comparison?.isSelected(gemstone.id) ?? false;

  return (
    <div className={cn('mt-4 flex flex-wrap gap-2', className)}>
      <ButtonLink href={`/gemstones/${gemstone.slug}`} variant="primary" size="sm">
        View Details
      </ButtonLink>
      {comparison ? (
        <Button
          type="button"
          variant={inCompare ? 'secondary' : 'outline'}
          size="sm"
          aria-pressed={inCompare}
          onClick={() => comparison.toggle(gemstone)}
        >
          {inCompare ? 'In Compare' : 'Compare'}
        </Button>
      ) : null}
      <ButtonLink
        href={`/consultation?gemstone=${encodeURIComponent(gemstone.slug)}`}
        variant="outline"
        size="sm"
      >
        Book Consultation
      </ButtonLink>
      {wishlist ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Remove ${gemstone.name} from wishlist`}
          onClick={() => {
            void wishlist.remove(gemstone.id);
          }}
        >
          Remove
        </Button>
      ) : null}
    </div>
  );
}
