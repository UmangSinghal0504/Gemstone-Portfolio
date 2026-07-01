import type { ReactElement } from 'react';

import type { GemstoneCardDto, GemstoneDto } from '@gemstone/contracts';

import { CmsImage } from '../media/CmsImage';
import { InquiryForm } from '../inquiry/InquiryForm';
import { ButtonLink } from '../primitives/Button';
import { GemstoneMediaGallery } from './GemstoneMediaGallery';
import { GemstoneGrid } from './GemstoneGrid';
import { cn } from '../utils/cn';

export interface GemstoneCardProps {
  gemstone: GemstoneCardDto;
  className?: string;
  hrefBase?: string;
}

/** Catalog listing card — DTO-driven, framework-neutral links. */
export function GemstoneCard({
  gemstone,
  className,
  hrefBase = '/gemstones',
}: GemstoneCardProps): ReactElement {
  const href = `${hrefBase}/${gemstone.slug}`;

  return (
    <article className={cn('group', className)}>
      {gemstone.categoryName && gemstone.categorySlug ? (
        <a
          href={`/gemstones?category=${gemstone.categorySlug}`}
          className="text-xs uppercase tracking-luxe text-muted transition-colors hover:text-gold"
        >
          {gemstone.categoryName}
        </a>
      ) : null}
      <a
        href={href}
        className="mt-3 block rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-ivory"
      >
        <div className="relative aspect-square overflow-hidden rounded bg-cream shadow-sm transition-shadow duration-500 group-hover:shadow-lg">
          <CmsImage
            asset={gemstone.featuredImage}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </div>
        <div className="mt-5 space-y-1.5">
          <h3 className="font-serif text-lg font-light text-ink transition-colors group-hover:text-gold">
            {gemstone.name}
          </h3>
          {gemstone.shortDescription ? (
            <p className="line-clamp-2 text-sm leading-relaxed text-muted">
              {gemstone.shortDescription}
            </p>
          ) : null}
          <p className="pt-1 text-xs uppercase tracking-luxe text-ink/60">
            {gemstone.priceOnRequest ? 'Price on request' : 'Available'}
          </p>
        </div>
      </a>
    </article>
  );
}

export interface GemstoneDetailProps {
  gemstone: Pick<
    GemstoneDto,
    | 'id'
    | 'name'
    | 'slug'
    | 'shortDescription'
    | 'descriptionHtml'
    | 'featuredImage'
    | 'galleryImages'
    | 'video360'
    | 'youtubeVideoUrl'
    | 'categoryName'
    | 'categorySlug'
    | 'priceOnRequest'
    | 'relatedGemstones'
  >;
  className?: string;
}

/** Gemstone detail layout — consumes GemstoneDto-shaped props only. */
export function GemstoneDetail({ gemstone, className }: GemstoneDetailProps): ReactElement {
  return (
    <div className={cn('px-4 py-16 sm:px-6 lg:py-20', className)}>
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2">
        <GemstoneMediaGallery
          featuredImage={gemstone.featuredImage}
          galleryImages={gemstone.galleryImages}
          video360={gemstone.video360}
          youtubeVideoUrl={gemstone.youtubeVideoUrl}
        />
        <div>
          {gemstone.categoryName && gemstone.categorySlug ? (
            <a
              href={`/gemstones?category=${gemstone.categorySlug}`}
              className="text-xs uppercase tracking-luxe text-muted hover:text-gold"
            >
              {gemstone.categoryName}
            </a>
          ) : null}
          <h1 className="mt-2 font-serif text-4xl font-light text-ink">{gemstone.name}</h1>
          {gemstone.shortDescription ? (
            <p className="mt-4 text-lg text-muted">{gemstone.shortDescription}</p>
          ) : null}
          <p className="mt-6 text-xs uppercase tracking-luxe text-ink/70">
            {gemstone.priceOnRequest ? 'Price on request' : 'Available for inquiry'}
          </p>
          <ButtonLink href="#enquire" variant="outline" size="md" className="mt-8">
            Enquire about this gemstone
          </ButtonLink>
          {gemstone.descriptionHtml ? (
            <div
              className="rich-text mt-10 max-w-none"
              dangerouslySetInnerHTML={{ __html: gemstone.descriptionHtml }}
            />
          ) : null}
        </div>
      </div>
      <section id="enquire" className="mx-auto mt-16 max-w-2xl scroll-mt-24 border-t border-line pt-12">
        <InquiryForm
          gemstoneId={gemstone.id}
          subjectLabel={gemstone.name}
          defaultInquiryType="gemstone"
          heading="Enquire about this gemstone"
          description="Share a few details and our team will respond to you personally."
        />
      </section>
      {gemstone.relatedGemstones && gemstone.relatedGemstones.length > 0 ? (
        <GemstoneGrid
          gemstones={gemstone.relatedGemstones}
          heading="Related gemstones"
          className="mt-16 border-t border-line pt-4"
        />
      ) : null}
    </div>
  );
}
