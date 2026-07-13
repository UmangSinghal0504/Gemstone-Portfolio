import type { CSSProperties, ReactElement } from 'react';

import { Container } from '../layout/Container';
import { ButtonLink } from '../primitives/Button';
import { cn } from '../utils/cn';
import type { FinalCtaContent } from '../content/types';

export interface HomepageFinalCtaProps {
  content: FinalCtaContent;
}

/** Premium homepage closing CTA — layout in React, content from CMS. */
export function HomepageFinalCta({ content }: HomepageFinalCtaProps): ReactElement | null {
  const { label, heading, body, buttons } = content;
  if (!heading && buttons.length === 0) return null;

  return (
    <section aria-labelledby="homepage-final-cta-heading" className="bg-ink text-ivory">
      <Container as="div" className="py-16 text-center lg:py-24">
        {label ? <p className="text-xs uppercase tracking-luxe text-gold">{label}</p> : null}
        {heading ? (
          <h2
            id="homepage-final-cta-heading"
            className={cn(
              'mx-auto mt-4 max-w-3xl font-serif text-[clamp(2rem,3.8vw,3rem)] font-light leading-[1.12] text-ivory',
              'motion-safe:animate-fade-up motion-reduce:animate-none',
            )}
          >
            {heading}
          </h2>
        ) : null}
        {body ? (
          <p
            className={cn(
              'mx-auto mt-6 max-w-xl text-base leading-relaxed text-ivory/75 sm:text-lg',
              'motion-safe:animate-fade-up motion-reduce:animate-none',
            )}
            style={{ animationDelay: '100ms' } satisfies CSSProperties}
          >
            {body}
          </p>
        ) : null}
        {buttons.length > 0 ? (
          <div
            className={cn(
              'mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-5',
              'motion-safe:animate-fade-up motion-reduce:animate-none',
            )}
            style={{ animationDelay: '180ms' } satisfies CSSProperties}
          >
            {buttons.map((button, index) => (
              <ButtonLink
                key={`${button.label}-${index}`}
                href={button.href}
                variant={button.variant ?? (index === 0 ? 'secondary' : 'outline')}
                size="lg"
                className={cn(
                  'min-w-[14rem] focus-visible:ring-offset-ink',
                  button.variant === 'outline' &&
                    'border-ivory/50 text-ivory hover:border-gold hover:bg-gold/10 hover:text-ivory',
                )}
              >
                {button.label}
              </ButtonLink>
            ))}
          </div>
        ) : null}
      </Container>
    </section>
  );
}
