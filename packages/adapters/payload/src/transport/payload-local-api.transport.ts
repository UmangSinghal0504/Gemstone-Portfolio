import type { CollectionSlug } from 'payload';

import type { ContentTransport, FindManyOptions, FindOneOptions } from './content-transport.port';
import { getPayloadClient } from './payload-client';

/** Current transport implementation: Payload Local API (ADR-0007). */
export function createPayloadLocalApiTransport(): ContentTransport {
  return {
    async findGlobal(slug, depth = 0) {
      const payload = await getPayloadClient();
      const result = await payload.findGlobal({
        slug,
        depth,
      });
      return (result as Record<string, unknown> | null) ?? null;
    },

    async findOne(collection, options: FindOneOptions) {
      const payload = await getPayloadClient();
      const result = await payload.find({
        collection: collection as CollectionSlug,
        where: options.where as never,
        depth: options.depth ?? 0,
        limit: 1,
        overrideAccess: options.overrideAccess,
      });
      return (result.docs[0] as Record<string, unknown> | undefined) ?? null;
    },

    async findMany(collection, options: FindManyOptions) {
      const payload = await getPayloadClient();
      const result = await payload.find({
        collection: collection as CollectionSlug,
        where: options.where as never,
        depth: options.depth ?? 0,
        limit: options.limit ?? 10,
        page: options.page ?? 1,
        sort: options.sort,
        overrideAccess: options.overrideAccess,
      });
      return result.docs as Record<string, unknown>[];
    },

    async create(collection, data, options) {
      const payload = await getPayloadClient();
      const result = await payload.create({
        collection: collection as CollectionSlug,
        data: data as never,
        overrideAccess: options?.overrideAccess,
      });
      return result as Record<string, unknown>;
    },
  };
}
