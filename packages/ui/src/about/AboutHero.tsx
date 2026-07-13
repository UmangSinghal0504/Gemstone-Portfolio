import type { CSSProperties, ReactElement } from 'react';

import { CmsImage } from '../media/CmsImage';
import { cn } from '../utils/cn';
import type { HeroContent } from '../content/types';

export interface AboutHeroProps {
  hero: HeroContent;
}

/** Premium About hero — layout in React, content from CMS. */
export function AboutHero({ hero }: AboutHeroProps): ReactElement {
  const { label, heading, subheading, background, overlay = true } = hero;

  return (
    <section aria-labelledby="about-hero-heading" className="relative flex min-h-[clamp(20rem,58vh,60vh)] items-center overflow-hidden bg-ink text-ivory md:min-h-[clamp(22rem,64vh,68vh)] lg:min-h-[clamp(22rem,64vh,72vh)]">
      {background ? (
        <div className="absolute inset-0" aria-hidden>
          <CmsImage asset={background} className="h-full w-full object-cover object-center" priority sizes="100vw" />
        </div>
      ) : null}
      {overlay ? (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/55 to-black/75" aria-hidden />
          <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/30" aria-hidden />
        </>
      ) : null}

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className={cn('mx-auto flex max-w-[700px] flex-col items-center text-center', 'motion-safe:animate-fade-up motion-reduce:animate-none')}>
          {label ? <p className="text-xs uppercase tracking-luxe text-gold">{label}</p> : null}
          {heading ? (
            <h1 id="about-hero-heading" className="mt-4 font-serif text-[clamp(2.35rem,4.25vw,3.85rem)] font-light leading-[1.08] text-balance text-ivory drop-shadow-[0_2px_16px_rgba(0,0,0,0.55)]">
              {heading}
            </h1>
          ) : null}
          {subheading ? (
            <p className="mt-5 max-w-[36rem] text-base leading-[1.7] text-ivory/92 drop-shadow-[0_1px_8px_rgba(0,0,0,0.45)] sm:text-lg md:leading-relaxed" style={{ animationDelay: '120ms' } satisfies CSSProperties}>
              {subheading}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
