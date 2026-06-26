import type { Metadata } from 'next';

import type { SiteMetadata } from '@gemstone/core';
import { getServices } from '@gemstone/runtime';

/** Maps framework-neutral SiteMetadata to Next.js Metadata (apps/web only). */
export function toNextMetadata(meta: SiteMetadata): Metadata {
  const title: Metadata['title'] = meta.titleTemplate
    ? { default: meta.title, template: meta.titleTemplate }
    : meta.title;

  const canonical = meta.canonicalUrl ?? meta.siteUrl;

  return {
    metadataBase: new URL(meta.siteUrl),
    title,
    description: meta.description,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      title: meta.title,
      description: meta.description,
      url: canonical,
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

export async function buildPageMetadataForSlug(slug: string): Promise<Metadata> {
  const { pages, site, seo } = getServices();
  const siteUrl = getPublicSiteUrl();
  const [page, settings] = await Promise.all([
    pages.getPublishedBySlug(slug),
    site.getSiteSettings(),
  ]);

  if (page) {
    return toNextMetadata(seo.buildPageMetadata(page, settings, siteUrl));
  }

  return toNextMetadata(seo.buildDefaultSiteMetadata(settings, siteUrl));
}

export async function buildHomeMetadata(): Promise<Metadata> {
  const { pages, site, seo } = getServices();
  const siteUrl = getPublicSiteUrl();
  const [page, settings] = await Promise.all([pages.getHomePage(), site.getSiteSettings()]);

  if (page) {
    return toNextMetadata(seo.buildPageMetadata(page, settings, siteUrl));
  }

  return toNextMetadata(seo.buildDefaultSiteMetadata(settings, siteUrl));
}

