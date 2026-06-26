import type { GlobalConfig } from 'payload';
import { anyone, isAdmin } from '../access';
import { linkFields } from '../fields/link';

/** Header navigation: top-level menu items with optional one-level dropdowns. */
export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Navigation (Header)',
  admin: { group: 'Content' },
  access: { read: anyone, update: isAdmin },
  fields: [
    {
      name: 'menuItems',
      type: 'array',
      labels: { singular: 'Menu item', plural: 'Menu items' },
      fields: [
        ...linkFields,
        {
          name: 'children',
          type: 'array',
          labels: { singular: 'Sub item', plural: 'Sub items' },
          fields: linkFields,
        },
      ],
    },
    {
      type: 'group',
      name: 'ctaButton',
      label: 'CTA Button',
      fields: [
        { name: 'enabled', type: 'checkbox', defaultValue: false },
        { name: 'label', type: 'text' },
        { name: 'url', type: 'text' },
      ],
    },
  ],
};
