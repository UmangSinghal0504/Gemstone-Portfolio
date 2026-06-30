import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactElement } from 'react';

import { PageRenderer } from '@gemstone/ui';

import { getCachedHomePage } from '../../lib/cached-services';
import { buildHomeMetadata } from '../../lib/site-metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildHomeMetadata();
}

/** Home page — renders the published CMS page with slug `home`. */
export default async function HomePage(): Promise<ReactElement> {
  const page = await getCachedHomePage();

  if (!page) notFound();

  return <PageRenderer page={page} />;
}
