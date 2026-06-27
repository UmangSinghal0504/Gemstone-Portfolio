import { createRequire } from 'node:module';

import {
  createAnalyticsService,
  createCatalogService,
  createEditorialService,
  createHealthService,
  createPageService,
  createRedirectService,
  createSearchService,
  createSeoService,
  createSiteService,
  type AnalyticsService,
  type CatalogService,
  type EditorialService,
  type HealthService,
  type PageService,
  type RedirectService,
  type SearchService,
  type SeoService,
  type SiteService,
} from '@gemstone/core';
import { createPayloadCmsStatusAdapter } from '@gemstone/adapter-payload';
import type { PayloadContentRepositories } from '@gemstone/adapter-payload';

/**
 * Composition root (Dependency Injection container).
 *
 * This is the single place where concrete adapters are chosen and injected into
 * core services. The frontend imports configured services from here, so it never
 * touches adapters or Payload directly (PROJECT_RULES.md §1, §4).
 *
 * Content repositories load lazily so health-only routes do not pull Payload/sharp
 * at module init or build time.
 */
export interface Services {
  health: HealthService;
  site: SiteService;
  pages: PageService;
  catalog: CatalogService;
  editorial: EditorialService;
  redirects: RedirectService;
  seo: SeoService;
  search: SearchService;
  analytics: AnalyticsService;
}

let cached: Services | undefined;
let contentRepos: PayloadContentRepositories | undefined;
let catalogService: CatalogService | undefined;
let editorialService: EditorialService | undefined;
let redirectService: RedirectService | undefined;

const require = createRequire(import.meta.url);

function loadContentRepos(): PayloadContentRepositories {
  if (!contentRepos) {
    const { createPayloadContentRepositories } =
      require('@gemstone/adapter-payload') as typeof import('@gemstone/adapter-payload');
    contentRepos = createPayloadContentRepositories();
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
  catalogService = undefined;
  editorialService = undefined;
  redirectService = undefined;
}
