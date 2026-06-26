import type { CollectionConfig } from 'payload';
import { anyone, isAdmin, isAdminOrEditor } from '../access';
import { auditBeforeChange, auditFields } from '../fields/audit';

/**
 * Gemological certificate (trust asset). Links to a Laboratory and, optionally,
 * a Gemstone. The certificate document (PDF/scan) is a Media reference.
 */
export const Certificates: CollectionConfig = {
  slug: 'certificates',
  admin: {
    useAsTitle: 'title',
    group: 'Catalog',
    defaultColumns: ['title', 'lab', 'certificateNumber', 'issueDate'],
  },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  hooks: { beforeChange: [auditBeforeChange] },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'lab', type: 'relationship', relationTo: 'laboratories', required: true },
    {
      name: 'certificateNumber',
      type: 'text',
      index: true,
      admin: { description: 'Lab report number.' },
    },
    {
      name: 'issueDate',
      type: 'date',
      admin: { date: { pickerAppearance: 'dayOnly' } },
    },
    { name: 'document', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'gemstone',
      type: 'relationship',
      relationTo: 'gemstones',
      admin: { description: 'Optional back-link to the certified gemstone.' },
    },
    { name: 'summary', type: 'textarea' },
    ...auditFields,
  ],
};
