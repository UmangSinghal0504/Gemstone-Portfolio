import type { ReactElement } from 'react';

import type { GemstoneCardDto, GemstoneDto } from '@gemstone/contracts';

import { CmsImage } from '../media/CmsImage';
import { cn } from '../utils/cn';
import { CompareToggle } from '../compare/CompareToggle';
import { GemstoneDetailCompareActions } from '../compare/GemstoneDetailCompareActions';
import { WishlistToggle } from '../wishlist/WishlistToggle';
import { GemstoneDetailPage } from './GemstoneDetailPage';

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
      <div className="mt-3">
        <div className="relative">
          <a
            href={href}
            className="block rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-ivory"
          >
            <div className="relative aspect-square overflow-hidden rounded bg-cream shadow-sm transition-shadow duration-500 group-hover:shadow-lg">
              <CmsImage
                asset={gemstone.featuredImage}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            </div>
          </a>
          <div className="absolute right-3 top-3 z-10">
            <WishlistToggle gemstone={gemstone} />
          </div>
        </div>
        <a
          href={href}
          className="mt-5 block space-y-1.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-ivory"
        >
          <h3 className="font-serif text-lg font-light text-ink transition-colors group-hover:text-gold">
            {gemstone.name}
          </h3>
          {gemstone.shortDescription ? (
            <p className="line-clamp-2 text-sm leading-relaxed text-muted">{gemstone.shortDescription}</p>
          ) : null}
          <p className="pt-1 text-xs uppercase tracking-luxe text-ink/60">
            {gemstone.priceOnRequest ? 'Price on request' : 'Available'}
          </p>
        </a>
      </div>
      <CompareToggle gemstone={gemstone} />
    </article>
  );
}

export interface GemstoneDetailProps {
  gemstone: GemstoneDto;
  className?: string;
}

/** Luxury gemstone detail — fixed React composition with CMS-driven content. */
export function GemstoneDetail({ gemstone, className }: GemstoneDetailProps): ReactElement {
  return (
    <>
      <GemstoneDetailCompareActions gemstone={gemstone} />
      <GemstoneDetailPage gemstone={gemstone} className={className} />
    </>
  );
}
