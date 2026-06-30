import type { CollectionConfig } from 'payload';

import { isAdmin } from '../access';
import { auditBeforeChange, auditFields } from '../fields/audit';

/**
 * Customer inquiry records (Phase 3.1A).
 *
 * Creation is blocked on the public REST API; the application creates inquiries
 * via Payload Local API with overrideAccess from InquiryService.
 */
export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  admin: {
    useAsTitle: 'referenceNumber',
    group: 'Operations',
    defaultColumns: ['referenceNumber', 'inquiryType', 'status', 'name', 'email', 'createdAt'],
  },
  access: {
    read: isAdmin,
    create: () => false,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: { beforeChange: [auditBeforeChange] },
  fields: [
    {
      name: 'referenceNumber',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { readOnly: true },
    },
    {
      name: 'inquiryType',
      type: 'select',
      required: true,
      options: [
        { label: 'General', value: 'general' },
        { label: 'Gemstone', value: 'gemstone' },
        { label: 'Consultation', value: 'consultation' },
        { label: 'Quote', value: 'quote' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Acknowledged', value: 'acknowledged' },
        { label: 'In Progress', value: 'in_progress' },
        { label: 'Quoted', value: 'quoted' },
        { label: 'Completed', value: 'completed' },
        { label: 'Closed', value: 'closed' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text' },
    { name: 'company', type: 'text' },
    { name: 'message', type: 'textarea', required: true },
    {
      name: 'gemstone',
      type: 'relationship',
      relationTo: 'gemstones',
      admin: { description: 'Optional related gemstone.' },
    },
    {
      name: 'collection',
      type: 'relationship',
      relationTo: 'collections',
      admin: { description: 'Optional related collection.' },
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      admin: { description: 'Optional related category.' },
    },
    ...auditFields,
  ],
};
