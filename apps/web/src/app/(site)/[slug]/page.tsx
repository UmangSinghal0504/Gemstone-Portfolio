import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactElement } from 'react';

import { PageRenderer } from '@gemstone/ui';

import { getCachedPageBySlug } from '../../../lib/cached-services';
import { isReservedSiteSegment } from '../../../lib/reserved-segments';
import { buildPageMetadataForSlug } from '../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  if (isReservedSiteSegment(slug)) {
    return {};
  }
  return buildPageMetadataForSlug(slug);
}

/** Catch-all CMS pages by slug (excludes reserved route segments). */
export default async function CmsPage({ params }: PageProps): Promise<ReactElement> {
  const { slug } = await params;

  if (isReservedSiteSegment(slug)) notFound();

  const page = await getCachedPageBySlug(slug);

  if (!page) notFound();

  return <PageRenderer page={page} />;
}
