import type { CollectionConfig } from 'payload';
import { isAdmin } from '../access';
import { auditBeforeChange, auditFields } from '../fields/audit';

/**
 * SEO redirect management (from → to). Consumed server-side by the frontend
 * (later phase). Admin-managed; not a public collection.
 */
export const Redirects: CollectionConfig = {
  slug: 'redirects',
  admin: {
    useAsTitle: 'from',
    group: 'Operations',
    defaultColumns: ['from', 'to', 'type'],
  },
  access: {
    read: isAdmin,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: { beforeChange: [auditBeforeChange] },
  fields: [
    {
      name: 'from',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Source path, e.g. /old-url' },
    },
    {
      name: 'to',
      type: 'text',
      required: true,
      admin: { description: 'Destination path or URL.' },
    },
    {
      name: 'type',
      type: 'select',
      defaultValue: '301',
      options: [
        { label: '301 — Permanent', value: '301' },
        { label: '302 — Temporary', value: '302' },
      ],
    },
    ...auditFields,
  ],
};
