import type {
  AnalyticsPort,
  CatalogRepositoryPort,
  EditorialRepositoryPort,
  GlobalConfigRepositoryPort,
  PageRepositoryPort,
  RedirectRepositoryPort,
  SearchRepositoryPort,
  SectionRepositoryPort,
} from '@gemstone/core';

import { createPayloadCatalogRepository } from './repositories/catalog.repository';
import { createPayloadEditorialRepository } from './repositories/editorial.repository';
import { createPayloadGlobalConfigRepository } from './repositories/global-config.repository';
import { createPayloadPageRepository } from './repositories/page.repository';
import { createPayloadRedirectRepository } from './repositories/redirect.repository';
import { createPayloadSectionRepository } from './repositories/section.repository';
import type { ContentTransport } from './transport/content-transport.port';
import { createPayloadLocalApiTransport } from './transport/payload-local-api.transport';

export interface PayloadContentRepositories {
  pages: PageRepositoryPort;
  sections: SectionRepositoryPort;
  catalog: CatalogRepositoryPort;
  editorial: EditorialRepositoryPort;
  globalConfig: GlobalConfigRepositoryPort;
  redirects: RedirectRepositoryPort;
  search: SearchRepositoryPort;
  analytics: AnalyticsPort;
}

/** Wires all non-placeholder content repository ports to the Payload Local API transport. */
export function createPayloadContentRepositories(
  transport: ContentTransport = createPayloadLocalApiTransport(),
): PayloadContentRepositories {
  return {
    pages: createPayloadPageRepository(transport),
    sections: createPayloadSectionRepository(transport),
    catalog: createPayloadCatalogRepository(transport),
    editorial: createPayloadEditorialRepository(transport),
    globalConfig: createPayloadGlobalConfigRepository(transport),
    redirects: createPayloadRedirectRepository(transport),
    search: {},
    analytics: {},
  };
}
