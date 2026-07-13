import type { ReactElement } from 'react';

import { Container } from '../layout/Container';
import type { ConsultationFaqItem } from './consultation-content';
import type { SectionHeader } from '../content/types';

export interface ConsultationFaqProps {
  header: SectionHeader;
  items: ConsultationFaqItem[];
}

export function ConsultationFaq({ header, items }: ConsultationFaqProps): ReactElement {
  return (
    <section aria-labelledby="consultation-faq-heading" className="bg-ivory">
      <Container as="div" className="py-16 lg:py-20">
        <header className="mx-auto max-w-2xl text-center">
          {header.label ? <p className="text-xs uppercase tracking-luxe text-gold">{header.label}</p> : null}
          <h2 id="consultation-faq-heading" className="mt-4 font-serif text-3xl font-light text-ink">
            {header.heading}
          </h2>
        </header>
        <div className="mx-auto mt-12 max-w-3xl divide-y divide-ink/10 border-y border-ink/10">
          {items.map((item) => (
            <details key={item.question} className="group py-5">
              <summary className="cursor-pointer list-none font-serif text-xl font-light text-ink marker:content-none">
                <span className="flex items-center justify-between gap-4">
                  {item.question}
                  <span className="text-gold transition-transform group-open:rotate-45">+</span>
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{item.answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
