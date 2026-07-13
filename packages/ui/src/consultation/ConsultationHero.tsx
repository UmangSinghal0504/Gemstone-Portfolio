import type { CSSProperties, ReactElement } from 'react';

import { CmsImage } from '../media/CmsImage';
import { Container } from '../layout/Container';
import { cn } from '../utils/cn';
import type { HeroContent } from '../content/types';

export interface ConsultationHeroProps {
  hero: HeroContent;
}

export function ConsultationHero({ hero }: ConsultationHeroProps): ReactElement {
  return (
    <section
      aria-labelledby="consultation-hero-heading"
      className="relative overflow-hidden bg-ink text-ivory"
    >
      {hero.background ? (
        <div className="absolute inset-0" aria-hidden>
          <CmsImage asset={hero.background} className="h-full w-full object-cover" priority sizes="100vw" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/60 to-black/80" />
        </div>
      ) : (
        <div
          className="absolute inset-0 opacity-60"
          aria-hidden
          style={
            {
              backgroundImage:
                'radial-gradient(ellipse at 20% 0%, rgba(184,149,106,0.28), transparent 50%), radial-gradient(ellipse at 90% 30%, rgba(255,255,255,0.06), transparent 40%)',
            } satisfies CSSProperties
          }
        />
      )}
      <Container as="div" className="relative py-16 text-center sm:py-20 lg:py-24">
        {hero.label ? (
          <p className="text-xs uppercase tracking-luxe text-gold motion-safe:animate-fade-up motion-reduce:animate-none">
            {hero.label}
          </p>
        ) : null}
        <h1
          id="consultation-hero-heading"
          className={cn(
            'mx-auto mt-4 max-w-3xl font-serif text-[clamp(2.35rem,4.25vw,3.75rem)] font-light leading-[1.08]',
            'motion-safe:animate-fade-up motion-reduce:animate-none',
          )}
        >
          {hero.heading}
        </h1>
        {hero.subheading ? (
          <p
            className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ivory/85 sm:text-lg motion-safe:animate-fade-up motion-reduce:animate-none"
            style={{ animationDelay: '100ms' } satisfies CSSProperties}
          >
            {hero.subheading}
          </p>
        ) : null}
      </Container>
    </section>
  );
}
