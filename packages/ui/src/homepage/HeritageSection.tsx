import type { CSSProperties, ReactElement } from 'react';

import { Container } from '../layout/Container';
import { CmsImage } from '../media/CmsImage';
import { ButtonLink } from '../primitives/Button';
import { cn } from '../utils/cn';
import type { HeritageContent } from '../content/types';

export interface HeritageSectionProps {
  content: HeritageContent;
}

/** Premium heritage section — layout in React, content from CMS. */
export function HeritageSection({ content }: HeritageSectionProps): ReactElement | null {
  const { label, heading, intro, paragraphs, image, cta } = content;
  if (!heading && paragraphs.length === 0 && !image) return null;

  return (
    <section aria-labelledby="heritage-heading" className="bg-ivory">
      <Container as="div" className="py-16 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.45fr)_minmax(0,0.55fr)] lg:gap-16 xl:gap-20">
          {image ? (
            <figure className={cn('mx-auto w-full max-w-md lg:max-w-none', 'motion-safe:animate-fade-up motion-reduce:animate-none')}>
              <div className="overflow-hidden border border-line bg-cream shadow-md">
                <CmsImage asset={image} className="aspect-[4/5] w-full object-cover object-center" sizes="(max-width: 1024px) min(100vw, 28rem), 45vw" />
              </div>
            </figure>
          ) : null}

          <div className="flex flex-col justify-center">
            {label ? (
              <p className={cn('text-xs uppercase tracking-luxe text-gold', 'motion-safe:animate-fade-up motion-reduce:animate-none')} style={{ animationDelay: '80ms' } satisfies CSSProperties}>
                {label}
              </p>
            ) : null}
            {heading ? (
              <h2
                id="heritage-heading"
                className={cn('mt-4 font-serif text-[clamp(2rem,3.6vw,2.75rem)] font-light leading-[1.12] text-ink', 'motion-safe:animate-fade-up motion-reduce:animate-none')}
                style={{ animationDelay: '140ms' } satisfies CSSProperties}
              >
                {heading}
              </h2>
            ) : null}
            {intro ? (
              <p className={cn('mt-5 max-w-[700px] font-serif text-lg font-light leading-relaxed text-ink/85 sm:text-xl', 'motion-safe:animate-fade-up motion-reduce:animate-none')} style={{ animationDelay: '200ms' } satisfies CSSProperties}>
                {intro}
              </p>
            ) : null}
            {paragraphs.length > 0 ? (
              <div className={cn('mt-8 max-w-[700px] space-y-5 text-base leading-[1.8] text-muted sm:text-[1.05rem]', 'motion-safe:animate-fade-up motion-reduce:animate-none')} style={{ animationDelay: '260ms' } satisfies CSSProperties}>
                {paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
              </div>
            ) : null}
            {cta ? (
              <div className={cn('mt-10', 'motion-safe:animate-fade-up motion-reduce:animate-none')} style={{ animationDelay: '340ms' } satisfies CSSProperties}>
                <ButtonLink href={cta.href} variant={cta.variant ?? 'outline'} size="lg" className="min-w-[14rem]">
                  {cta.label}
                </ButtonLink>
              </div>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
