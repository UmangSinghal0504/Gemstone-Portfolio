import type { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrEditor, publishedOrStaff } from '../access';
import { publishedAtField } from '../fields/publishedAt';
import { auditBeforeChange, auditFields } from '../fields/audit';

/** Client testimonials, optionally tied to a gemstone. */
export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  admin: {
    useAsTitle: 'authorName',
    group: 'Editorial',
    defaultColumns: ['authorName', 'rating', 'featured', '_status'],
  },
  versions: { drafts: true, maxPerDoc: 20 },
  access: {
    read: publishedOrStaff,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  hooks: { beforeChange: [auditBeforeChange] },
  fields: [
    { name: 'authorName', type: 'text', required: true },
    { name: 'authorTitle', type: 'text' },
    { name: 'authorPhoto', type: 'upload', relationTo: 'media' },
    { name: 'quote', type: 'textarea', required: true },
    { name: 'rating', type: 'number', min: 1, max: 5 },
    { name: 'relatedGemstone', type: 'relationship', relationTo: 'gemstones' },
    { name: 'featured', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'displayOrder', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    publishedAtField,
    ...auditFields,
  ],
};
