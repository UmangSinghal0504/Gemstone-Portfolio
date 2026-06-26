import { describe, expect, it, vi } from 'vitest';

import { createSiteService } from './site.service';
import type { GlobalConfigRepositoryPort } from '../ports/content.ports';

describe('SiteService', () => {
  it('reports maintenance mode from site settings', async () => {
    const globalConfig: GlobalConfigRepositoryPort = {
      getSiteSettings: vi.fn().mockResolvedValue({
        businessName: 'Test House',
        maintenanceMode: { enabled: true, message: 'Back soon' },
      }),
      getNavigation: vi.fn(),
      getFooter: vi.fn(),
    };

    const site = createSiteService({ globalConfig });
    await expect(site.isMaintenanceMode()).resolves.toBe(true);
  });

  it('returns false when maintenance mode is disabled', async () => {
    const globalConfig: GlobalConfigRepositoryPort = {
      getSiteSettings: vi.fn().mockResolvedValue({
        businessName: 'Test House',
        maintenanceMode: { enabled: false },
      }),
      getNavigation: vi.fn(),
      getFooter: vi.fn(),
    };

    const site = createSiteService({ globalConfig });
    await expect(site.isMaintenanceMode()).resolves.toBe(false);
  });
});
