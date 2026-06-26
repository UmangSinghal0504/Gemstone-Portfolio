import type { CollectionConfig } from 'payload';
import { anyone, isAdmin, isAdminOrEditor } from '../access';
import { slugField } from '../fields/slug';
import { auditBeforeChange, auditFields } from '../fields/audit';

/**
 * Geographic origin of a gemstone (e.g. "Ceylon (Sri Lanka)", "Mogok, Burma").
 * Modeled as a first-class collection so origins are reusable, filterable, and
 * enrichable (region, story, imagery) without schema changes later.
 */
export const Origins: CollectionConfig = {
  slug: 'origins',
  admin: { useAsTitle: 'name', group: 'Catalog', defaultColumns: ['name', 'region'] },
  access: { read: anyone, create: isAdminOrEditor, update: isAdminOrEditor, delete: isAdmin },
  hooks: { beforeChange: [auditBeforeChange] },
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField('name'),
    { name: 'region', type: 'text', admin: { description: 'Country or broader region.' } },
    { name: 'description', type: 'textarea' },
    { name: 'image', type: 'upload', relationTo: 'media' },
    ...auditFields,
  ],
};
