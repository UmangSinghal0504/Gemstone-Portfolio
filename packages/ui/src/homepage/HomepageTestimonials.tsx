import type { ReactElement } from 'react';

import type { TestimonialDto } from '@gemstone/contracts';

import { TestimonialsBlock } from '../blocks/EditorialBlocks';
import type { SectionHeader } from '../content/types';
import { Container } from '../layout/Container';

export interface HomepageTestimonialsProps {
  testimonials: TestimonialDto[];
  header?: SectionHeader;
}

/** Homepage testimonials — reuses TestimonialsBlock with editorial framing. */
export function HomepageTestimonials({ testimonials, header }: HomepageTestimonialsProps): ReactElement | null {
  if (testimonials.length === 0) return null;

  const label = header?.label ?? 'Voices of Trust';
  const title = header?.heading ?? 'What Collectors Say';
  const intro =
    header?.intro ??
    'Relationships built on expertise, discretion, and a shared appreciation for exceptional gemstones.';

  return (
    <section aria-labelledby="homepage-testimonials-heading" className="border-y border-line bg-ivory">
      <Container as="div" className="pt-16 lg:pt-24">
        <header className="mx-auto max-w-2xl text-center">
          {label ? <p className="text-xs uppercase tracking-luxe text-gold">{label}</p> : null}
          <h2
            id="homepage-testimonials-heading"
            className="mt-4 font-serif text-[clamp(2rem,3.5vw,2.75rem)] font-light leading-[1.12] text-ink"
          >
            {title}
          </h2>
          {intro ? <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">{intro}</p> : null}
        </header>
      </Container>
      <TestimonialsBlock testimonials={testimonials} className="border-0 bg-transparent px-4 pb-16 pt-10 sm:px-6 lg:pb-24 lg:pt-12" />
    </section>
  );
}
