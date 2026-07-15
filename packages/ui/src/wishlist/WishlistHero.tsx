import type { ReactElement } from 'react';

import { Container } from '../layout/Container';
import { cn } from '../utils/cn';

export interface WishlistHeroProps {
  count: number;
  className?: string;
}

/** Wishlist page hero — count only; React owns composition. */
export function WishlistHero({ count, className }: WishlistHeroProps): ReactElement {
  const subtitle =
    count === 0
      ? 'Curate exceptional stones for private comparison and consultation.'
      : count === 1
        ? 'One gemstone saved for private review.'
        : `${count} gemstones saved for private review.`;

  return (
    <section
      className={cn(
        'border-b border-ink/10 bg-gradient-to-b from-cream/70 via-ivory to-ivory',
        className,
      )}
    >
      <Container className="py-16 sm:py-20">
        <p className="text-xs uppercase tracking-luxe text-gold">Private selection</p>
        <h1 className="mt-4 max-w-3xl font-serif text-4xl font-light tracking-tight text-ink sm:text-5xl">
          Wishlist
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{subtitle}</p>
        {count > 0 ? (
          <p className="mt-6 text-xs uppercase tracking-luxe text-ink/60" aria-live="polite">
            {count} saved
          </p>
        ) : null}
      </Container>
    </section>
  );
}
