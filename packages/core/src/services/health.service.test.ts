import { describe, it, expect } from 'vitest';
import { createHealthService } from './health.service';
import type { CmsStatusPort } from '../ports/cms-status.port';

/**
 * Proof test for the Hexagonal architecture.
 *
 * This test exercises a core business service using ONLY a hand-written fake
 * that implements the port interface. It imports no Payload, no database
 * client, and no frontend code — proving the core is testable in complete
 * isolation (PROJECT_RULES.md §3, CONTRIBUTING.md §4).
 */

function fakeCms(status: { configured: boolean; provider: string }): CmsStatusPort {
  return {
    getStatus: async () => status,
  };
}

describe('HealthService (core, isolated from Payload/DB/frontend)', () => {
  it('reports "degraded" when the CMS is not configured', async () => {
    const service = createHealthService({
      cmsStatus: fakeCms({ configured: false, provider: 'fake' }),
    });

    const health = await service.getSystemHealth();

    expect(health.status).toBe('degraded');
    expect(health.cms.configured).toBe(false);
    expect(health.cms.provider).toBe('fake');
    expect(health.app.phase).toContain('Phase');
    expect(typeof health.checkedAt).toBe('string');
  });

  it('reports "ok" when the CMS is configured', async () => {
    const service = createHealthService({
      cmsStatus: fakeCms({ configured: true, provider: 'fake' }),
    });

    const health = await service.getSystemHealth();

    expect(health.status).toBe('ok');
    expect(health.cms.configured).toBe(true);
  });
});
