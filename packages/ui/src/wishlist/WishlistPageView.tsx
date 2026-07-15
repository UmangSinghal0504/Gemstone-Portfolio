'use client';

import type { ReactElement } from 'react';

import { Container } from '../layout/Container';
import { Button } from '../primitives/Button';
import { ButtonLink } from '../primitives/Button';
import { cn } from '../utils/cn';
import { useWishlist } from './WishlistContext';
import { WishlistEmptyState } from './WishlistEmptyState';
import { WishlistGrid } from './WishlistGrid';
import { WishlistHero } from './WishlistHero';

export interface WishlistPageViewProps {
  className?: string;
}

/** Client wishlist page — items from WishlistProvider (localStorage-backed service). */
export function WishlistPageView({ className }: WishlistPageViewProps): ReactElement {
  const wishlist = useWishlist();

  return (
    <div className={cn(className)}>
      <WishlistHero count={wishlist.ready ? wishlist.count : 0} />
      <Container className="py-14 sm:py-16">
        {!wishlist.ready ? (
          <p className="text-sm text-muted" aria-live="polite">
            Loading your saved gemstones…
          </p>
        ) : wishlist.count === 0 ? (
          <WishlistEmptyState />
        ) : (
          <>
            <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs uppercase tracking-luxe text-muted">
                {wishlist.count} {wishlist.count === 1 ? 'gemstone' : 'gemstones'}
              </p>
              <div className="flex flex-wrap gap-3">
                <Button type="button" variant="ghost" size="sm" onClick={() => void wishlist.clear()}>
                  Clear wishlist
                </Button>
                <ButtonLink href="/consultation" variant="outline" size="sm">
                  Book Consultation
                </ButtonLink>
              </div>
            </div>
            <WishlistGrid gemstones={wishlist.items} />
            <div className="mt-16 border-t border-ink/10 pt-12 text-center">
              <p className="font-serif text-2xl font-light text-ink">Continue exploring</p>
              <p className="mx-auto mt-3 max-w-lg text-sm text-muted">
                Discover more exceptional stones, or speak with our specialists about your selection.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <ButtonLink href="/gemstones" variant="primary" size="md">
                  Browse Gemstones
                </ButtonLink>
                <ButtonLink href="/collections" variant="outline" size="md">
                  Browse Collections
                </ButtonLink>
              </div>
            </div>
          </>
        )}
      </Container>
    </div>
  );
}
