import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactElement } from 'react';

import { getContentServices } from '../../../../lib/cms-services';
import { Container, GemstoneDetail } from '@gemstone/ui';

import { buildGemstoneDetailMetadata } from '../../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return buildGemstoneDetailMetadata(slug);
}

/** Gemstone detail page with related gemstones from the same category. */
export default async function GemstoneDetailPage({ params }: PageProps): Promise<ReactElement> {
  const { slug } = await params;
  const { catalog } = await getContentServices();
  const gemstone = await catalog.getGemstoneBySlug(slug);

  if (!gemstone) notFound();

  return (
    <Container>
      <GemstoneDetail gemstone={gemstone} />
    </Container>
  );
}
