import type { CollectionConfig } from 'payload';

import { isAdmin } from '../access';

/** First-party analytics events (Phase 3.9B). */
export const AnalyticsEvents: CollectionConfig = {
  slug: 'analytics-events',
  admin: {
    useAsTitle: 'eventType',
    group: 'Intelligence',
    defaultColumns: ['eventType', 'sessionId', 'entitySlug', 'page', 'occurredAt'],
  },
  access: {
    read: isAdmin,
    create: () => false,
    update: () => false,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'eventType',
      type: 'text',
      required: true,
      index: true,
    },
    { name: 'occurredAt', type: 'date', required: true, index: true },
    { name: 'sessionId', type: 'text', required: true, index: true },
    { name: 'customerId', type: 'text', index: true },
    { name: 'entityType', type: 'text' },
    { name: 'entityId', type: 'text' },
    { name: 'entitySlug', type: 'text', index: true },
    { name: 'page', type: 'text' },
    {
      name: 'payload',
      type: 'json',
      admin: { description: 'Versioned JSON envelope `{ v: 1, ... }`.' },
    },
    { name: 'source', type: 'text' },
    { name: 'referrer', type: 'text' },
    { name: 'utmSource', type: 'text' },
    { name: 'utmMedium', type: 'text' },
    { name: 'utmCampaign', type: 'text' },
    { name: 'device', type: 'text' },
    { name: 'browser', type: 'text' },
  ],
};
