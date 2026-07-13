import type { CSSProperties, ReactElement } from 'react';

import { Container } from '../layout/Container';
import { cn } from '../utils/cn';
import type { CertificationContent } from '../content/types';

export interface AboutCertificationProcessProps {
  content: CertificationContent;
}

/** Premium certification process — layout in React, content from CMS. */
export function AboutCertificationProcess({ content }: AboutCertificationProcessProps): ReactElement | null {
  const { header, steps } = content;
  if (steps.length === 0 && !header.heading) return null;

  return (
    <section aria-labelledby="about-certification-heading" className="bg-ivory">
      <Container as="div" className="py-16 lg:py-24">
        <header className="mx-auto max-w-2xl text-center">
          {header.label ? <p className="text-xs uppercase tracking-luxe text-gold">{header.label}</p> : null}
          {header.heading ? (
            <h2 id="about-certification-heading" className="mt-4 font-serif text-[clamp(2rem,3.5vw,2.75rem)] font-light leading-[1.12] text-ink">
              {header.heading}
            </h2>
          ) : null}
          {header.intro ? <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">{header.intro}</p> : null}
        </header>

        <ol className="mx-auto mt-14 grid max-w-5xl gap-8 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li
              key={`${step.title}-${index}`}
              className={cn(
                'relative border border-line/80 bg-cream/40 p-8',
                'motion-safe:animate-fade-up motion-reduce:animate-none',
              )}
              style={{ animationDelay: `${index * 90}ms` } satisfies CSSProperties}
            >
              <p className="font-serif text-3xl font-light text-gold/80">{String(index + 1).padStart(2, '0')}</p>
              <h3 className="mt-4 font-serif text-xl font-light text-ink">{step.title}</h3>
              {step.description ? <p className="mt-3 text-sm leading-relaxed text-muted">{step.description}</p> : null}
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
