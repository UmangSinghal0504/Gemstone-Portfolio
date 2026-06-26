import type { Field } from 'payload';

/**
 * Portable SEO field group.
 *
 * Plain, vendor-neutral fields (no Payload-specific SEO plugin) so the data
 * survives a future CMS migration. Empty values fall back to Site Settings
 * defaults at render time.
 */
export const seoField: Field = {
  name: 'seo',
  type: 'group',
  label: 'SEO',
  admin: {
    description: 'Search-engine + social metadata. Leave blank to inherit Site Settings defaults.',
  },
  fields: [
    {
      name: 'metaTitle',
      type: 'text',
      maxLength: 70,
      admin: { description: 'Around 60 characters recommended.' },
    },
    {
      name: 'metaDescription',
      type: 'textarea',
      maxLength: 200,
      admin: { description: 'Around 150–160 characters recommended.' },
    },
    {
      name: 'ogImage',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Social sharing image (Open Graph / Twitter).' },
    },
    {
      name: 'canonicalURL',
      type: 'text',
      admin: { description: 'Optional canonical URL override.' },
    },
    {
      name: 'noIndex',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Ask search engines not to index this page.' },
    },
  ],
};
