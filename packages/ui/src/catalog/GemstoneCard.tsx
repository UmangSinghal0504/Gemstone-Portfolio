import type { ReactElement } from 'react';

import type { GemstoneCardDto, GemstoneDto } from '@gemstone/contracts';

import { CmsImage } from '../media/CmsImage';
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
          className="text-xs uppercase tracking-luxe text-muted hover:text-gold"
        >
          {gemstone.categoryName}
        </a>
      ) : null}
      <a href={href} className="mt-2 block">
        <div className="aspect-square overflow-hidden bg-ink/5">
          <CmsImage
            asset={gemstone.featuredImage}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <div className="mt-4 space-y-1">
          <h3 className="font-serif text-lg font-light text-ink">{gemstone.name}</h3>
          {gemstone.shortDescription ? (
            <p className="line-clamp-2 text-sm text-muted">{gemstone.shortDescription}</p>
          ) : null}
          <p className="text-xs uppercase tracking-luxe text-ink/70">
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
    <div className={cn('px-6 py-12', className)}>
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
          {gemstone.descriptionHtml ? (
            <div
              className="prose prose-neutral mt-10 max-w-none leading-relaxed text-ink/90"
              dangerouslySetInnerHTML={{ __html: gemstone.descriptionHtml }}
            />
          ) : null}
        </div>
      </div>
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
