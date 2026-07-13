import type { ReactElement } from 'react';

import type { GemstoneCardDto } from '@gemstone/contracts';

import { GemstoneCard } from '../catalog/GemstoneCard';
import type { CtaButton, SectionHeader } from '../content/types';
import { Container } from '../layout/Container';
import { ButtonLink } from '../primitives/Button';

export interface FeaturedGemstonesProps {
  gemstones: GemstoneCardDto[];
  header?: SectionHeader;
  cta?: CtaButton;
}

/** Homepage featured gemstones — reuses GemstoneCard. */
export function FeaturedGemstones({ gemstones, header, cta }: FeaturedGemstonesProps): ReactElement | null {
  if (gemstones.length === 0) return null;

  const label = header?.label ?? 'The Collection';
  const title = header?.heading ?? 'Featured Gemstones';
  const intro =
    header?.intro ??
    'A selection of remarkable natural stones — each chosen for its beauty, integrity, and enduring appeal.';
  const button = cta ?? { label: 'Explore Gemstones', href: '/gemstones', variant: 'outline' as const };

  return (
    <section aria-labelledby="featured-gemstones-heading" className="bg-cream">
      <Container as="div" className="py-16 lg:py-24">
        <header className="mx-auto max-w-2xl text-center">
          {label ? <p className="text-xs uppercase tracking-luxe text-gold">{label}</p> : null}
          <h2
            id="featured-gemstones-heading"
            className="mt-4 font-serif text-[clamp(2rem,3.5vw,2.75rem)] font-light leading-[1.12] text-ink"
          >
            {title}
          </h2>
          {intro ? <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">{intro}</p> : null}
        </header>

        <div className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {gemstones.slice(0, 6).map((gemstone) => (
            <GemstoneCard key={gemstone.id} gemstone={gemstone} />
          ))}
        </div>

        <div className="mt-14 text-center lg:mt-16">
          <ButtonLink href={button.href} variant={button.variant ?? 'outline'} size="lg" className="min-w-[14rem]">
            {button.label}
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
