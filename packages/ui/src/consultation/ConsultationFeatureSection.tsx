import type { CSSProperties, ReactElement } from 'react';

import { Container } from '../layout/Container';
import { cn } from '../utils/cn';
import type { FeatureCardContent, SectionHeader } from '../content/types';

export interface ConsultationFeatureSectionProps {
  header: SectionHeader;
  items: FeatureCardContent[];
  tone?: 'ivory' | 'cream';
  id?: string;
}

export function ConsultationFeatureSection({
  header,
  items,
  tone = 'ivory',
  id,
}: ConsultationFeatureSectionProps): ReactElement {
  return (
    <section
      id={id}
      aria-labelledby={id ? `${id}-heading` : undefined}
      className={cn(tone === 'cream' ? 'bg-cream' : 'bg-ivory')}
    >
      <Container as="div" className="py-16 lg:py-20">
        <header className="mx-auto max-w-2xl text-center">
          {header.label ? <p className="text-xs uppercase tracking-luxe text-gold">{header.label}</p> : null}
          <h2
            id={id ? `${id}-heading` : undefined}
            className="mt-4 font-serif text-[clamp(1.85rem,3.2vw,2.75rem)] font-light text-ink"
          >
            {header.heading}
          </h2>
          {header.intro ? <p className="mt-4 text-muted">{header.intro}</p> : null}
        </header>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {items.map((item, index) => (
            <article
              key={item.title}
              className="motion-safe:animate-fade-up motion-reduce:animate-none"
              style={{ animationDelay: `${index * 80}ms` } satisfies CSSProperties}
            >
              <p className="text-xs uppercase tracking-luxe text-gold">{String(index + 1).padStart(2, '0')}</p>
              <h3 className="mt-3 font-serif text-2xl font-light text-ink">{item.title}</h3>
              {item.description ? <p className="mt-3 text-sm leading-relaxed text-muted">{item.description}</p> : null}
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
