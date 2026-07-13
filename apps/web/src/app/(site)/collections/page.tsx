import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { getContentServices } from '../../../lib/cms-services';
import { CollectionGrid, Container } from '@gemstone/ui';

import { buildBreadcrumbJsonLd } from '../../../lib/json-ld/builders';
import { JsonLdScript } from '../../../lib/json-ld/JsonLdScript';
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
    <>
      <JsonLdScript
        id="ld-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Collections', path: '/collections' },
        ])}
      />
      <Container className="py-16 lg:py-20">
        <header className="mx-auto mb-14 max-w-2xl text-center">
          <p className="text-xs uppercase tracking-luxe text-gold">Our House</p>
          <h1 className="mt-4 font-serif text-4xl font-light text-ink sm:text-5xl">Collections</h1>
          <p className="mt-5 text-muted">Curated sets of exceptional gemstones</p>
        </header>
        <CollectionGrid collections={collections} />
      </Container>
    </>
  );
}
