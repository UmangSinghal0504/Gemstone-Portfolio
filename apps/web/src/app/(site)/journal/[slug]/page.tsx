import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactElement } from 'react';

import { getContentServices } from '../../../../lib/cms-services';
import { BlogPostDetail, Container } from '@gemstone/ui';

import { buildArticleJsonLd, buildBreadcrumbJsonLd } from '../../../../lib/json-ld/builders';
import { JsonLdScript } from '../../../../lib/json-ld/JsonLdScript';
import { buildBlogPostMetadata } from '../../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return buildBlogPostMetadata(slug);
}

/** Blog post detail with Lexical content rendered as HTML. */
export default async function JournalPostPage({ params }: PageProps): Promise<ReactElement> {
  const { slug } = await params;
  const { editorial } = await getContentServices();
  const post = await editorial.getBlogPostBySlug(slug);

  if (!post) notFound();

  return (
    <>
      <JsonLdScript id="ld-article" data={buildArticleJsonLd(post)} />
      <JsonLdScript
        id="ld-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Journal', path: '/journal' },
          { name: post.title, path: `/journal/${post.slug}` },
        ])}
      />
      <Container>
        <BlogPostDetail post={post} />
      </Container>
    </>
  );
}
