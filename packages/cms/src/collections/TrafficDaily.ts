import type { CollectionConfig } from 'payload';

import { isAdmin } from '../access';

/**
 * Daily traffic rollups (Phase 3.9C).
 * Avoids scanning all analytics-events on every dashboard load.
 * Incremental updates on ingest; rebuildDay supports future background jobs.
 */
export const TrafficDaily: CollectionConfig = {
  slug: 'traffic-daily',
  admin: {
    useAsTitle: 'date',
    group: 'Intelligence',
    defaultColumns: ['date', 'sessions', 'pageViews', 'gemstoneViews', 'consultationSubmits'],
    description: 'Cached daily aggregates for the Business Intelligence dashboard.',
  },
  access: {
    read: isAdmin,
    create: () => false,
    update: () => false,
    delete: isAdmin,
  },
  fields: [
    { name: 'date', type: 'text', required: true, unique: true, index: true },
    { name: 'sessions', type: 'number', defaultValue: 0 },
    { name: 'pageViews', type: 'number', defaultValue: 0 },
    { name: 'gemstoneViews', type: 'number', defaultValue: 0 },
    { name: 'collectionViews', type: 'number', defaultValue: 0 },
    { name: 'journalViews', type: 'number', defaultValue: 0 },
    { name: 'searches', type: 'number', defaultValue: 0 },
    { name: 'wishlistAdds', type: 'number', defaultValue: 0 },
    { name: 'wishlistRemoves', type: 'number', defaultValue: 0 },
    { name: 'compareAdds', type: 'number', defaultValue: 0 },
    { name: 'compareRemoves', type: 'number', defaultValue: 0 },
    { name: 'consultationOpens', type: 'number', defaultValue: 0 },
    { name: 'consultationSubmits', type: 'number', defaultValue: 0 },
    { name: 'logins', type: 'number', defaultValue: 0 },
    { name: 'logouts', type: 'number', defaultValue: 0 },
    { name: 'devices', type: 'json' },
    { name: 'browsers', type: 'json' },
    { name: 'operatingSystems', type: 'json' },
    { name: 'countries', type: 'json' },
    { name: 'cities', type: 'json' },
    { name: 'languages', type: 'json' },
    { name: 'timezones', type: 'json' },
    { name: 'trafficSources', type: 'json' },
    { name: 'utmCampaigns', type: 'json' },
  ],
};
