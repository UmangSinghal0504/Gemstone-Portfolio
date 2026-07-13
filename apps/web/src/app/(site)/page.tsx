import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactElement } from 'react';

import { HomePageView } from '@gemstone/ui';

import { getCachedHomePage } from '../../lib/cached-services';
import { getContentServices } from '../../lib/cms-services';
import { mapHomePageContent } from '../../lib/page-content/home-page-content';
import { buildHomeMetadata } from '../../lib/site-metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildHomeMetadata();
}

/** Premium homepage — React composition with CMS content mapped at the route boundary. */
export default async function HomePage(): Promise<ReactElement> {
  const page = await getCachedHomePage();

  if (!page) notFound();

  const { editorial } = await getContentServices();
  const posts = await editorial.listBlogPosts({ limit: 3 });
  const content = mapHomePageContent(page.layout);

  return <HomePageView content={content} journalPosts={posts} />;
}
