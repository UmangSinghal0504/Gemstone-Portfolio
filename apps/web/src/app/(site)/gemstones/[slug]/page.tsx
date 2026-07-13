import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactElement } from 'react';

import { GemstoneDetail } from '@gemstone/ui';

import { getContentServices } from '../../../../lib/cms-services';
import { buildBreadcrumbJsonLd, buildProductJsonLd } from '../../../../lib/json-ld/builders';
import { JsonLdScript } from '../../../../lib/json-ld/JsonLdScript';
import { buildGemstoneDetailMetadata } from '../../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return buildGemstoneDetailMetadata(slug);
}

/** Luxury gemstone detail — React composition with CMS content via CatalogService. */
export default async function GemstoneDetailPageRoute({ params }: PageProps): Promise<ReactElement> {
  const { slug } = await params;
  const { catalog } = await getContentServices();
  const gemstone = await catalog.getGemstoneBySlug(slug);

  if (!gemstone) notFound();

  return (
    <>
      <JsonLdScript id="ld-product" data={buildProductJsonLd(gemstone)} />
      <JsonLdScript
        id="ld-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Gemstones', path: '/gemstones' },
          ...(gemstone.categoryName && gemstone.categorySlug
            ? [
                {
                  name: gemstone.categoryName,
                  path: `/gemstones?category=${gemstone.categorySlug}`,
                },
              ]
            : []),
          { name: gemstone.name, path: `/gemstones/${gemstone.slug}` },
        ])}
      />
      <GemstoneDetail gemstone={gemstone} />
    </>
  );
}
