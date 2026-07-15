'use client';

import type { ReactElement } from 'react';

import type { GemstoneDto } from '@gemstone/contracts';

import { Container } from '../layout/Container';
import { WishlistToggle } from '../wishlist/WishlistToggle';
import { CompareToggle } from './CompareToggle';

export interface GemstoneDetailCompareActionsProps {
  gemstone: GemstoneDto;
}

/**
 * Compare + wishlist affordances for gemstone detail — sits above the existing
 * detail composition without redesigning GemstoneDetailPage.
 */
export function GemstoneDetailCompareActions({
  gemstone,
}: GemstoneDetailCompareActionsProps): ReactElement {
  return (
    <div className="border-b border-ink/10 bg-cream/50">
      <Container as="div" className="flex flex-wrap items-center justify-between gap-4 py-4">
        <p className="text-xs uppercase tracking-luxe text-muted">Private selection</p>
        <div className="flex flex-wrap items-center gap-3">
          <WishlistToggle gemstone={gemstone} variant="button" className="min-w-[12rem]" />
          <CompareToggle gemstone={gemstone} variant="button" className="min-w-[12rem]" />
        </div>
      </Container>
    </div>
  );
}
