import type { Metadata } from 'next';

import type { SiteMetadata } from '@gemstone/core';
import { getServices } from '@gemstone/runtime';

import { getContentServices } from './cms-services';

import {
  getCachedHomePage,
  getCachedPageBySlug,
  getCachedSiteSettings,
} from './cached-services';

export type ToNextMetadataOptions = {
  openGraphType?: 'website' | 'article';
  /** When true, robots follow is false regardless of noIndex. */
  noFollow?: boolean;
  siteName?: string;
};

/** Maps framework-neutral SiteMetadata to Next.js Metadata (apps/web only). */
export function toNextMetadata(meta: SiteMetadata, options: ToNextMetadataOptions = {}): Metadata {
  const title: Metadata['title'] = meta.titleTemplate
    ? { default: meta.title, template: meta.titleTemplate }
    : meta.title;

  const canonical = meta.canonicalUrl ?? meta.siteUrl;
  const siteName = options.siteName;
  const index = !meta.noIndex;
  const follow = options.noFollow === true ? false : !meta.noIndex;

  return {
    metadataBase: new URL(meta.siteUrl),
    title,
    description: meta.description,
    alternates: { canonical },
    openGraph: {
      type: options.openGraphType ?? 'website',
      title: meta.title,
      description: meta.description,
      url: canonical,
      ...(siteName ? { siteName } : {}),
      ...(meta.ogImageUrl ? { images: [{ url: meta.ogImageUrl }] } : {}),
    },
    twitter: {
      card: meta.ogImageUrl ? 'summary_large_image' : 'summary',
      title: meta.title,
      description: meta.description,
      ...(meta.ogImageUrl ? { images: [meta.ogImageUrl] } : {}),
    },
    robots: {
      index,
      follow,
      googleBot: {
        index,
        follow,
      },
    },
  };
}

export function getPublicSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
}

/** Absolute URL helper for canonicals / JSON-LD. */
export function absoluteUrl(path: string, siteUrl = getPublicSiteUrl()): string {
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return new URL(path.startsWith('/') ? path : `/${path}`, siteUrl).toString();
}

type UtilityMetadataInput = {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
  noFollow?: boolean;
  ogImageUrl?: string;
};

/**
 * Metadata for utility routes (search, compare, consultation) that are not CMS entities.
 * Reuses SeoService defaults for site name / OG fallback.
 */
export async function buildUtilityMetadata(input: UtilityMetadataInput): Promise<Metadata> {
  const { seo } = getServices();
  const siteUrl = getPublicSiteUrl();
  const settings = await getCachedSiteSettings();
  const defaults = seo.buildDefaultSiteMetadata(settings, siteUrl);

  return toNextMetadata(
    {
      title: input.title,
      description: input.description,
      siteUrl,
      canonicalUrl: absoluteUrl(input.path, siteUrl),
      ogImageUrl: input.ogImageUrl ?? defaults.ogImageUrl,
      noIndex: input.noIndex ?? false,
      titleTemplate: defaults.titleTemplate,
    },
    {
      noFollow: input.noFollow,
      siteName: settings?.businessName,
    },
  );
}

/** Search indexing: only bare `/search` may be indexed; filtered URLs are noindex. */
export async function buildSearchMetadata(
  params: Record<string, string | string[] | undefined>,
): Promise<Metadata> {
  const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value?.trim() || undefined;

  const q = first(params.q);
  const hasFilters = Boolean(
    q ||
      first(params.category) ||
      first(params.collection) ||
      first(params.origin) ||
      first(params.treatment) ||
      first(params.laboratory) ||
      first(params.tag) ||
      first(params.rare) ||
      first(params.investment) ||
      first(params.availability) ||
      first(params.priceOnRequest) ||
      first(params.shape) ||
      first(params.cut) ||
      first(params.color) ||
      first(params.clarity) ||
      first(params.sort) ||
      first(params.page) ||
      first(params.caratMin) ||
      first(params.caratMax) ||
      first(params.limit),
  );

  const titleParts = ['Search'];
  if (q) titleParts.push(`“${q}”`);
  else if (first(params.category)) titleParts.push(String(first(params.category)));
  else if (first(params.collection)) titleParts.push(String(first(params.collection)));
  else if (first(params.origin)) titleParts.push(String(first(params.origin)));

  // Canonical always points at clean /search to avoid thin/duplicate filter URLs.
  return buildUtilityMetadata({
    title: titleParts.join(' · '),
    description: 'Search and refine our curated collection of exceptional gemstones.',
    path: '/search',
    noIndex: hasFilters,
  });
}

export async function buildCompareMetadata(gemstoneCount = 0): Promise<Metadata> {
  return buildUtilityMetadata({
    title: gemstoneCount > 0 ? `Compare ${gemstoneCount} gemstones` : 'Compare gemstones',
    description: 'Side-by-side comparison of exceptional gemstones before private enquiry.',
    path: '/compare',
    noIndex: true,
  });
}

export async function buildWishlistMetadata(): Promise<Metadata> {
  return buildUtilityMetadata({
    title: 'Wishlist',
    description: 'Your privately saved gemstones — compare, enquire, or book a consultation.',
    path: '/wishlist',
    noIndex: true,
  });
}

export async function buildAuthMetadata(
  title: string,
  description: string,
  path: string,
): Promise<Metadata> {
  return buildUtilityMetadata({
    title,
    description,
    path,
    noIndex: true,
  });
}

export async function buildConsultationMetadata(): Promise<Metadata> {
  return buildUtilityMetadata({
    title: 'Private Consultation',
    description: 'Request a private consultation with our gemstone specialists.',
    path: '/consultation',
  });
}

export async function buildConsultationSuccessMetadata(): Promise<Metadata> {
  return buildUtilityMetadata({
    title: 'Consultation confirmed',
    description: 'Your private consultation request has been received.',
    path: '/consultation/success',
    noIndex: true,
    noFollow: true,
  });
}

export async function buildPageMetadataForSlug(slug: string): Promise<Metadata> {
  const { seo } = getServices();
  const siteUrl = getPublicSiteUrl();
  const [page, settings] = await Promise.all([
    getCachedPageBySlug(slug),
    getCachedSiteSettings(),
  ]);

  if (page) {
    return toNextMetadata(seo.buildPageMetadata(page, settings, siteUrl), {
      siteName: settings?.businessName,
    });
  }

  return toNextMetadata(seo.buildDefaultSiteMetadata(settings, siteUrl), {
    siteName: settings?.businessName,
  });
}

export async function buildHomeMetadata(): Promise<Metadata> {
  const { seo } = getServices();
  const siteUrl = getPublicSiteUrl();
  const [page, settings] = await Promise.all([getCachedHomePage(), getCachedSiteSettings()]);

  if (page) {
    return toNextMetadata(seo.buildPageMetadata(page, settings, siteUrl), {
      siteName: settings?.businessName,
    });
  }

  return toNextMetadata(seo.buildDefaultSiteMetadata(settings, siteUrl), {
    siteName: settings?.businessName,
  });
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
        { siteName: settings?.businessName },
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
    { siteName: settings?.businessName },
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
    return toNextMetadata(seo.buildDefaultSiteMetadata(settings, siteUrl), {
      siteName: settings?.businessName,
    });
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
    { siteName: settings?.businessName },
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
    { siteName: settings?.businessName },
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
    return toNextMetadata(seo.buildDefaultSiteMetadata(settings, siteUrl), {
      siteName: settings?.businessName,
    });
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
    { siteName: settings?.businessName },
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
    { siteName: settings?.businessName },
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
    return toNextMetadata(seo.buildDefaultSiteMetadata(settings, siteUrl), {
      siteName: settings?.businessName,
    });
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
    { openGraphType: 'article', siteName: settings?.businessName },
  );
}
