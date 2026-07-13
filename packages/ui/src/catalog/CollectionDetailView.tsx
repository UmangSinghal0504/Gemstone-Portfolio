import type { ReactElement } from 'react';

import type { CollectionDetailDto } from '@gemstone/contracts';

import { CmsImage } from '../media/CmsImage';
import { GemstoneGrid } from './GemstoneGrid';
import { cn } from '../utils/cn';

export interface CollectionDetailViewProps {
  collection: CollectionDetailDto;
  className?: string;
}

/** Collection detail layout — consumes CollectionDetailDto only. */
export function CollectionDetailView({
  collection,
  className,
}: CollectionDetailViewProps): ReactElement {
  return (
    <div className={cn('px-4 py-16 sm:px-6 lg:py-20', className)}>
      <header className="mx-auto max-w-4xl text-center">
        {collection.coverImage ? (
          <div className="mx-auto mb-10 aspect-[21/9] max-w-5xl overflow-hidden bg-ink/5">
            <CmsImage
              asset={collection.coverImage}
              className="h-full w-full object-cover"
              priority
              sizes="100vw"
            />
          </div>
        ) : null}
        <h1 className="font-serif text-4xl font-light text-ink">{collection.name}</h1>
        {collection.subtitle ? (
          <p className="mt-4 text-lg text-muted">{collection.subtitle}</p>
        ) : null}
      </header>
      <GemstoneGrid
        gemstones={collection.gemstones}
        heading="In this collection"
        className="mt-8"
      />
    </div>
  );
}
