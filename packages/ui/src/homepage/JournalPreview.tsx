import type { ReactElement } from 'react';

import type { BlogPostCardDto } from '@gemstone/contracts';

import { BlogPostCard } from '../editorial/BlogPostCard';
import type { CtaButton, SectionHeader } from '../content/types';
import { Container } from '../layout/Container';
import { ButtonLink } from '../primitives/Button';

export interface JournalPreviewProps {
  posts: BlogPostCardDto[];
  header?: SectionHeader;
  cta?: CtaButton;
}

/** Homepage journal preview — reuses BlogPostCard. */
export function JournalPreview({ posts, header, cta }: JournalPreviewProps): ReactElement | null {
  if (posts.length === 0) return null;

  const label = header?.label ?? 'From the Journal';
  const title = header?.heading ?? 'Stories & Insights';
  const intro =
    header?.intro ??
    'Editorial reflections on gemstones, craftsmanship, and the quiet art of collecting.';
  const button = cta ?? { label: 'Read Journal', href: '/journal', variant: 'outline' as const };

  return (
    <section aria-labelledby="journal-preview-heading" className="bg-ivory">
      <Container as="div" className="py-16 lg:py-24">
        <header className="mx-auto max-w-2xl text-center">
          {label ? <p className="text-xs uppercase tracking-luxe text-gold">{label}</p> : null}
          <h2
            id="journal-preview-heading"
            className="mt-4 font-serif text-[clamp(2rem,3.5vw,2.75rem)] font-light leading-[1.12] text-ink"
          >
            {title}
          </h2>
          {intro ? <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">{intro}</p> : null}
        </header>

        <div className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {posts.slice(0, 3).map((post) => (
            <BlogPostCard key={post.id} post={post} />
          ))}
        </div>

        <div className="mt-14 text-center lg:mt-16">
          <ButtonLink href={button.href} variant={button.variant ?? 'outline'} size="lg" className="min-w-[14rem]">
            {button.label}
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
