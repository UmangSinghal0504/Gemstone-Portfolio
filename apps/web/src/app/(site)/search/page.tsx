import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { SearchPageClient } from '../../../components/SearchPageClient';
import { getContentServices } from '../../../lib/cms-services';
import { buildSearchMetadata } from '../../../lib/site-metadata';
import { parseSearchQuery } from '@gemstone/ui';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  return buildSearchMetadata(await searchParams);
}

/** Luxury catalog search — URL-driven filters with CMS-backed discovery data. */
export default async function SearchPage({ searchParams }: PageProps): Promise<ReactElement> {
  const params = await searchParams;
  const query = parseSearchQuery(params);
  const { search } = await getContentServices();
  const [result, suggestions] = await Promise.all([
    search.searchGemstones(query),
    query.q ? search.suggest(query.q, 8) : Promise.resolve([]),
  ]);

  return <SearchPageClient result={result} suggestions={suggestions} />;
}
