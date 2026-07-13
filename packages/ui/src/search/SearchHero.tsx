import type { CSSProperties, ReactElement } from 'react';

import { Container } from '../layout/Container';
import { cn } from '../utils/cn';

export interface SearchHeroProps {
  label?: string;
  heading?: string;
  subheading?: string;
  className?: string;
}

/** Editorial search hero — brand-first, one composition. */
export function SearchHero({
  label = 'Discovery',
  heading = 'Search the Collection',
  subheading = 'Explore exceptional gemstones by name, origin, collection, and reference.',
  className,
}: SearchHeroProps): ReactElement {
  return (
    <section
      aria-labelledby="search-hero-heading"
      className={cn(
        'relative overflow-hidden bg-gradient-to-b from-cream via-ivory to-ivory text-ink',
        className,
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        aria-hidden
        style={
          {
            backgroundImage:
              'radial-gradient(ellipse at 20% 0%, rgba(184,149,106,0.18), transparent 55%), radial-gradient(ellipse at 80% 20%, rgba(26,26,26,0.04), transparent 45%)',
          } satisfies CSSProperties
        }
      />
      <Container as="div" className="relative py-14 text-center sm:py-16 lg:py-20">
        <p
          className={cn(
            'text-xs uppercase tracking-luxe text-gold',
            'motion-safe:animate-fade-up motion-reduce:animate-none',
          )}
        >
          {label}
        </p>
        <h1
          id="search-hero-heading"
          className={cn(
            'mx-auto mt-4 max-w-3xl font-serif text-[clamp(2.35rem,4.25vw,3.75rem)] font-light leading-[1.08] text-balance',
            'motion-safe:animate-fade-up motion-reduce:animate-none',
          )}
        >
          {heading}
        </h1>
        <p
          className={cn(
            'mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg',
            'motion-safe:animate-fade-up motion-reduce:animate-none',
          )}
          style={{ animationDelay: '100ms' } satisfies CSSProperties}
        >
          {subheading}
        </p>
      </Container>
    </section>
  );
}
