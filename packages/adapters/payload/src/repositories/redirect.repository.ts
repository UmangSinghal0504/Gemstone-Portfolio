import type { RedirectRepositoryPort } from '@gemstone/core';

import { mapRedirect } from '../mappers/redirect.mapper';
import type { ContentTransport } from '../transport/content-transport.port';

export function createPayloadRedirectRepository(
  transport: ContentTransport,
): RedirectRepositoryPort {
  return {
    async findByFromPath(path: string) {
      const doc = await transport.findOne('redirects', {
        where: { from: { equals: path } },
        overrideAccess: true,
      });
      return doc ? mapRedirect(doc) : null;
    },
  };
}
