import type { ReactElement } from 'react';

import type { CollectionDto } from '@gemstone/contracts';

import { CollectionCard } from './CollectionCard';
import { cn } from '../utils/cn';

export interface CollectionGridProps {
  collections: CollectionDto[];
  className?: string;
  heading?: string;
}

export function CollectionGrid({
  collections,
  className,
  heading,
}: CollectionGridProps): ReactElement {
  if (collections.length === 0) {
    return (
      <section className={cn('px-6 py-12 text-center', className)}>
        {heading ? <h2 className="font-serif text-2xl font-light">{heading}</h2> : null}
        <p className="mt-4 text-muted">No collections to display.</p>
      </section>
    );
  }

  return (
    <section className={cn('px-6 py-12', className)}>
      {heading ? (
        <h2 className="mb-10 text-center font-serif text-2xl font-light text-ink">{heading}</h2>
      ) : null}
      <div className="mx-auto grid max-w-6xl gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((collection) => (
          <CollectionCard key={collection.id} collection={collection} />
        ))}
      </div>
    </section>
  );
}
