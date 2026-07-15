import type { ReactElement } from 'react';

import { ButtonLink } from '../primitives/Button';
import { cn } from '../utils/cn';

export interface WishlistEmptyStateProps {
  className?: string;
}

/** Luxury empty state for an unused wishlist. */
export function WishlistEmptyState({ className }: WishlistEmptyStateProps): ReactElement {
  return (
    <section
      className={cn(
        'border border-ink/10 bg-gradient-to-b from-cream/60 to-ivory px-6 py-16 text-center sm:px-10',
        className,
      )}
      aria-labelledby="wishlist-empty-heading"
    >
      <div
        aria-hidden="true"
        className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-gold/30 bg-cream/80 text-gold"
      >
        <svg viewBox="0 0 24 24" className="h-9 w-9" fill="none" stroke="currentColor" strokeWidth="1.25">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 20s-7-4.35-7-9.25A4.25 4.25 0 0 1 12 7.2a4.25 4.25 0 0 1 7 3.55C19 15.65 12 20 12 20z"
          />
        </svg>
      </div>
      <p className="mt-8 text-xs uppercase tracking-luxe text-gold">Wishlist</p>
      <h2
        id="wishlist-empty-heading"
        className="mt-4 font-serif text-3xl font-light text-ink sm:text-4xl"
      >
        No saved gemstones yet.
      </h2>
      <p className="mx-auto mt-4 max-w-lg text-muted">
        Save stones that speak to you. Return anytime to compare, enquire, or book a private consultation.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/gemstones" variant="primary" size="md">
          Browse Gemstones
        </ButtonLink>
        <ButtonLink href="/collections" variant="outline" size="md">
          Browse Collections
        </ButtonLink>
      </div>
    </section>
  );
}
