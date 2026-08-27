import type { CollectionConfig } from 'payload';

import { isAdmin } from '../access';

/** Recently viewed catalog/editorial entities (Phase 3.9B) — no UI yet. */
export const RecentlyViewed: CollectionConfig = {
  slug: 'recently-viewed',
  admin: {
    useAsTitle: 'ownerKey',
    group: 'Intelligence',
    defaultColumns: ['ownerKey', 'customerId', 'sessionId', 'updatedAt'],
  },
  access: {
    read: isAdmin,
    create: () => false,
    update: () => false,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'ownerKey',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'customer:{id} or session:{sessionId}' },
    },
    { name: 'sessionId', type: 'text', index: true },
    { name: 'customerId', type: 'text', index: true },
    {
      name: 'items',
      type: 'json',
      required: true,
      admin: { description: 'Array of { entityType, entityId?, entitySlug, viewedAt }' },
    },
  ],
};
