import type { FooterDto, NavigationDto, SiteSettingsDto } from '@gemstone/contracts';

import type { GlobalConfigRepositoryPort } from '../ports/content.ports';

export interface SiteServiceDeps {
  globalConfig: GlobalConfigRepositoryPort;
}

export function createSiteService({ globalConfig }: SiteServiceDeps) {
  return {
    async getSiteSettings(): Promise<SiteSettingsDto | null> {
      return globalConfig.getSiteSettings();
    },

    async getNavigation(): Promise<NavigationDto | null> {
      return globalConfig.getNavigation();
    },

    async getFooter(): Promise<FooterDto | null> {
      return globalConfig.getFooter();
    },

    async isMaintenanceMode(): Promise<boolean> {
      const settings = await globalConfig.getSiteSettings();
      return settings?.maintenanceMode?.enabled === true;
    },
  };
}

export type SiteService = ReturnType<typeof createSiteService>;
