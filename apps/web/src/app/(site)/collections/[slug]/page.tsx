import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactElement } from 'react';

import { getContentServices } from '../../../../lib/cms-services';
import { CollectionDetailView, Container } from '@gemstone/ui';

import { buildBreadcrumbJsonLd, buildCollectionPageJsonLd } from '../../../../lib/json-ld/builders';
import { JsonLdScript } from '../../../../lib/json-ld/JsonLdScript';
import { buildCollectionDetailMetadata } from '../../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return buildCollectionDetailMetadata(slug);
}

/** Collection detail page with nested gemstone cards. */
export default async function CollectionDetailPage({ params }: PageProps): Promise<ReactElement> {
  const { slug } = await params;
  const { catalog } = await getContentServices();
  const collection = await catalog.getCollectionDetailBySlug(slug);

  if (!collection) notFound();

  return (
    <>
      <JsonLdScript id="ld-collection" data={buildCollectionPageJsonLd(collection)} />
      <JsonLdScript
        id="ld-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Collections', path: '/collections' },
          { name: collection.name, path: `/collections/${collection.slug}` },
        ])}
      />
      <Container>
        <CollectionDetailView collection={collection} />
      </Container>
    </>
  );
}
