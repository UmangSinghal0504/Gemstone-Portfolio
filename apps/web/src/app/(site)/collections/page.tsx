import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { getContentServices } from '../../../lib/cms-services';
import { CollectionGrid, Container } from '@gemstone/ui';

import { buildCollectionListMetadata } from '../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildCollectionListMetadata();
}

/** Public collections index. */
export default async function CollectionsPage(): Promise<ReactElement> {
  const { catalog } = await getContentServices();
  const collections = await catalog.listCollections({ limit: 48 });

  return (
    <Container className="py-12">
      <header className="mb-10 text-center">
        <h1 className="font-serif text-4xl font-light text-ink">Collections</h1>
        <p className="mt-4 text-muted">Curated sets of exceptional gemstones</p>
      </header>
      <CollectionGrid collections={collections} />
    </Container>
  );
}
