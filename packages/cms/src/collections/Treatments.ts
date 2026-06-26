import type { CollectionConfig } from 'payload';
import { anyone, isAdmin, isAdminOrEditor } from '../access';
import { slugField } from '../fields/slug';
import { auditBeforeChange, auditFields } from '../fields/audit';

/**
 * Gemstone treatment (e.g. "Unheated", "Heated", "Oiled"). First-class so the
 * platform can enforce disclosure and explain treatments consistently.
 */
export const Treatments: CollectionConfig = {
  slug: 'treatments',
  admin: { useAsTitle: 'name', group: 'Catalog' },
  access: { read: anyone, create: isAdminOrEditor, update: isAdminOrEditor, delete: isAdmin },
  hooks: { beforeChange: [auditBeforeChange] },
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField('name'),
    { name: 'description', type: 'textarea' },
    {
      name: 'disclosureRequired',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Whether this treatment must always be disclosed to buyers.' },
    },
    ...auditFields,
  ],
};
