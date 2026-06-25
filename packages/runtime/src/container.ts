import { createHealthService, type HealthService } from '@gemstone/core';
import { createPayloadCmsStatusAdapter } from '@gemstone/adapter-payload';

/**
 * Composition root (Dependency Injection container).
 *
 * This is the single place where concrete adapters are chosen and injected into
 * core services. The frontend imports configured services from here, so it never
 * touches adapters or Payload directly (PROJECT_RULES.md §1, §4).
 *
 * To swap the CMS later, change ONLY the adapter wired in here.
 */
export interface Services {
  health: HealthService;
}

let cached: Services | undefined;

export function getServices(): Services {
  if (!cached) {
    const cmsStatus = createPayloadCmsStatusAdapter();
    cached = {
      health: createHealthService({ cmsStatus }),
    };
  }
  return cached;
}
