import type { CollectionConfig } from 'payload';
import { anyone, isAdmin, isAdminOrEditor } from '../access';
import { slugField } from '../fields/slug';
import { auditBeforeChange, auditFields } from '../fields/audit';

/**
 * Gemological laboratory / certifying authority (e.g. GIA, SSEF, Gübelin, GRS).
 * First-class so certificates reference a consistent, enrichable lab record.
 */
export const Laboratories: CollectionConfig = {
  slug: 'laboratories',
  admin: { useAsTitle: 'name', group: 'Catalog', defaultColumns: ['name', 'fullName'] },
  access: { read: anyone, create: isAdminOrEditor, update: isAdminOrEditor, delete: isAdmin },
  hooks: { beforeChange: [auditBeforeChange] },
  fields: [
    { name: 'name', type: 'text', required: true, admin: { description: 'Short name, e.g. GIA.' } },
    slugField('name'),
    {
      name: 'fullName',
      type: 'text',
      admin: { description: 'e.g. Gemological Institute of America.' },
    },
    { name: 'website', type: 'text' },
    { name: 'logo', type: 'upload', relationTo: 'media' },
    ...auditFields,
  ],
};
