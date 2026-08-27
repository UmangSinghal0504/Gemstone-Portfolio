import type { CollectionConfig } from 'payload';

import { isAdmin } from '../access';

/** Anonymous / authenticated browsing sessions (Phase 3.9B). */
export const VisitorSessions: CollectionConfig = {
  slug: 'visitor-sessions',
  admin: {
    useAsTitle: 'sessionId',
    group: 'Intelligence',
    defaultColumns: ['sessionId', 'customerId', 'device', 'landingPage', 'lastActivity'],
  },
  access: {
    read: isAdmin,
    create: () => false,
    update: () => false,
    delete: isAdmin,
  },
  fields: [
    { name: 'sessionId', type: 'text', required: true, unique: true, index: true },
    { name: 'customerId', type: 'text', index: true },
    { name: 'startedAt', type: 'date', required: true, index: true },
    { name: 'endedAt', type: 'date' },
    { name: 'duration', type: 'number' },
    { name: 'device', type: 'text' },
    { name: 'browser', type: 'text' },
    { name: 'operatingSystem', type: 'text' },
    { name: 'country', type: 'text' },
    { name: 'city', type: 'text' },
    { name: 'language', type: 'text' },
    { name: 'timezone', type: 'text' },
    { name: 'referrer', type: 'text' },
    { name: 'utmSource', type: 'text' },
    { name: 'utmMedium', type: 'text' },
    { name: 'utmCampaign', type: 'text' },
    { name: 'landingPage', type: 'text' },
    { name: 'exitPage', type: 'text' },
    { name: 'pageCount', type: 'number', defaultValue: 0 },
    { name: 'firstVisit', type: 'checkbox', defaultValue: true },
    { name: 'lastActivity', type: 'date' },
  ],
};
