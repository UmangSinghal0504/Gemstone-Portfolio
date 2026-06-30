import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactElement } from 'react';

import { getContentServices } from '../../../../lib/cms-services';
import { BlogPostDetail, Container } from '@gemstone/ui';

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
    <Container>
      <BlogPostDetail post={post} />
    </Container>
  );
}
