import type { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrEditor, publishedOrStaff } from '../access';
import { slugField } from '../fields/slug';
import { seoField } from '../fields/seo';
import { publishedAtField } from '../fields/publishedAt';
import { auditBeforeChange, auditFields } from '../fields/audit';

/**
 * Gemstone taxonomy (e.g. Sapphire, Ruby, Emerald). Self-referential `parent`
 * enables nested sections/subsections without schema changes.
 */
export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: {
    useAsTitle: 'name',
    group: 'Catalog',
    defaultColumns: ['name', 'parent', 'displayOrder'],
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
    { name: 'name', type: 'text', required: true },
    slugField('name'),
    { name: 'description', type: 'richText' },
    { name: 'image', type: 'upload', relationTo: 'media' },
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'categories',
      admin: { position: 'sidebar', description: 'Optional parent for nested categories.' },
    },
    { name: 'displayOrder', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    seoField,
    publishedAtField,
    ...auditFields,
  ],
};
