import type { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrEditor, publishedOrStaff } from '../access';
import { slugField } from '../fields/slug';
import { auditBeforeChange, auditFields } from '../fields/audit';
import { sectionBlocks } from '../blocks';

/**
 * Reusable sections: build a block group once and embed it across multiple Pages
 * via the "Reusable Section" block. Covers the no-code "sections/subsections"
 * requirement without duplication.
 */
export const Sections: CollectionConfig = {
  slug: 'sections',
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['name', 'slug', '_status', 'updatedAt'],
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
    { name: 'name', type: 'text', required: true, admin: { description: 'Internal label.' } },
    slugField('name'),
    { name: 'blocks', type: 'blocks', minRows: 1, blocks: sectionBlocks },
    ...auditFields,
  ],
};
