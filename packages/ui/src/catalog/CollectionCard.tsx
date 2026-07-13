import type { ReactElement } from 'react';

import type { CollectionDto } from '@gemstone/contracts';

import { CmsImage } from '../media/CmsImage';
import { cn } from '../utils/cn';

export interface CollectionCardProps {
  collection: CollectionDto;
  className?: string;
  hrefBase?: string;
}

/** Collection listing card — DTO-driven. */
export function CollectionCard({
  collection,
  className,
  hrefBase = '/collections',
}: CollectionCardProps): ReactElement {
  const href = `${hrefBase}/${collection.slug}`;

  return (
    <article className={cn('group', className)}>
      <a
        href={href}
        className="block rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-ivory"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded bg-cream shadow-sm transition-shadow duration-500 group-hover:shadow-lg">
          {collection.coverImage ? (
            <CmsImage
              asset={collection.coverImage}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-cream text-sm uppercase tracking-luxe text-muted">
              Collection
            </div>
          )}
        </div>
        <div className="mt-5 space-y-1.5">
          <h3 className="font-serif text-xl font-light text-ink transition-colors group-hover:text-gold">
            {collection.name}
          </h3>
          {collection.subtitle ? (
            <p className="line-clamp-2 text-sm leading-relaxed text-muted">{collection.subtitle}</p>
          ) : null}
        </div>
      </a>
    </article>
  );
}
