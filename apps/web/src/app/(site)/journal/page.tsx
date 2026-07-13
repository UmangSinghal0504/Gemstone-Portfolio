import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { getContentServices } from '../../../lib/cms-services';
import { BlogPostGrid, Container } from '@gemstone/ui';

import { buildBreadcrumbJsonLd } from '../../../lib/json-ld/builders';
import { JsonLdScript } from '../../../lib/json-ld/JsonLdScript';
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
    <>
      <JsonLdScript
        id="ld-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Journal', path: '/journal' },
        ])}
      />
      <Container className="py-16 lg:py-20">
        <header className="mx-auto mb-14 max-w-2xl text-center">
          <p className="text-xs uppercase tracking-luxe text-gold">Editorial</p>
          <h1 className="mt-4 font-serif text-4xl font-light text-ink sm:text-5xl">Journal</h1>
          <p className="mt-5 text-muted">Stories, insights, and heritage from our atelier</p>
        </header>
        <BlogPostGrid posts={posts} />
      </Container>
    </>
  );
}
