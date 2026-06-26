import type { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrEditor, publishedOrStaff } from '../access';
import { slugField } from '../fields/slug';
import { publishedAtField } from '../fields/publishedAt';
import { auditBeforeChange, auditFields } from '../fields/audit';

/** Team / staff profiles (also usable as blog authors). */
export const TeamMembers: CollectionConfig = {
  slug: 'team-members',
  labels: { singular: 'Team Member', plural: 'Team Members' },
  admin: {
    useAsTitle: 'name',
    group: 'Editorial',
    defaultColumns: ['name', 'role', 'displayOrder', '_status'],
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
    { name: 'role', type: 'text', required: true, admin: { description: 'Job title.' } },
    { name: 'bio', type: 'richText' },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    { name: 'email', type: 'email' },
    {
      name: 'socials',
      type: 'array',
      fields: [
        {
          name: 'platform',
          type: 'select',
          options: [
            { label: 'Instagram', value: 'instagram' },
            { label: 'LinkedIn', value: 'linkedin' },
            { label: 'Facebook', value: 'facebook' },
            { label: 'X / Twitter', value: 'x' },
            { label: 'YouTube', value: 'youtube' },
            { label: 'Website', value: 'website' },
          ],
        },
        { name: 'url', type: 'text', required: true },
      ],
    },
    { name: 'displayOrder', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    publishedAtField,
    ...auditFields,
  ],
};
