import type { GlobalConfig } from 'payload';
import { anyone, isAdmin } from '../access';
import { linkFields } from '../fields/link';

/** Footer content: link columns, about text, legal links, and copyright. */
export const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Footer',
  admin: { group: 'Content' },
  access: { read: anyone, update: isAdmin },
  fields: [
    { name: 'aboutText', type: 'textarea' },
    {
      name: 'columns',
      type: 'array',
      labels: { singular: 'Column', plural: 'Columns' },
      fields: [
        { name: 'heading', type: 'text', required: true },
        { name: 'links', type: 'array', fields: linkFields },
      ],
    },
    {
      name: 'legalLinks',
      type: 'array',
      labels: { singular: 'Legal link', plural: 'Legal links' },
      fields: linkFields,
    },
    { name: 'showSocial', type: 'checkbox', defaultValue: true },
    { name: 'newsletterEnabled', type: 'checkbox', defaultValue: false },
    { name: 'copyrightText', type: 'text' },
  ],
};
