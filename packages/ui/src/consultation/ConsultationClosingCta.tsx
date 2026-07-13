import type { CSSProperties, ReactElement } from 'react';

import { Container } from '../layout/Container';
import { ButtonLink } from '../primitives/Button';
import { cn } from '../utils/cn';
import type { FinalCtaContent } from '../content/types';

export interface ConsultationClosingCtaProps {
  content: FinalCtaContent;
}

export function ConsultationClosingCta({ content }: ConsultationClosingCtaProps): ReactElement {
  return (
    <section aria-labelledby="consultation-closing-heading" className="bg-ink text-ivory">
      <Container as="div" className="py-16 text-center lg:py-20">
        {content.label ? <p className="text-xs uppercase tracking-luxe text-gold">{content.label}</p> : null}
        <h2
          id="consultation-closing-heading"
          className={cn(
            'mx-auto mt-4 max-w-3xl font-serif text-[clamp(2rem,3.8vw,3rem)] font-light',
            'motion-safe:animate-fade-up motion-reduce:animate-none',
          )}
        >
          {content.heading}
        </h2>
        {content.body ? (
          <p
            className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ivory/75 sm:text-lg motion-safe:animate-fade-up motion-reduce:animate-none"
            style={{ animationDelay: '100ms' } satisfies CSSProperties}
          >
            {content.body}
          </p>
        ) : null}
        {content.buttons.length > 0 ? (
          <div
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row motion-safe:animate-fade-up motion-reduce:animate-none"
            style={{ animationDelay: '180ms' } satisfies CSSProperties}
          >
            {content.buttons.map((button, index) => (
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
