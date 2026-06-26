import type { CollectionConfig } from 'payload';
import { anyone, isAdmin, isAdminOrEditor } from '../access';
import { slugField } from '../fields/slug';
import { auditBeforeChange, auditFields } from '../fields/audit';

/**
 * Cross-cutting tags applied to gemstones and blog posts (e.g. "engagement",
 * "rare", "blue"). First-class so tagging is consistent and queryable.
 */
export const Tags: CollectionConfig = {
  slug: 'tags',
  admin: { useAsTitle: 'name', group: 'Catalog' },
  access: { read: anyone, create: isAdminOrEditor, update: isAdminOrEditor, delete: isAdmin },
  hooks: { beforeChange: [auditBeforeChange] },
  fields: [{ name: 'name', type: 'text', required: true }, slugField('name'), ...auditFields],
};
