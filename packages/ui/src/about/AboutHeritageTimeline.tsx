import type { CSSProperties, ReactElement } from 'react';

import { Container } from '../layout/Container';
import { cn } from '../utils/cn';
import type { TimelineContent } from '../content/types';

export interface AboutHeritageTimelineProps {
  content: TimelineContent;
}

/** Premium heritage timeline — layout in React, content from CMS. */
export function AboutHeritageTimeline({ content }: AboutHeritageTimelineProps): ReactElement | null {
  const { header, items } = content;
  if (items.length === 0 && !header.heading) return null;

  return (
    <section aria-labelledby="about-timeline-heading" className="border-y border-line bg-cream">
      <Container as="div" className="py-16 lg:py-24">
        <header className="mx-auto max-w-2xl text-center">
          {header.label ? <p className="text-xs uppercase tracking-luxe text-gold">{header.label}</p> : null}
          {header.heading ? (
            <h2 id="about-timeline-heading" className="mt-4 font-serif text-[clamp(2rem,3.5vw,2.75rem)] font-light leading-[1.12] text-ink">
              {header.heading}
            </h2>
          ) : null}
          {header.intro ? <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">{header.intro}</p> : null}
        </header>

        <ol className="relative mx-auto mt-14 max-w-3xl lg:mt-16">
          <div aria-hidden className="absolute bottom-0 left-4 top-0 w-px bg-line md:left-1/2 md:-translate-x-px" />
          {items.map((milestone, index) => (
            <li
              key={`${milestone.year}-${index}`}
              className={cn(
                'relative pb-12 last:pb-0 md:grid md:grid-cols-2 md:gap-10 md:pb-16',
                index % 2 === 0 ? 'md:text-right' : 'md:text-left',
                'motion-safe:animate-fade-up motion-reduce:animate-none',
              )}
              style={{ animationDelay: `${index * 80}ms` } satisfies CSSProperties}
            >
              <div className={cn('pl-12 md:pl-0', index % 2 === 0 ? 'md:col-start-1 md:pr-10' : 'md:col-start-2 md:pl-10')}>
                <p className="font-serif text-2xl font-light text-gold">{milestone.year}</p>
                <h3 className="mt-2 font-serif text-xl font-light text-ink">{milestone.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{milestone.description}</p>
              </div>
              <span aria-hidden className="absolute left-4 top-1.5 h-2.5 w-2.5 -translate-x-1/2 rounded-full border-2 border-gold bg-ivory md:left-1/2" />
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
