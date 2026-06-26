import type { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrEditor, publishedOrStaff } from '../access';
import { slugField } from '../fields/slug';
import { seoField } from '../fields/seo';
import { publishedAtField } from '../fields/publishedAt';
import { auditBeforeChange, auditFields } from '../fields/audit';

/**
 * Curated sets of gemstones (e.g. "Royal Blue Collection"). Distinct from
 * Categories (taxonomy): a Collection is an editorial grouping.
 */
export const Collections: CollectionConfig = {
  slug: 'collections',
  admin: {
    useAsTitle: 'name',
    group: 'Catalog',
    defaultColumns: ['name', 'featured', 'displayOrder'],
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
    { name: 'subtitle', type: 'text' },
    { name: 'description', type: 'richText' },
    { name: 'coverImage', type: 'upload', relationTo: 'media' },
    { name: 'gemstones', type: 'relationship', relationTo: 'gemstones', hasMany: true },
    { name: 'featured', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'displayOrder', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    seoField,
    publishedAtField,
    ...auditFields,
  ],
};
