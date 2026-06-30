import { seoMetadataDtoSchema, type SeoMetadataDto } from '@gemstone/contracts';

import { mapMediaAsset } from './media.mapper';

type PayloadSeoGroup = {
  metaTitle?: string | null;
  metaDescription?: string | null;
  ogImage?: unknown;
  canonicalURL?: string | null;
  noIndex?: boolean | null;
};

/** Maps Payload SEO group fields to SeoMetadataDto. */
export function mapSeoMetadata(raw: unknown): SeoMetadataDto | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const seo = raw as PayloadSeoGroup;

  const ogFromMedia = mapMediaAsset(seo.ogImage)?.urls.original;
  const canonical = seo.canonicalURL?.trim();

  const dto: SeoMetadataDto = {
    metaTitle: seo.metaTitle ?? undefined,
    metaDescription: seo.metaDescription ?? undefined,
    ogImageUrl: ogFromMedia ?? undefined,
    canonicalUrl: canonical?.startsWith('http') ? canonical : undefined,
    noIndex: seo.noIndex ?? undefined,
  };

  return seoMetadataDtoSchema.parse(dto);
}

/** Site Settings default SEO uses `metaTitleSuffix` — merged into title policy in SeoService. */
export function mapSiteDefaultSeo(raw: unknown, businessName: string): SeoMetadataDto | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const seo = raw as PayloadSeoGroup & { metaTitleSuffix?: string | null; ogImage?: unknown };

  const ogFromMedia = mapMediaAsset(seo.ogImage)?.urls.original;

  const dto: SeoMetadataDto = {
    metaTitle: businessName + (seo.metaTitleSuffix ?? ''),
    metaDescription: seo.metaDescription ?? undefined,
    ogImageUrl: ogFromMedia ?? undefined,
    noIndex: seo.noIndex ?? undefined,
  };

  return seoMetadataDtoSchema.parse(dto);
}
