import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { getContentServices } from '../../../lib/cms-services';
import { Container, GemstoneGrid } from '@gemstone/ui';

import { buildBreadcrumbJsonLd } from '../../../lib/json-ld/builders';
import { JsonLdScript } from '../../../lib/json-ld/JsonLdScript';
import { buildGemstoneListMetadata } from '../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ category?: string }>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const { category } = await searchParams;
  return buildGemstoneListMetadata(category);
}

/** Public gemstone catalog — optional category filter via ?category=slug. */
export default async function GemstonesPage({ searchParams }: PageProps): Promise<ReactElement> {
  const { category } = await searchParams;
  const { catalog } = await getContentServices();
  const [gemstones, categoryDto] = await Promise.all([
    catalog.listGemstones({ categorySlug: category, limit: 48 }),
    category ? catalog.getCategoryBySlug(category) : Promise.resolve(null),
  ]);

  const heading = categoryDto?.name ?? 'Gemstones';
  const breadcrumbItems = [
    { name: 'Home', path: '/' },
    { name: 'Gemstones', path: '/gemstones' },
    ...(categoryDto
      ? [{ name: categoryDto.name, path: `/gemstones?category=${categoryDto.slug}` }]
      : []),
  ];

  return (
    <>
      <JsonLdScript id="ld-breadcrumb" data={buildBreadcrumbJsonLd(breadcrumbItems)} />
      <Container className="py-16 lg:py-20">
        <header className="mx-auto mb-14 max-w-2xl text-center">
          <p className="text-xs uppercase tracking-luxe text-gold">The Collection</p>
          <h1 className="mt-4 font-serif text-4xl font-light text-ink sm:text-5xl">{heading}</h1>
          <p className="mt-5 text-muted">
            {category
              ? 'Gemstones in this category'
              : 'A curated selection of exceptional stones'}
          </p>
          {category ? (
            <a
              href="/gemstones"
              className="mt-5 inline-block text-xs uppercase tracking-luxe text-gold transition-colors hover:text-ink"
            >
              View all gemstones
            </a>
          ) : null}
        </header>
        <GemstoneGrid gemstones={gemstones} />
      </Container>
    </>
  );
}
