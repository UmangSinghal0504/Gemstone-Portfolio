import type { ReactElement } from 'react';

import { Container } from '../layout/Container';
import type { CenteredEditorialContent } from '../content/types';

export interface AboutInvestmentPhilosophyProps {
  content: CenteredEditorialContent;
}

/** Premium investment philosophy — layout in React, content from CMS. */
export function AboutInvestmentPhilosophy({ content }: AboutInvestmentPhilosophyProps): ReactElement | null {
  const { header, html, paragraphs = [] } = content;
  if (!header?.heading && !html && paragraphs.length === 0) return null;

  return (
    <section aria-labelledby="about-investment-heading" className="border-y border-line bg-cream">
      <Container as="div" className="py-16 lg:py-24">
        {(header?.label || header?.heading) && (
          <div className="mx-auto max-w-3xl text-center">
            {header?.label ? <p className="text-xs uppercase tracking-luxe text-gold">{header.label}</p> : null}
            {header?.heading ? (
              <h2 id="about-investment-heading" className="mt-4 font-serif text-[clamp(2rem,3.5vw,2.75rem)] font-light leading-[1.12] text-ink">
                {header.heading}
              </h2>
            ) : null}
          </div>
        )}
        {html ? (
          <div className="rich-text mx-auto mt-10 max-w-[700px] text-base leading-[1.85] text-muted sm:text-[1.05rem] lg:mt-12" dangerouslySetInnerHTML={{ __html: html }} />
        ) : null}
        {paragraphs.length > 0 ? (
          <div className="mx-auto mt-10 max-w-[700px] space-y-6 text-base leading-[1.85] text-muted sm:text-[1.05rem] lg:mt-12">
            {paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
          </div>
        ) : null}
      </Container>
    </section>
  );
}
