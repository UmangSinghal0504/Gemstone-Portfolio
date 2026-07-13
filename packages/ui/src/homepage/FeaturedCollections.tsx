import type { ReactElement } from 'react';

import type { CollectionDto } from '@gemstone/contracts';

import { CollectionCard } from '../catalog/CollectionCard';
import { Container } from '../layout/Container';
import { ButtonLink } from '../primitives/Button';
import type { CtaButton, SectionHeader } from '../content/types';

export interface FeaturedCollectionsProps {
  collections: CollectionDto[];
  header?: SectionHeader;
  cta?: CtaButton;
}

/** Homepage featured collections — reuses CollectionCard. */
export function FeaturedCollections({ collections, header, cta }: FeaturedCollectionsProps): ReactElement | null {
  if (collections.length === 0) return null;

  const label = header?.label ?? 'Curated Sets';
  const title = header?.heading ?? 'Featured Collections';
  const intro =
    header?.intro ??
    'Exceptional gemstones gathered into thoughtfully composed collections — each telling a distinct story of colour, origin, and rarity.';
  const button = cta ?? { label: 'View All Collections', href: '/collections', variant: 'outline' as const };

  return (
    <section aria-labelledby="featured-collections-heading" className="bg-ivory">
      <Container as="div" className="py-16 lg:py-24">
        <header className="mx-auto max-w-2xl text-center">
          {label ? <p className="text-xs uppercase tracking-luxe text-gold">{label}</p> : null}
          <h2
            id="featured-collections-heading"
            className="mt-4 font-serif text-[clamp(2rem,3.5vw,2.75rem)] font-light leading-[1.12] text-ink"
          >
            {title}
          </h2>
          {intro ? <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">{intro}</p> : null}
        </header>

        <div className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:mt-16 lg:grid-cols-2 xl:grid-cols-4">
          {collections.slice(0, 4).map((collection) => (
            <CollectionCard key={collection.id} collection={collection} />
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
