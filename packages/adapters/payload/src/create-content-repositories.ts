import type {
  AnalyticsPort,
  CatalogRepositoryPort,
  EditorialRepositoryPort,
  GlobalConfigRepositoryPort,
  InquiryRepositoryPort,
  PageRepositoryPort,
  RedirectRepositoryPort,
  SearchRepositoryPort,
  SectionRepositoryPort,
} from '@gemstone/core';

import { createLazyPort } from './lazy-port';
import type { ContentTransport } from './transport/content-transport.port';

export interface PayloadContentRepositories {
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

let sharedTransport: ContentTransport | undefined;
let transportPromise: Promise<ContentTransport> | undefined;

async function getTransport(): Promise<ContentTransport> {
  if (sharedTransport) {
    return sharedTransport;
  }
  transportPromise ??= import('./transport/payload-local-api.transport').then(
    ({ createPayloadLocalApiTransport }) => {
      sharedTransport = createPayloadLocalApiTransport();
      return sharedTransport;
    },
  );
  return transportPromise;
}

/** Wires content repository ports to Payload via lazy dynamic imports per domain. */
export function createPayloadContentRepositories(): PayloadContentRepositories {
  const cache: Partial<PayloadContentRepositories> = {};

  return {
    get pages() {
      cache.pages ??= createLazyPort<PageRepositoryPort>(async () => {
        const { createPayloadPageRepository } = await import('./repositories/page.repository');
        return createPayloadPageRepository(await getTransport());
      });
      return cache.pages;
    },
    get sections() {
      cache.sections ??= createLazyPort<SectionRepositoryPort>(async () => {
        const { createPayloadSectionRepository } = await import('./repositories/section.repository');
        return createPayloadSectionRepository(await getTransport());
      });
      return cache.sections;
    },
    get catalog() {
      cache.catalog ??= createLazyPort<CatalogRepositoryPort>(async () => {
        const { createPayloadCatalogRepository } = await import('./repositories/catalog.repository');
        return createPayloadCatalogRepository(await getTransport());
      });
      return cache.catalog;
    },
    get editorial() {
      cache.editorial ??= createLazyPort<EditorialRepositoryPort>(async () => {
        const { createPayloadEditorialRepository } = await import('./repositories/editorial.repository');
        return createPayloadEditorialRepository(await getTransport());
      });
      return cache.editorial;
    },
    get globalConfig() {
      cache.globalConfig ??= createLazyPort<GlobalConfigRepositoryPort>(async () => {
        const { createPayloadGlobalConfigRepository } = await import(
          './repositories/global-config.repository'
        );
        return createPayloadGlobalConfigRepository(await getTransport());
      });
      return cache.globalConfig;
    },
    get redirects() {
      cache.redirects ??= createLazyPort<RedirectRepositoryPort>(async () => {
        const { createPayloadRedirectRepository } = await import('./repositories/redirect.repository');
        return createPayloadRedirectRepository(await getTransport());
      });
      return cache.redirects;
    },
    get inquiries() {
      cache.inquiries ??= createLazyPort<InquiryRepositoryPort>(async () => {
        const { createPayloadInquiryRepository } = await import('./repositories/inquiry.repository');
        return createPayloadInquiryRepository(await getTransport());
      });
      return cache.inquiries;
    },
    get search() {
      cache.search ??= createLazyPort<SearchRepositoryPort>(async () => {
        const { createPayloadSearchRepository } = await import('./repositories/search.repository');
        return createPayloadSearchRepository(await getTransport());
      });
      return cache.search;
    },
    analytics: {},
  };
}

/** Clears shared transport (useful in tests). */
export function resetPayloadContentTransport(): void {
  sharedTransport = undefined;
  transportPromise = undefined;
}
