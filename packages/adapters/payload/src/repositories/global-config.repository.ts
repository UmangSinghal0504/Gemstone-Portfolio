import type { GlobalConfigRepositoryPort } from '@gemstone/core';

import { mapFooter, mapNavigation, mapSiteSettings } from '../mappers/site.mapper';
import type { ContentTransport } from '../transport/content-transport.port';

export function createPayloadGlobalConfigRepository(
  transport: ContentTransport,
): GlobalConfigRepositoryPort {
  return {
    async getSiteSettings() {
      const doc = await transport.findGlobal('site-settings', 1);
      if (!doc) return null;
      return mapSiteSettings(doc);
    },

    async getNavigation() {
      const doc = await transport.findGlobal('navigation', 2);
      if (!doc) return null;
      return mapNavigation(doc);
    },

    async getFooter() {
      const doc = await transport.findGlobal('footer', 2);
      if (!doc) return null;
      return mapFooter(doc);
    },
  };
}
