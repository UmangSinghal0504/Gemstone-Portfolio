import type { CollectionConfig } from 'payload';
import { anyone, isAdmin, isAdminOrEditor } from '../access';
import { slugField } from '../fields/slug';
import { seoField } from '../fields/seo';
import { auditBeforeChange, auditFields } from '../fields/audit';

/** Editorial taxonomy for blog posts. */
export const BlogCategories: CollectionConfig = {
  slug: 'blog-categories',
  labels: { singular: 'Blog Category', plural: 'Blog Categories' },
  admin: { useAsTitle: 'name', group: 'Editorial' },
  access: { read: anyone, create: isAdminOrEditor, update: isAdminOrEditor, delete: isAdmin },
  hooks: { beforeChange: [auditBeforeChange] },
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField('name'),
    { name: 'description', type: 'textarea' },
    seoField,
    ...auditFields,
  ],
};
