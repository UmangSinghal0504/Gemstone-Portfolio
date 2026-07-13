import type { CSSProperties, ReactElement } from 'react';

import { Container } from '../layout/Container';
import { ButtonLink } from '../primitives/Button';
import { cn } from '../utils/cn';

export interface SearchCtaProps {
  label?: string;
  heading?: string;
  body?: string;
  className?: string;
}

/** Editorial closing CTA for the search experience. */
export function SearchCta({
  label = 'Private Guidance',
  heading = 'Looking for something specific?',
  body = 'Our specialists can source rare stones, prepare comparisons, and arrange a confidential consultation.',
  className,
}: SearchCtaProps): ReactElement {
  return (
    <section aria-labelledby="search-cta-heading" className={cn('bg-ink text-ivory', className)}>
      <Container as="div" className="py-16 text-center lg:py-20">
        <p className="text-xs uppercase tracking-luxe text-gold">{label}</p>
        <h2
          id="search-cta-heading"
          className={cn(
            'mx-auto mt-4 max-w-3xl font-serif text-[clamp(2rem,3.8vw,3rem)] font-light leading-[1.12]',
            'motion-safe:animate-fade-up motion-reduce:animate-none',
          )}
        >
          {heading}
        </h2>
        <p
          className={cn(
            'mx-auto mt-6 max-w-xl text-base leading-relaxed text-ivory/75 sm:text-lg',
            'motion-safe:animate-fade-up motion-reduce:animate-none',
          )}
          style={{ animationDelay: '100ms' } satisfies CSSProperties}
        >
          {body}
        </p>
        <div
          className={cn(
            'mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row',
            'motion-safe:animate-fade-up motion-reduce:animate-none',
          )}
          style={{ animationDelay: '180ms' } satisfies CSSProperties}
        >
          <ButtonLink
            href="/contact"
            variant="secondary"
            size="lg"
            className="min-w-[14rem] focus-visible:ring-offset-ink"
          >
            Request consultation
          </ButtonLink>
          <ButtonLink
            href="/collections"
            variant="outline"
            size="lg"
            className="min-w-[14rem] border-ivory/50 text-ivory hover:border-gold hover:bg-gold/10 hover:text-ivory focus-visible:ring-offset-ink"
          >
            View collections
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
