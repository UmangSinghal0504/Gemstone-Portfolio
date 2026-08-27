import type { CollectionConfig } from 'payload';

import { isAdmin } from '../access';

/**
 * Persisted compare actions for authenticated customers (Phase 3.9B).
 * Guests remain on localStorage; UI unchanged.
 */
export const CompareHistory: CollectionConfig = {
  slug: 'compare-history',
  admin: {
    useAsTitle: 'action',
    group: 'Intelligence',
    defaultColumns: ['action', 'customerId', 'sessionId', 'occurredAt'],
  },
  access: {
    read: isAdmin,
    create: () => false,
    update: () => false,
    delete: isAdmin,
  },
  fields: [
    { name: 'sessionId', type: 'text', index: true },
    { name: 'customerId', type: 'text', index: true },
    {
      name: 'gemstoneIds',
      type: 'json',
      required: true,
    },
    {
      name: 'gemstoneSlugs',
      type: 'json',
      required: true,
    },
    {
      name: 'action',
      type: 'select',
      required: true,
      options: [
        { label: 'Add', value: 'add' },
        { label: 'Remove', value: 'remove' },
        { label: 'Snapshot', value: 'snapshot' },
      ],
    },
    { name: 'occurredAt', type: 'date', required: true, index: true },
  ],
};
