import type { Block } from 'payload';

/**
 * Page-builder block library.
 *
 * Blocks are the no-code building units for Pages and reusable Sections. Each
 * block is a small, self-contained content schema. The frontend (a later phase)
 * renders each block by its `slug`.
 */

const HeroBanner: Block = {
  slug: 'heroBanner',
  labels: { singular: 'Hero Banner', plural: 'Hero Banners' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'subheading', type: 'textarea' },
    { name: 'background', type: 'upload', relationTo: 'media' },
    { name: 'overlay', type: 'checkbox', defaultValue: true },
    {
      name: 'alignment',
      type: 'select',
      defaultValue: 'center',
      options: [
        { label: 'Left', value: 'left' },
        { label: 'Center', value: 'center' },
        { label: 'Right', value: 'right' },
      ],
    },
    {
      name: 'ctas',
      type: 'array',
      maxRows: 2,
      labels: { singular: 'Call to action', plural: 'Calls to action' },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
        {
          name: 'style',
          type: 'select',
          defaultValue: 'primary',
          options: [
            { label: 'Primary', value: 'primary' },
            { label: 'Secondary', value: 'secondary' },
          ],
        },
      ],
    },
  ],
};

const RichTextBlock: Block = {
  slug: 'richText',
  labels: { singular: 'Rich Text', plural: 'Rich Text Blocks' },
  fields: [
    { name: 'content', type: 'richText', required: true },
    {
      name: 'width',
      type: 'select',
      defaultValue: 'normal',
      options: [
        { label: 'Narrow', value: 'narrow' },
        { label: 'Normal', value: 'normal' },
        { label: 'Wide', value: 'wide' },
      ],
    },
  ],
};

const MediaGallery: Block = {
  slug: 'mediaGallery',
  labels: { singular: 'Media Gallery', plural: 'Media Galleries' },
  fields: [
    { name: 'heading', type: 'text' },
    { name: 'images', type: 'upload', relationTo: 'media', hasMany: true, required: true },
    {
      name: 'columns',
      type: 'select',
      defaultValue: '3',
      options: [
        { label: '2', value: '2' },
        { label: '3', value: '3' },
        { label: '4', value: '4' },
      ],
    },
  ],
};

const GemstoneShowcase: Block = {
  slug: 'gemstoneShowcase',
  labels: { singular: 'Gemstone Showcase', plural: 'Gemstone Showcases' },
  fields: [
    { name: 'heading', type: 'text' },
    { name: 'subheading', type: 'textarea' },
    {
      name: 'mode',
      type: 'select',
      defaultValue: 'manual',
      options: [
        { label: 'Manually pick gemstones', value: 'manual' },
        { label: 'Automatic by category', value: 'category' },
        { label: 'Automatic — featured only', value: 'featured' },
      ],
    },
    {
      name: 'gemstones',
      type: 'relationship',
      relationTo: 'gemstones',
      hasMany: true,
      admin: { condition: (_d, s) => (s as { mode?: string })?.mode === 'manual' },
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      admin: { condition: (_d, s) => (s as { mode?: string })?.mode === 'category' },
    },
    { name: 'limit', type: 'number', defaultValue: 6, min: 1, max: 24 },
  ],
};

const CollectionShowcase: Block = {
  slug: 'collectionShowcase',
  labels: { singular: 'Collection Showcase', plural: 'Collection Showcases' },
  fields: [
    { name: 'heading', type: 'text' },
    { name: 'collections', type: 'relationship', relationTo: 'collections', hasMany: true },
  ],
};

const TestimonialsBlock: Block = {
  slug: 'testimonialsBlock',
  labels: { singular: 'Testimonials', plural: 'Testimonials Blocks' },
  fields: [
    { name: 'heading', type: 'text' },
    {
      name: 'mode',
      type: 'select',
      defaultValue: 'featured',
      options: [
        { label: 'Featured testimonials', value: 'featured' },
        { label: 'Manually pick', value: 'manual' },
      ],
    },
    {
      name: 'testimonials',
      type: 'relationship',
      relationTo: 'testimonials',
      hasMany: true,
      admin: { condition: (_d, s) => (s as { mode?: string })?.mode === 'manual' },
    },
  ],
};

const TeamGridBlock: Block = {
  slug: 'teamGrid',
  labels: { singular: 'Team Grid', plural: 'Team Grids' },
  fields: [
    { name: 'heading', type: 'text' },
    { name: 'members', type: 'relationship', relationTo: 'team-members', hasMany: true },
  ],
};

const FeatureGrid: Block = {
  slug: 'featureGrid',
  labels: { singular: 'Feature Grid', plural: 'Feature Grids' },
  fields: [
    { name: 'heading', type: 'text' },
    {
      name: 'features',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'icon', type: 'upload', relationTo: 'media' },
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea' },
      ],
    },
  ],
};

const StatsStrip: Block = {
  slug: 'statsStrip',
  labels: { singular: 'Stats Strip', plural: 'Stats Strips' },
  fields: [
    {
      name: 'stats',
      type: 'array',
      minRows: 1,
      maxRows: 4,
      fields: [
        { name: 'value', type: 'text', required: true },
        { name: 'label', type: 'text', required: true },
      ],
    },
  ],
};

const CallToAction: Block = {
  slug: 'callToAction',
  labels: { singular: 'Call To Action', plural: 'Calls To Action' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'body', type: 'textarea' },
    { name: 'buttonLabel', type: 'text' },
    { name: 'buttonURL', type: 'text' },
  ],
};

const FAQ: Block = {
  slug: 'faq',
  labels: { singular: 'FAQ', plural: 'FAQ Blocks' },
  fields: [
    { name: 'heading', type: 'text' },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'question', type: 'text', required: true },
        { name: 'answer', type: 'textarea', required: true },
      ],
    },
  ],
};

const EmbedVideo: Block = {
  slug: 'embedVideo',
  labels: { singular: 'Embedded Video', plural: 'Embedded Videos' },
  fields: [
    { name: 'url', type: 'text', required: true, admin: { description: 'YouTube/Vimeo URL.' } },
    { name: 'caption', type: 'text' },
  ],
};

const ContactInfo: Block = {
  slug: 'contactInfo',
  labels: { singular: 'Contact Info', plural: 'Contact Info Blocks' },
  fields: [
    { name: 'heading', type: 'text' },
    { name: 'body', type: 'textarea' },
    {
      name: 'showMap',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Display the map from Site Settings (display-only in Phase 1).' },
    },
  ],
};

const Divider: Block = {
  slug: 'divider',
  labels: { singular: 'Divider', plural: 'Dividers' },
  fields: [
    {
      name: 'spacing',
      type: 'select',
      defaultValue: 'medium',
      options: [
        { label: 'Small', value: 'small' },
        { label: 'Medium', value: 'medium' },
        { label: 'Large', value: 'large' },
      ],
    },
  ],
};

const ReusableSection: Block = {
  slug: 'reusableSection',
  labels: { singular: 'Reusable Section', plural: 'Reusable Sections' },
  fields: [{ name: 'section', type: 'relationship', relationTo: 'sections', required: true }],
};

/** Blocks available inside reusable Sections (no nested ReusableSection). */
export const sectionBlocks: Block[] = [
  HeroBanner,
  RichTextBlock,
  MediaGallery,
  GemstoneShowcase,
  CollectionShowcase,
  TestimonialsBlock,
  TeamGridBlock,
  FeatureGrid,
  StatsStrip,
  CallToAction,
  FAQ,
  EmbedVideo,
  ContactInfo,
  Divider,
];

/** Blocks available on Pages (sections can be embedded for reuse). */
export const pageBlocks: Block[] = [...sectionBlocks, ReusableSection];
