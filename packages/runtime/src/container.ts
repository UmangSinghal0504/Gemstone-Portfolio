import {
  createAnalyticsService,
  createAuthService,
  createCatalogService,
  createEditorialService,
  createHealthService,
  createInProcessEventBus,
  createInquiryService,
  createIntelligenceIngestionService,
  createNoopEmailAdapter,
  createPageService,
  createRedirectService,
  createSearchService,
  createSeoService,
  createSiteService,
  createSitemapService,
  createVisitorSessionService,
  registerAnalyticsEventHandlers,
  type AnalyticsService,
  type AuthService,
  type CatalogRepositoryPort,
  type CatalogService,
  type EditorialRepositoryPort,
  type EditorialService,
  type EventBusPort,
  type GlobalConfigRepositoryPort,
  type HealthService,
  type IdentityProviderPort,
  type InquiryRepositoryPort,
  type InquiryService,
  type IntelligenceIngestionService,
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
  type VisitorSessionService,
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
}

/**
 * Composition root (Dependency Injection container).
 *
 * Customer auth is available via `getAuthServices()` so browser entrypoints never
 * pull Node-only auth through the generic content services path.
 * Intelligence (Phase 3.9B) is available via `getIntelligenceServices()`.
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
}

export interface IntelligenceServices {
  eventBus: EventBusPort;
  visitorSessions: VisitorSessionService;
  analytics: AnalyticsService;
  ingestion: IntelligenceIngestionService;
}

let cached: Services | undefined;
let contentRepos: ContentRepositories | undefined;
let contentReposPromise: Promise<ContentRepositories> | undefined;
let catalogService: CatalogService | undefined;
let editorialService: EditorialService | undefined;
let redirectService: RedirectService | undefined;
let inquiryService: InquiryService | undefined;
let authService: AuthService | undefined;
let sitemapService: SitemapService | undefined;
let identityProvider: IdentityProviderPort | undefined;
let intelligenceServices: IntelligenceServices | undefined;
let intelligencePromise: Promise<IntelligenceServices> | undefined;

/**
 * Register Auth.js (or future) identity adapter from the storefront host.
 * Must run before getAuthServices().
 */
export function setIdentityProvider(provider: IdentityProviderPort): void {
  identityProvider = provider;
  authService = undefined;
}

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
    };
  }
  return cached;
}

/** Customer auth — IdentityProviderPort (Auth.js) + Payload customer repository. */
export async function getAuthServices(): Promise<{ auth: AuthService }> {
  await ensureContentRepos();
  if (!identityProvider) {
    throw new Error(
      'IdentityProviderPort not registered. Call setIdentityProvider() from storefront auth bootstrap.',
    );
  }
  if (!authService) {
    const { createPayloadCustomerRepository } = await import('@gemstone/adapter-payload/auth');
    authService = createAuthService({
      identity: identityProvider,
      customers: createPayloadCustomerRepository(),
      inquiries: loadContentRepos().inquiries,
    });
  }
  return { auth: authService };
}

/**
 * First-party intelligence — EventBus + visitor sessions + analytics persistence.
 * Separate from content services so marketing pixels / dashboards can evolve later.
 */
export async function getIntelligenceServices(): Promise<IntelligenceServices> {
  if (intelligenceServices) return intelligenceServices;

  intelligencePromise ??= (async () => {
    await ensureContentRepos();
    const { createPayloadIntelligenceRepositories } = await import(
      '@gemstone/adapter-payload/intelligence'
    );
    const repos = createPayloadIntelligenceRepositories();
    const eventBus = createInProcessEventBus();
    const visitorSessions = createVisitorSessionService({ sessions: repos.visitorSessions });
    const analytics = createAnalyticsService({
      events: repos.analyticsEvents,
      recentlyViewed: repos.recentlyViewed,
      searchHistory: repos.searchHistory,
      compareHistory: repos.compareHistory,
      insights: repos.insights,
      trafficDaily: repos.trafficDaily,
    });
    registerAnalyticsEventHandlers(eventBus, analytics, repos.trafficDaily);
    const ingestion = createIntelligenceIngestionService({
      eventBus,
      visitorSessions,
    });
    intelligenceServices = { eventBus, visitorSessions, analytics, ingestion };
    return intelligenceServices;
  })();

  return intelligencePromise;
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
  authService = undefined;
  identityProvider = undefined;
  sitemapService = undefined;
  intelligenceServices = undefined;
  intelligencePromise = undefined;
}
