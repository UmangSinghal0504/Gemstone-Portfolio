import type { CSSProperties, ReactElement } from 'react';

import { CmsImage } from '../media/CmsImage';
import { Container } from '../layout/Container';
import { cn } from '../utils/cn';
import type { TrustStripContent } from '../content/types';

export interface TrustStripProps {
  content: TrustStripContent;
}

type TrustItem = TrustStripContent['items'][number];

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

function IconGem(): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.25">
      <path d="M4 9l4-5h8l4 5-8 11L4 9z" strokeLinejoin="round" />
      <path d="M4 9h16M8 4l4 16 4-16" strokeLinejoin="round" />
    </svg>
  );
}

function IconConsultation(): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.25">
      <circle cx="12" cy="8" r="3.5" />
      <path d="M6 20v-1.5a4 4 0 014-4h4a4 4 0 014 4V20" strokeLinecap="round" />
      <path d="M18 6l1.5 1.5M20 10h2" strokeLinecap="round" />
    </svg>
  );
}

function IconSecure(): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.25">
      <path d="M12 3l7 3v6c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6l7-3z" strokeLinejoin="round" />
      <path d="M9.5 12l1.8 1.8 3.7-3.6" strokeLinecap="round" strokeLinejoin="round" />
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

const DEFAULT_ICONS = [IconCertificate, IconGlobe, IconGem, IconConsultation, IconSecure, IconHeritage];

function TrustIcon({ item, index }: { item: TrustItem; index: number }): ReactElement {
  if (item.icon) {
    return <CmsImage asset={item.icon} className="h-7 w-7 object-contain" sizes="28px" />;
  }
  const Icon = DEFAULT_ICONS[index % DEFAULT_ICONS.length] ?? IconCertificate;
  return <Icon />;
}

/** Premium trust strip — layout in React, content from CMS. */
export function TrustStrip({ content }: TrustStripProps): ReactElement | null {
  if (content.items.length === 0) return null;

  return (
    <section aria-label="Why collectors trust us" className="border-y border-line/80 bg-cream/60">
      <Container as="div" className="py-14 sm:py-16 lg:py-20">
        <ul className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 md:gap-x-8 md:gap-y-12 lg:grid-cols-6 lg:gap-x-6 lg:gap-y-0">
          {content.items.map((item, index) => (
            <li
              key={`${item.title}-${index}`}
              className={cn(
                'group relative flex flex-col items-center text-center md:items-start md:text-left lg:items-center lg:text-center',
                'motion-safe:animate-fade-up motion-reduce:animate-none',
              )}
              style={{ animationDelay: `${index * 80}ms` } satisfies CSSProperties}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'mb-4 inline-flex items-center justify-center rounded-full border border-gold/25 bg-ivory p-3 text-gold shadow-sm',
                  'motion-safe:transition-all motion-safe:duration-300 motion-reduce:transition-none',
                  'group-hover:border-gold/60 group-hover:bg-gold/5 group-hover:text-gold-light group-hover:shadow-md',
                  'motion-safe:group-hover:-translate-y-0.5 motion-reduce:group-hover:translate-y-0',
                )}
              >
                <TrustIcon item={item} index={index} />
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  'mb-3 h-px w-8 bg-gold/40',
                  'motion-safe:transition-all motion-safe:duration-300 motion-reduce:transition-none',
                  'group-hover:w-12 group-hover:bg-gold',
                )}
              />
              <h3 className="font-serif text-base font-light leading-snug text-ink sm:text-[1.05rem]">{item.title}</h3>
              {item.description ? (
                <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">{item.description}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
