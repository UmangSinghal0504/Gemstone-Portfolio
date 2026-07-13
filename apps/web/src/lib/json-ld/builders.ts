import type {
  BlogPostDto,
  CollectionDetailDto,
  CollectionDto,
  GemstoneDto,
  SiteSettingsDto,
} from '@gemstone/contracts';

import { absoluteUrl, getPublicSiteUrl } from '../site-metadata';

export type BreadcrumbItem = {
  name: string;
  path: string;
};

function stripHtml(html: string | undefined): string | undefined {
  if (!html) return undefined;
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return text || undefined;
}

function mediaUrl(
  asset: { urls: { large?: string; medium?: string; original: string } } | undefined,
): string | undefined {
  if (!asset) return undefined;
  return asset.urls.large ?? asset.urls.medium ?? asset.urls.original;
}

export function buildOrganizationJsonLd(settings: SiteSettingsDto | null, siteUrl = getPublicSiteUrl()) {
  const name = settings?.businessName ?? 'Luxury Gemstone Platform';
  const contact = settings?.contact;
  const sameAs = settings?.social?.map((link) => link.url).filter(Boolean);

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name,
    legalName: settings?.legalName,
    description: settings?.description,
    url: siteUrl,
    logo: mediaUrl(settings?.brand?.logo) ?? mediaUrl(settings?.brand?.ogDefaultImage),
    foundingDate: settings?.foundedYear ? String(settings.foundedYear) : undefined,
    sameAs: sameAs && sameAs.length > 0 ? sameAs : undefined,
    contactPoint: contact
      ? {
          '@type': 'ContactPoint',
          contactType: 'customer service',
          email: contact.email,
          telephone: contact.phone,
          areaServed: 'Worldwide',
          availableLanguage: ['English'],
        }
      : undefined,
    address: contact
      ? {
          '@type': 'PostalAddress',
          streetAddress: [contact.addressLine1, contact.addressLine2].filter(Boolean).join(', ') || undefined,
          addressLocality: contact.city,
          addressRegion: contact.state,
          postalCode: contact.postalCode,
          addressCountry: contact.country,
        }
      : undefined,
  };
}

export function buildWebSiteJsonLd(settings: SiteSettingsDto | null, siteUrl = getPublicSiteUrl()) {
  const name = settings?.businessName ?? 'Luxury Gemstone Platform';
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name,
    url: siteUrl,
    description: settings?.description,
    publisher: {
      '@type': 'Organization',
      name,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: absoluteUrl('/search?q={search_term_string}', siteUrl),
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[], siteUrl = getPublicSiteUrl()) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path, siteUrl),
    })),
  };
}

export function buildProductJsonLd(gemstone: GemstoneDto, siteUrl = getPublicSiteUrl()) {
  const url = absoluteUrl(`/gemstones/${gemstone.slug}`, siteUrl);
  const images = [
    mediaUrl(gemstone.featuredImage),
    ...(gemstone.galleryImages?.map((image) => mediaUrl(image)) ?? []),
  ].filter((value): value is string => Boolean(value));

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: gemstone.name,
    description: gemstone.shortDescription ?? stripHtml(gemstone.descriptionHtml),
    sku: gemstone.referenceCode ?? gemstone.slug,
    url,
    image: images.length > 0 ? images : undefined,
    category: gemstone.categoryName,
    brand: {
      '@type': 'Brand',
      name: 'Luxury Gemstones',
    },
    material: gemstone.categoryName,
    color: gemstone.attributes?.color,
    offers: {
      '@type': 'Offer',
      url,
      availability:
        gemstone.availability === 'available'
          ? 'https://schema.org/InStock'
          : gemstone.availability === 'reserved'
            ? 'https://schema.org/LimitedAvailability'
            : gemstone.availability === 'sold'
              ? 'https://schema.org/SoldOut'
              : 'https://schema.org/OutOfStock',
      priceCurrency: 'USD',
      category: gemstone.priceOnRequest ? 'Price on request' : undefined,
    },
    additionalProperty: [
      gemstone.attributes?.caratWeight != null
        ? { '@type': 'PropertyValue', name: 'Carat', value: String(gemstone.attributes.caratWeight) }
        : null,
      gemstone.attributes?.clarity
        ? { '@type': 'PropertyValue', name: 'Clarity', value: gemstone.attributes.clarity }
        : null,
      gemstone.attributes?.cut
        ? { '@type': 'PropertyValue', name: 'Cut', value: gemstone.attributes.cut }
        : null,
      gemstone.attributes?.shape
        ? { '@type': 'PropertyValue', name: 'Shape', value: gemstone.attributes.shape }
        : null,
      gemstone.origin?.name
        ? { '@type': 'PropertyValue', name: 'Origin', value: gemstone.origin.name }
        : null,
    ].filter(Boolean),
  };
}

export function buildArticleJsonLd(post: BlogPostDto, siteUrl = getPublicSiteUrl()) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    image: mediaUrl(post.featuredImage),
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    mainEntityOfPage: absoluteUrl(`/journal/${post.slug}`, siteUrl),
    author: {
      '@type': 'Organization',
      name: 'Luxury Gemstones',
    },
  };
}

export function buildCollectionPageJsonLd(
  collection: CollectionDto | CollectionDetailDto,
  siteUrl = getPublicSiteUrl(),
) {
  const gemstones =
    'gemstones' in collection && Array.isArray(collection.gemstones) ? collection.gemstones : [];

  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: collection.name,
    description: collection.subtitle,
    url: absoluteUrl(`/collections/${collection.slug}`, siteUrl),
    image: mediaUrl(collection.coverImage),
    mainEntity:
      gemstones.length > 0
        ? {
            '@type': 'ItemList',
            numberOfItems: gemstones.length,
            itemListElement: gemstones.map((gemstone, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              url: absoluteUrl(`/gemstones/${gemstone.slug}`, siteUrl),
              name: gemstone.name,
            })),
          }
        : undefined,
  };
}

export function buildContactPageJsonLd(settings: SiteSettingsDto | null, siteUrl = getPublicSiteUrl()) {
  const organization = buildOrganizationJsonLd(settings, siteUrl);
  return {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact',
    url: absoluteUrl('/contact', siteUrl),
    mainEntity: organization,
  };
}

export function buildFaqPageJsonLd(
  items: Array<{ question: string; answer: string }>,
  pageUrl: string,
  siteUrl = getPublicSiteUrl(),
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    url: absoluteUrl(pageUrl, siteUrl),
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function buildConsultationPageJsonLd(
  faqs: Array<{ question: string; answer: string }>,
  siteUrl = getPublicSiteUrl(),
): [Record<string, unknown>, Record<string, unknown>] {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Private Consultation',
      description: 'Request a private consultation with our gemstone specialists.',
      url: absoluteUrl('/consultation', siteUrl),
    },
    buildFaqPageJsonLd(faqs, '/consultation', siteUrl),
  ];
}
