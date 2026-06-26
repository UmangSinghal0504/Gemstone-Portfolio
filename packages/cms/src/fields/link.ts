import type { Field } from 'payload';

type SiblingLink = { linkType?: string };
const when = (type: string) => (_data: unknown, sibling: unknown) =>
  (sibling as SiblingLink | undefined)?.linkType === type;

/**
 * Reusable link fields for navigation, footer, and CTAs.
 *
 * A link can point at an internal Page/Collection/Category (by relationship) or
 * an external/custom URL. The relevant target field is shown based on `linkType`.
 */
export const linkFields: Field[] = [
  {
    name: 'label',
    type: 'text',
    required: true,
  },
  {
    name: 'linkType',
    type: 'select',
    defaultValue: 'custom',
    options: [
      { label: 'Page', value: 'page' },
      { label: 'Collection', value: 'collection' },
      { label: 'Category', value: 'category' },
      { label: 'Custom URL', value: 'custom' },
    ],
  },
  {
    name: 'page',
    type: 'relationship',
    relationTo: 'pages',
    admin: { condition: when('page') },
  },
  {
    name: 'collection',
    type: 'relationship',
    relationTo: 'collections',
    admin: { condition: when('collection') },
  },
  {
    name: 'category',
    type: 'relationship',
    relationTo: 'categories',
    admin: { condition: when('category') },
  },
  {
    name: 'url',
    type: 'text',
    admin: { condition: when('custom'), description: 'e.g. https://example.com' },
  },
  {
    name: 'openInNewTab',
    type: 'checkbox',
    defaultValue: false,
  },
];
