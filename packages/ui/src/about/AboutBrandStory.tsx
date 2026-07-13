import type { ReactElement } from 'react';

import { Container } from '../layout/Container';
import { CmsImage } from '../media/CmsImage';
import { cn } from '../utils/cn';
import type { SplitEditorialContent } from '../content/types';

export interface AboutBrandStoryProps {
  content: SplitEditorialContent;
}

/** Premium brand story section — layout in React, content from CMS. */
export function AboutBrandStory({ content }: AboutBrandStoryProps): ReactElement | null {
  const { header, paragraphs, image } = content;
  if (!header.heading && paragraphs.length === 0 && !image) return null;

  return (
    <section aria-labelledby="about-brand-story-heading" className="bg-ivory">
      <Container as="div" className="py-16 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.55fr)_minmax(0,0.45fr)] lg:gap-16 xl:gap-20">
          <div className="order-2 lg:order-1">
            {header.label ? <p className="text-xs uppercase tracking-luxe text-gold">{header.label}</p> : null}
            {header.heading ? (
              <h2 id="about-brand-story-heading" className="mt-4 font-serif text-[clamp(2rem,3.6vw,2.75rem)] font-light leading-[1.12] text-ink">
                {header.heading}
              </h2>
            ) : null}
            {header.intro ? <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">{header.intro}</p> : null}
            {paragraphs.length > 0 ? (
              <div className="mt-8 max-w-[700px] space-y-5 text-base leading-[1.8] text-muted sm:text-[1.05rem]">
                {paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 36)}>{paragraph}</p>
                ))}
              </div>
            ) : null}
          </div>

          {image ? (
            <figure className={cn('order-1 mx-auto w-full max-w-md lg:order-2 lg:max-w-none', 'motion-safe:animate-fade-up motion-reduce:animate-none')}>
              <div className="overflow-hidden border border-line bg-cream shadow-md">
                <CmsImage asset={image} className="aspect-[4/5] w-full object-cover object-center" sizes="(max-width: 1024px) min(100vw, 28rem), 42vw" />
              </div>
            </figure>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
