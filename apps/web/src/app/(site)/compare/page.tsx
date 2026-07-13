import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import type { GemstoneDto } from '@gemstone/contracts';
import { ComparePageClient, parseCompareSlugs } from '@gemstone/ui';

import { getContentServices } from '../../../lib/cms-services';
import { buildCompareMetadata } from '../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ g?: string | string[] }>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const slugs = parseCompareSlugs(params.g);
  return buildCompareMetadata(slugs.length);
}

/** Luxury gemstone comparison — CMS data via CatalogService; React owns the matrix UX. */
export default async function ComparePage({ searchParams }: PageProps): Promise<ReactElement> {
  const params = await searchParams;
  const slugs = parseCompareSlugs(params.g);
  const urlSlugs = Array.isArray(params.g) ? params.g.join(',') : (params.g ?? '');

  let gemstones: GemstoneDto[] = [];
  if (slugs.length > 0) {
    const { catalog } = await getContentServices();
    const results = await Promise.all(slugs.map((slug) => catalog.getGemstoneBySlug(slug)));
    gemstones = results.filter((gemstone): gemstone is GemstoneDto => gemstone != null);
  }

  return <ComparePageClient gemstones={gemstones} urlSlugs={urlSlugs} />;
}
