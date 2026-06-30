import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { getContentServices } from '../../../lib/cms-services';
import { BlogPostGrid, Container } from '@gemstone/ui';

import { buildJournalListMetadata } from '../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildJournalListMetadata();
}

/** Public journal index — published blog posts only. */
export default async function JournalPage(): Promise<ReactElement> {
  const { editorial } = await getContentServices();
  const posts = await editorial.listBlogPosts({ limit: 24 });

  return (
    <Container className="py-12">
      <header className="mb-10 text-center">
        <h1 className="font-serif text-4xl font-light text-ink">Journal</h1>
        <p className="mt-4 text-muted">Stories, insights, and heritage from our atelier</p>
      </header>
      <BlogPostGrid posts={posts} />
    </Container>
  );
}
