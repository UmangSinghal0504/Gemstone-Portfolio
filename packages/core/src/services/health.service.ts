import type { CmsStatusPort } from '../ports/cms-status.port';

/**
 * A health/use-case service.
 *
 * Demonstrates the architecture end-to-end without leaking infrastructure:
 * the service depends ONLY on ports (interfaces), never on a concrete adapter.
 * The composition root (@gemstone/runtime) injects a real adapter.
 */

export interface SystemHealth {
  status: 'ok' | 'degraded';
  app: {
    name: string;
    phase: string;
  };
  cms: {
    configured: boolean;
    provider: string;
  };
  checkedAt: string;
}

export interface HealthServiceDeps {
  cmsStatus: CmsStatusPort;
}

export function createHealthService({ cmsStatus }: HealthServiceDeps) {
  return {
    async getSystemHealth(): Promise<SystemHealth> {
      const cms = await cmsStatus.getStatus();
      return {
        // "ok" once the CMS adapter reports it is configured; "degraded" while
        // the CMS layer is unavailable.
        status: cms.configured ? 'ok' : 'degraded',
        app: {
          name: 'Luxury Gemstone Platform',
          phase: 'Phase 1 — CMS Foundation',
        },
        cms: {
          configured: cms.configured,
          provider: cms.provider,
        },
        checkedAt: new Date().toISOString(),
      };
    },
  };
}

export type HealthService = ReturnType<typeof createHealthService>;
