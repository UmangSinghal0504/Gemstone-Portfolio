import type { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrEditor, publishedOrStaff } from '../access';
import { slugField } from '../fields/slug';
import { seoField } from '../fields/seo';
import { publishedAtField } from '../fields/publishedAt';
import { auditBeforeChange, auditFields } from '../fields/audit';
import { pageBlocks } from '../blocks';

/**
 * No-code pages assembled from the block library. Autosave drafts + version
 * history so editors can iterate safely and roll back. `home` is the reserved
 * slug for the landing page.
 */
export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
  },
  versions: {
    drafts: { autosave: { interval: 800 } },
    maxPerDoc: 20,
  },
  access: {
    read: publishedOrStaff,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  hooks: { beforeChange: [auditBeforeChange] },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField('title'),
    { name: 'layout', type: 'blocks', minRows: 1, blocks: pageBlocks },
    seoField,
    publishedAtField,
    ...auditFields,
  ],
};
