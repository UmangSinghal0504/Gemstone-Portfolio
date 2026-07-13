import type { ReactElement } from 'react';

import { Container } from '../layout/Container';
import type { ContactIntroContent } from '../content/types';

export interface ContactIntroductionProps {
  content: ContactIntroContent;
}

/** Premium Contact introduction — layout in React, content from CMS. */
export function ContactIntroduction({ content }: ContactIntroductionProps): ReactElement | null {
  const { heading, body, html } = content;
  if (!heading && !body && !html) return null;

  return (
    <section aria-labelledby="contact-intro-heading" className="bg-ivory">
      <Container as="div" className="py-16 lg:py-20">
        <div className="mx-auto max-w-3xl text-center">
          {heading ? (
            <h2 id="contact-intro-heading" className="font-serif text-[clamp(1.75rem,3vw,2.25rem)] font-light leading-[1.15] text-ink">
              {heading}
            </h2>
          ) : null}
          {body ? <p className="mt-6 text-base leading-[1.85] text-muted sm:text-lg">{body}</p> : null}
          {html ? (
            <div className="rich-text mx-auto mt-6 max-w-3xl text-base leading-[1.85] text-muted sm:text-lg" dangerouslySetInnerHTML={{ __html: html }} />
          ) : null}
        </div>
      </Container>
    </section>
  );
}
