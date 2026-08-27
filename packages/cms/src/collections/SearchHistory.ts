import type { CollectionConfig } from 'payload';

import { isAdmin } from '../access';

/** Search term history for guests (session) and customers (Phase 3.9B). */
export const SearchHistory: CollectionConfig = {
  slug: 'search-history',
  admin: {
    useAsTitle: 'query',
    group: 'Intelligence',
    defaultColumns: ['query', 'sessionId', 'customerId', 'searchedAt'],
  },
  access: {
    read: isAdmin,
    create: () => false,
    update: () => false,
    delete: isAdmin,
  },
  fields: [
    { name: 'query', type: 'text', required: true, index: true },
    { name: 'resultCount', type: 'number' },
    { name: 'sessionId', type: 'text', index: true },
    { name: 'customerId', type: 'text', index: true },
    { name: 'searchedAt', type: 'date', required: true, index: true },
  ],
};
