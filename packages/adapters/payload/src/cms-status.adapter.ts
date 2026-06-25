import type { CmsStatusPort, CmsStatus } from '@gemstone/core';
import { CMS_PROVIDER, CMS_CONFIGURED } from '@gemstone/cms';

/**
 * Payload adapter for the CmsStatusPort.
 *
 * This is the seam where Payload-specific code lives. In Phase 0 it simply
 * reports the (not-yet-configured) status from the CMS layer. In Phase 1 this
 * file begins using the Payload Local API to serve real content — and because
 * it is hidden behind the port, the rest of the app never needs to change.
 */
export function createPayloadCmsStatusAdapter(): CmsStatusPort {
  return {
    async getStatus(): Promise<CmsStatus> {
      return {
        configured: CMS_CONFIGURED,
        provider: CMS_PROVIDER,
      };
    },
  };
}
