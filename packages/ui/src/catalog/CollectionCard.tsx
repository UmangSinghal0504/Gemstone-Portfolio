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
      <a href={href} className="block">
        <div className="aspect-[4/3] overflow-hidden bg-ink/5">
          {collection.coverImage ? (
            <CmsImage
              asset={collection.coverImage}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-ink/10 text-sm uppercase tracking-luxe text-muted">
              Collection
            </div>
          )}
        </div>
        <div className="mt-4 space-y-1">
          <h3 className="font-serif text-xl font-light text-ink">{collection.name}</h3>
          {collection.subtitle ? (
            <p className="line-clamp-2 text-sm text-muted">{collection.subtitle}</p>
          ) : null}
        </div>
      </a>
    </article>
  );
}
