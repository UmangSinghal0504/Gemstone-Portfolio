import type { CSSProperties, ReactElement } from 'react';

import { CmsImage } from '../media/CmsImage';
import { Container } from '../layout/Container';
import { cn } from '../utils/cn';
import type { WhyChooseUsContent } from '../content/types';

export interface WhyChooseUsProps {
  content: WhyChooseUsContent;
}

function IconQuality(): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.25">
      <path d="M12 3l2.4 4.8 5.3.8-3.8 3.7.9 5.3L12 15.8 7.2 17.6l.9-5.3L4.3 8.6l5.3-.8L12 3z" strokeLinejoin="round" />
    </svg>
  );
}

function IconCertificate(): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.25">
      <path d="M12 2l2.2 1.1 2.4-.2 1.1 2.2 2.2 1.1-.2 2.4 1.1 2.2-2.2 1.1-.2 2.4-2.4 1.1L12 18.8l-2.2-1.1-2.4.2-1.1-2.2-2.2-1.1.2-2.4L3.2 12l2.2-1.1.2-2.4 2.4-1.1L12 2z" strokeLinejoin="round" />
      <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconGlobe(): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.25">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.8 3.8 6.2 3.8 9s-1.3 6.2-3.8 9M12 3c-2.5 2.8-3.8 6.2-3.8 9s1.3 6.2 3.8 9" />
    </svg>
  );
}

function IconHeritage(): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.25">
      <path d="M4 20h16M6 20V10l6-4 6 4v10" strokeLinejoin="round" />
      <path d="M10 20v-5h4v5M12 6v3" strokeLinecap="round" />
    </svg>
  );
}

const DEFAULT_ICONS = [IconQuality, IconCertificate, IconGlobe, IconHeritage];

/** Premium differentiators section — layout in React, content from CMS. */
export function WhyChooseUs({ content }: WhyChooseUsProps): ReactElement | null {
  const { header, features } = content;
  if (features.length === 0 && !header.heading) return null;

  return (
    <section aria-labelledby="why-choose-us-heading" className="bg-cream">
      <Container as="div" className="py-16 lg:py-24">
        <header className="mx-auto max-w-2xl text-center">
          {header.label ? <p className="text-xs uppercase tracking-luxe text-gold">{header.label}</p> : null}
          {header.heading ? (
            <h2 id="why-choose-us-heading" className="mt-4 font-serif text-[clamp(2rem,3.5vw,2.75rem)] font-light leading-[1.12] text-ink">
              {header.heading}
            </h2>
          ) : null}
          {header.intro ? <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">{header.intro}</p> : null}
        </header>

        <ul className="mt-14 grid gap-8 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-6">
          {features.map((feature, index) => {
            const Icon = DEFAULT_ICONS[index % DEFAULT_ICONS.length] ?? IconQuality;
            return (
              <li
                key={`${feature.title}-${index}`}
                className={cn(
                  'group rounded-sm border border-line/80 bg-ivory p-8 shadow-sm',
                  'motion-safe:animate-fade-up motion-reduce:animate-none',
                  'motion-safe:transition-shadow motion-safe:duration-300 motion-reduce:transition-none',
                  'motion-safe:hover:shadow-md motion-reduce:hover:shadow-sm',
                )}
                style={{ animationDelay: `${index * 90}ms` } satisfies CSSProperties}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'mb-5 inline-flex items-center justify-center rounded-full border border-gold/25 p-3 text-gold',
                    'motion-safe:transition-colors motion-safe:duration-300 motion-reduce:transition-none',
                    'group-hover:border-gold/60 group-hover:bg-gold/5 group-hover:text-gold-light',
                  )}
                >
                  {feature.icon ? (
                    <CmsImage asset={feature.icon} className="h-7 w-7 object-contain" sizes="28px" />
                  ) : (
                    <Icon />
                  )}
                </span>
                <h3 className="font-serif text-xl font-light text-ink">{feature.title}</h3>
                {feature.description ? <p className="mt-3 text-sm leading-relaxed text-muted">{feature.description}</p> : null}
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
