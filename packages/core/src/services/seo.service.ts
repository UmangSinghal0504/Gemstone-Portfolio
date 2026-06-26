import type { SeoMetadataDto, SiteSettingsDto } from '@gemstone/contracts';

/** Framework-neutral metadata shape (mapped to Next.js Metadata in apps/web). */
export interface SiteMetadata {
  title: string;
  titleTemplate?: string;
  description: string;
  siteUrl: string;
  ogImageUrl?: string;
  noIndex: boolean;
}

/**
 * SEO use cases — metadata, OG, canonical, sitemap, JSON-LD (future phases).
 * Phase 2.1a: minimal default site metadata from Site Settings only.
 */
export function createSeoService() {
  return {
    buildDefaultSiteMetadata(settings: SiteSettingsDto | null, siteUrl: string): SiteMetadata {
      const seo = settings?.defaultSeo;
      const businessName = settings?.businessName ?? 'Luxury Gemstone Platform';
      const title = seo?.metaTitle ?? businessName;
      const description =
        seo?.metaDescription ??
        settings?.description ??
        'A curated house of rare and exceptional gemstones.';

      return {
        title,
        titleTemplate: `%s · ${businessName}`,
        description,
        siteUrl,
        ogImageUrl: seo?.ogImageUrl,
        noIndex: seo?.noIndex ?? true,
      };
    },

    mergeSeoDefaults(
      entitySeo: SeoMetadataDto | undefined,
      siteDefaults: SeoMetadataDto | undefined,
    ): SeoMetadataDto {
      return {
        metaTitle: entitySeo?.metaTitle ?? siteDefaults?.metaTitle,
        metaDescription: entitySeo?.metaDescription ?? siteDefaults?.metaDescription,
        ogImageUrl: entitySeo?.ogImageUrl ?? siteDefaults?.ogImageUrl,
        canonicalUrl: entitySeo?.canonicalUrl,
        noIndex: entitySeo?.noIndex ?? siteDefaults?.noIndex,
      };
    },
  };
}

export type SeoService = ReturnType<typeof createSeoService>;
