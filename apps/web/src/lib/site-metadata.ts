import type { Metadata } from 'next';

import type { SiteMetadata } from '@gemstone/core';
import { getServices } from '@gemstone/runtime';

import { getContentServices } from './cms-services';

import {
  getCachedHomePage,
  getCachedPageBySlug,
  getCachedSiteSettings,
} from './cached-services';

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
    twitter: {
      card: meta.ogImageUrl ? 'summary_large_image' : 'summary',
      title: meta.title,
      description: meta.description,
      ...(meta.ogImageUrl ? { images: [meta.ogImageUrl] } : {}),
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
  const { seo } = getServices();
  const siteUrl = getPublicSiteUrl();
  const [page, settings] = await Promise.all([
    getCachedPageBySlug(slug),
    getCachedSiteSettings(),
  ]);

  if (page) {
    return toNextMetadata(seo.buildPageMetadata(page, settings, siteUrl));
  }

  return toNextMetadata(seo.buildDefaultSiteMetadata(settings, siteUrl));
}

export async function buildHomeMetadata(): Promise<Metadata> {
  const { seo } = getServices();
  const siteUrl = getPublicSiteUrl();
  const [page, settings] = await Promise.all([getCachedHomePage(), getCachedSiteSettings()]);

  if (page) {
    return toNextMetadata(seo.buildPageMetadata(page, settings, siteUrl));
  }

  return toNextMetadata(seo.buildDefaultSiteMetadata(settings, siteUrl));
}

function mediaOgUrl(
  asset: { urls: { large?: string; medium?: string; original: string } } | undefined,
): string | undefined {
  if (!asset) return undefined;
  return asset.urls.large ?? asset.urls.medium ?? asset.urls.original;
}

export async function buildGemstoneListMetadata(categorySlug?: string): Promise<Metadata> {
  const { catalog, seo } = await getContentServices();
  const siteUrl = getPublicSiteUrl();
  const settings = await getCachedSiteSettings();

  if (categorySlug) {
    const category = await catalog.getCategoryBySlug(categorySlug);
    if (category) {
      return toNextMetadata(
        seo.buildCatalogMetadata(
          {
            name: category.name,
            slug: category.slug,
            pathPrefix: `/gemstones?category=${category.slug}`,
            fallbackDescription: category.description,
          },
          settings,
          siteUrl,
        ),
      );
    }
  }

  return toNextMetadata(
    seo.buildCatalogMetadata(
      {
        name: 'Gemstones',
        slug: 'gemstones',
        pathPrefix: '/gemstones',
        fallbackDescription: 'Explore our curated selection of exceptional gemstones.',
      },
      settings,
      siteUrl,
    ),
  );
}

export async function buildGemstoneDetailMetadata(slug: string): Promise<Metadata> {
  const { catalog, seo } = await getContentServices();
  const siteUrl = getPublicSiteUrl();
  const [gemstone, settings] = await Promise.all([
    catalog.getGemstoneBySlug(slug),
    getCachedSiteSettings(),
  ]);

  if (!gemstone) {
    return toNextMetadata(seo.buildDefaultSiteMetadata(settings, siteUrl));
  }

  return toNextMetadata(
    seo.buildCatalogMetadata(
      {
        name: gemstone.name,
        slug: gemstone.slug,
        pathPrefix: `/gemstones/${gemstone.slug}`,
        seo: gemstone.seo,
        fallbackDescription: gemstone.shortDescription,
        ogImageUrl: mediaOgUrl(gemstone.featuredImage),
      },
      settings,
      siteUrl,
    ),
  );
}

export async function buildCollectionListMetadata(): Promise<Metadata> {
  const { seo } = getServices();
  const siteUrl = getPublicSiteUrl();
  const settings = await getCachedSiteSettings();

  return toNextMetadata(
    seo.buildCatalogMetadata(
      {
        name: 'Collections',
        slug: 'collections',
        pathPrefix: '/collections',
        fallbackDescription: 'Curated collections of rare and exceptional gemstones.',
      },
      settings,
      siteUrl,
    ),
  );
}

export async function buildCollectionDetailMetadata(slug: string): Promise<Metadata> {
  const { catalog, seo } = await getContentServices();
  const siteUrl = getPublicSiteUrl();
  const [collection, settings] = await Promise.all([
    catalog.getCollectionBySlug(slug),
    getCachedSiteSettings(),
  ]);

  if (!collection) {
    return toNextMetadata(seo.buildDefaultSiteMetadata(settings, siteUrl));
  }

  return toNextMetadata(
    seo.buildCatalogMetadata(
      {
        name: collection.name,
        slug: collection.slug,
        pathPrefix: `/collections/${collection.slug}`,
        seo: collection.seo,
        fallbackDescription: collection.subtitle,
        ogImageUrl: mediaOgUrl(collection.coverImage),
      },
      settings,
      siteUrl,
    ),
  );
}

export async function buildJournalListMetadata(): Promise<Metadata> {
  const { seo } = getServices();
  const siteUrl = getPublicSiteUrl();
  const settings = await getCachedSiteSettings();

  return toNextMetadata(
    seo.buildCatalogMetadata(
      {
        name: 'Journal',
        slug: 'journal',
        pathPrefix: '/journal',
        fallbackDescription: 'Stories, insights, and heritage from our atelier.',
      },
      settings,
      siteUrl,
    ),
  );
}

export async function buildBlogPostMetadata(slug: string): Promise<Metadata> {
  const { editorial, seo } = await getContentServices();
  const siteUrl = getPublicSiteUrl();
  const [post, settings] = await Promise.all([
    editorial.getBlogPostBySlug(slug),
    getCachedSiteSettings(),
  ]);

  if (!post) {
    return toNextMetadata(seo.buildDefaultSiteMetadata(settings, siteUrl));
  }

  return toNextMetadata(
    seo.buildCatalogMetadata(
      {
        name: post.title,
        slug: post.slug,
        pathPrefix: `/journal/${post.slug}`,
        seo: post.seo,
        fallbackDescription: post.excerpt,
        ogImageUrl: mediaOgUrl(post.featuredImage),
      },
      settings,
      siteUrl,
    ),
  );
}

