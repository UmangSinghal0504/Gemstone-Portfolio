import type { Metadata } from 'next';

import type { SiteMetadata } from '@gemstone/core';

/** Maps framework-neutral SiteMetadata to Next.js Metadata (apps/web only). */
export function toNextMetadata(meta: SiteMetadata): Metadata {
  const title: Metadata['title'] = meta.titleTemplate
    ? { default: meta.title, template: meta.titleTemplate }
    : meta.title;

  return {
    metadataBase: new URL(meta.siteUrl),
    title,
    description: meta.description,
    openGraph: {
      type: 'website',
      title: meta.title,
      description: meta.description,
      url: meta.siteUrl,
      ...(meta.ogImageUrl ? { images: [{ url: meta.ogImageUrl }] } : {}),
    },
    robots: {
      index: !meta.noIndex,
      follow: !meta.noIndex,
    },
  };
}

export function getPublicSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
}
