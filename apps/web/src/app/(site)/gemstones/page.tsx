import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { getContentServices } from '../../../lib/cms-services';
import { Container, GemstoneGrid } from '@gemstone/ui';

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

  return (
    <Container className="py-12">
      <header className="mb-10 text-center">
        <h1 className="font-serif text-4xl font-light text-ink">{heading}</h1>
        <p className="mt-4 text-muted">
          {category
            ? 'Gemstones in this category'
            : 'A curated selection of exceptional stones'}
        </p>
        {category ? (
          <a href="/gemstones" className="mt-4 inline-block text-xs uppercase tracking-luxe text-gold">
            View all gemstones
          </a>
        ) : null}
      </header>
      <GemstoneGrid gemstones={gemstones} />
    </Container>
  );
}
