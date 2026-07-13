import type { CSSProperties, ReactElement } from 'react';

import { CmsImage } from '../media/CmsImage';
import { Container } from '../layout/Container';
import { cn } from '../utils/cn';
import type { ValuesContent } from '../content/types';

export interface AboutOurValuesProps {
  content: ValuesContent;
}

/** Premium values section — layout in React, content from CMS. */
export function AboutOurValues({ content }: AboutOurValuesProps): ReactElement | null {
  const { header, items } = content;
  if (items.length === 0 && !header.heading) return null;

  return (
    <section aria-labelledby="about-values-heading" className="border-y border-line bg-cream">
      <Container as="div" className="py-16 lg:py-24">
        <header className="mx-auto max-w-2xl text-center">
          {header.label ? <p className="text-xs uppercase tracking-luxe text-gold">{header.label}</p> : null}
          {header.heading ? (
            <h2 id="about-values-heading" className="mt-4 font-serif text-[clamp(2rem,3.5vw,2.75rem)] font-light leading-[1.12] text-ink">
              {header.heading}
            </h2>
          ) : null}
          {header.intro ? <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">{header.intro}</p> : null}
        </header>

        <ul className="mt-14 grid gap-8 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-6">
          {items.map((value, index) => (
            <li
              key={`${value.title}-${index}`}
              className={cn(
                'rounded-sm border border-line/80 bg-ivory p-8 shadow-sm',
                'motion-safe:animate-fade-up motion-reduce:animate-none',
              )}
              style={{ animationDelay: `${index * 90}ms` } satisfies CSSProperties}
            >
              {value.icon ? (
                <span className="mb-4 inline-flex rounded-full border border-gold/25 p-3 text-gold">
                  <CmsImage asset={value.icon} className="h-6 w-6 object-contain" sizes="24px" />
                </span>
              ) : null}
              <h3 className="font-serif text-xl font-light text-ink">{value.title}</h3>
              {value.description ? <p className="mt-3 text-sm leading-relaxed text-muted">{value.description}</p> : null}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
