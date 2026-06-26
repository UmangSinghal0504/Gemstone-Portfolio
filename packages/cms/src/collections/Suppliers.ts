import type { CollectionConfig } from 'payload';
import { isAdmin, isStaff } from '../access';
import { auditBeforeChange, auditFields } from '../fields/audit';

/**
 * Internal supplier / source record. ADMIN-ONLY and never exposed publicly
 * (read restricted to staff). Present from the start so future inventory and
 * procurement features need no schema migration. NOT customer-facing.
 */
export const Suppliers: CollectionConfig = {
  slug: 'suppliers',
  admin: {
    useAsTitle: 'name',
    group: 'Operations',
    description: 'Internal only — not shown on the public website.',
    defaultColumns: ['name', 'contactName', 'email'],
  },
  access: {
    read: isStaff,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: { beforeChange: [auditBeforeChange] },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'contactName', type: 'text' },
    { name: 'email', type: 'email' },
    { name: 'phone', type: 'text' },
    { name: 'website', type: 'text' },
    { name: 'address', type: 'textarea' },
    { name: 'notes', type: 'richText' },
    ...auditFields,
  ],
};
