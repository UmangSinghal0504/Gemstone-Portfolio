import {
  createAnalyticsService,
  createCatalogService,
  createEditorialService,
  createHealthService,
  createInquiryService,
  createNoopEmailAdapter,
  createPageService,
  createRedirectService,
  createSearchService,
  createSeoService,
  createSiteService,
  createSitemapService,
  type AnalyticsPort,
  type AnalyticsService,
  type CatalogRepositoryPort,
  type CatalogService,
  type EditorialRepositoryPort,
  type EditorialService,
  type GlobalConfigRepositoryPort,
  type HealthService,
  type InquiryRepositoryPort,
  type InquiryService,
  type PageRepositoryPort,
  type PageService,
  type RedirectRepositoryPort,
  type RedirectService,
  type SearchRepositoryPort,
  type SearchService,
  type SectionRepositoryPort,
  type SeoService,
  type SitemapService,
  type SiteService,
} from '@gemstone/core';
import { createPayloadCmsStatusAdapter } from '@gemstone/adapter-payload/status';

/** Content repository ports wired by the Payload adapter (loaded lazily). */
interface ContentRepositories {
  pages: PageRepositoryPort;
  sections: SectionRepositoryPort;
  catalog: CatalogRepositoryPort;
  editorial: EditorialRepositoryPort;
  globalConfig: GlobalConfigRepositoryPort;
  redirects: RedirectRepositoryPort;
  inquiries: InquiryRepositoryPort;
  search: SearchRepositoryPort;
  analytics: AnalyticsPort;
}

/**
 * Composition root (Dependency Injection container).
 *
 * This is the single place where concrete adapters are chosen and injected into
 * core services. The frontend imports configured services from here, so it never
 * touches adapters or Payload directly (PROJECT_RULES.md §1, §4).
 *
 * Content repositories load lazily via dynamic import so health-only routes do not
 * pull Payload repository modules into the webpack graph at module init.
 */
export interface Services {
  health: HealthService;
  site: SiteService;
  pages: PageService;
  catalog: CatalogService;
  editorial: EditorialService;
  redirects: RedirectService;
  inquiries: InquiryService;
  sitemap: SitemapService;
  seo: SeoService;
  search: SearchService;
  analytics: AnalyticsService;
}

let cached: Services | undefined;
let contentRepos: ContentRepositories | undefined;
let contentReposPromise: Promise<ContentRepositories> | undefined;
let catalogService: CatalogService | undefined;
let editorialService: EditorialService | undefined;
let redirectService: RedirectService | undefined;
let inquiryService: InquiryService | undefined;
let sitemapService: SitemapService | undefined;

/** Loads Payload-backed repositories (call before using CMS content services). */
export async function ensureContentRepos(): Promise<void> {
  if (contentRepos) {
    return;
  }

  contentReposPromise ??= import('@gemstone/adapter-payload/content').then((module) => {
    contentRepos = module.createPayloadContentRepositories();
    return contentRepos;
  });

  await contentReposPromise;
}

function loadContentRepos(): ContentRepositories {
  if (!contentRepos) {
    throw new Error(
      'Content repositories not loaded. Call ensureContentRepos() before using CMS-backed services.',
    );
  }
  return contentRepos;
}

function getCatalogService(): CatalogService {
  catalogService ??= createCatalogService({ catalog: loadContentRepos().catalog });
  return catalogService;
}

function getEditorialService(): EditorialService {
  editorialService ??= createEditorialService({ editorial: loadContentRepos().editorial });
  return editorialService;
}

function getRedirectService(): RedirectService {
  redirectService ??= createRedirectService({ redirects: loadContentRepos().redirects });
  return redirectService;
}

function getInquiryService(): InquiryService {
  inquiryService ??= createInquiryService({
    inquiries: loadContentRepos().inquiries,
    email: createNoopEmailAdapter(),
    notifyEmail: process.env.INQUIRY_NOTIFY_EMAIL,
  });
  return inquiryService;
}

function getSitemapService(): SitemapService {
  sitemapService ??= createSitemapService({
    pages: loadContentRepos().pages,
    catalog: loadContentRepos().catalog,
    editorial: loadContentRepos().editorial,
  });
  return sitemapService;
}

export function getServices(): Services {
  if (!cached) {
    const cmsStatus = createPayloadCmsStatusAdapter();
    let siteService: SiteService | undefined;
    let pageService: PageService | undefined;
    let searchService: SearchService | undefined;
    let analyticsService: AnalyticsService | undefined;

    cached = {
      health: createHealthService({ cmsStatus }),
      get site() {
        siteService ??= createSiteService({ globalConfig: loadContentRepos().globalConfig });
        return siteService;
      },
      get pages() {
        pageService ??= createPageService({
          pages: loadContentRepos().pages,
          sections: loadContentRepos().sections,
          catalog: getCatalogService(),
          editorial: getEditorialService(),
          globalConfig: loadContentRepos().globalConfig,
        });
        return pageService;
      },
      get catalog() {
        return getCatalogService();
      },
      get editorial() {
        return getEditorialService();
      },
      get redirects() {
        return getRedirectService();
      },
      get inquiries() {
        return getInquiryService();
      },
      get sitemap() {
        return getSitemapService();
      },
      seo: createSeoService(),
      get search() {
        searchService ??= createSearchService({ search: loadContentRepos().search });
        return searchService;
      },
      get analytics() {
        analyticsService ??= createAnalyticsService({ analytics: loadContentRepos().analytics });
        return analyticsService;
      },
    };
  }
  return cached;
}

/** Clears the cached service graph (useful in tests). */
export function resetServices(): void {
  cached = undefined;
  contentRepos = undefined;
  contentReposPromise = undefined;
  catalogService = undefined;
  editorialService = undefined;
  redirectService = undefined;
  inquiryService = undefined;
  sitemapService = undefined;
}
