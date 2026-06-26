import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactElement } from 'react';

import { getServices } from '@gemstone/runtime';
import { PageRenderer } from '@gemstone/ui';

import { buildHomeMetadata } from '../../lib/site-metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildHomeMetadata();
}

/** Home page — renders the published CMS page with slug `home`. */
export default async function HomePage(): Promise<ReactElement> {
  const { pages } = getServices();
  const page = await pages.getHomePage();

  if (!page) notFound();

  return <PageRenderer page={page} />;
}
