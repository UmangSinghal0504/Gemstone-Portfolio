import type { PageDto, SeoMetadataDto, SiteSettingsDto } from '@gemstone/contracts';

/** Entity with SEO fields for catalog/detail metadata. */
export interface CatalogSeoEntity {
  name: string;
  slug: string;
  pathPrefix: string;
  seo?: SeoMetadataDto;
  fallbackDescription?: string;
  ogImageUrl?: string;
}

/** Framework-neutral metadata shape (mapped to Next.js Metadata in apps/web). */
export interface SiteMetadata {
  title: string;
  titleTemplate?: string;
  description: string;
  siteUrl: string;
  canonicalUrl?: string;
  ogImageUrl?: string;
  noIndex: boolean;
}

/**
 * SEO use cases — metadata, OG, canonical, sitemap, JSON-LD (future phases).
 * Phase 2.1b: site defaults + per-page metadata merge.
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
        canonicalUrl: siteUrl,
        ogImageUrl: seo?.ogImageUrl,
        noIndex: seo?.noIndex ?? true,
      };
    },

    buildPageMetadata(
      page: PageDto,
      settings: SiteSettingsDto | null,
      siteUrl: string,
    ): SiteMetadata {
      const path = page.slug === 'home' ? '/' : `/${page.slug}`;
      return this.buildCatalogMetadata(
        {
          name: page.title,
          slug: page.slug,
          pathPrefix: path,
          seo: page.seo,
        },
        settings,
        siteUrl,
      );
    },

    buildCatalogMetadata(
      entity: CatalogSeoEntity,
      settings: SiteSettingsDto | null,
      siteUrl: string,
    ): SiteMetadata {
      const merged = this.mergeSeoDefaults(entity.seo, settings?.defaultSeo);
      const path =
        entity.pathPrefix === '/'
          ? '/'
          : entity.pathPrefix.startsWith('/')
            ? entity.pathPrefix
            : `/${entity.pathPrefix.replace(/^\//, '')}`;
      const canonicalUrl = merged.canonicalUrl ?? new URL(path, siteUrl).toString();

      return {
        title: entity.seo?.metaTitle ?? entity.name,
        description:
          entity.seo?.metaDescription ??
          entity.fallbackDescription ??
          merged.metaDescription ??
          settings?.description ??
          'A curated house of rare and exceptional gemstones.',
        siteUrl,
        canonicalUrl,
        ogImageUrl: merged.ogImageUrl ?? entity.ogImageUrl ?? settings?.defaultSeo?.ogImageUrl,
        noIndex: merged.noIndex ?? settings?.defaultSeo?.noIndex ?? true,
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
