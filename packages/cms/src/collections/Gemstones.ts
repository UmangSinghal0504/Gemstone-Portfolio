import type { CollectionConfig } from 'payload';
import { fieldIsStaff, isAdmin, isAdminOrEditor, publishedOrStaff } from '../access';
import { slugField } from '../fields/slug';
import { seoField } from '../fields/seo';
import { publishedAtField } from '../fields/publishedAt';
import { auditBeforeChange, auditFields } from '../fields/audit';

/**
 * The catalogue centrepiece. In Phase 1 the platform runs in PORTFOLIO MODE:
 * gemstones default to "Price on Request" and pricing/availability are
 * display-only. Inventory, cart, orders and pricing logic are later phases —
 * the fields here are shaped so those phases need no migration.
 */
export const Gemstones: CollectionConfig = {
  slug: 'gemstones',
  admin: {
    useAsTitle: 'name',
    group: 'Catalog',
    defaultColumns: ['name', 'category', 'availability', 'featured', 'displayPriority'],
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
    {
      name: 'referenceCode',
      type: 'text',
      unique: true,
      index: true,
      admin: { position: 'sidebar', description: 'Internal reference / future SKU. Optional.' },
    },
    { name: 'shortDescription', type: 'textarea' },
    { name: 'description', type: 'richText' },

    // ── Classification ──────────────────────────────────────────────
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      required: true,
      index: true,
    },
    { name: 'collections', type: 'relationship', relationTo: 'collections', hasMany: true },
    { name: 'tags', type: 'relationship', relationTo: 'tags', hasMany: true },
    { name: 'origin', type: 'relationship', relationTo: 'origins' },
    { name: 'treatments', type: 'relationship', relationTo: 'treatments', hasMany: true },

    // ── Physical attributes ─────────────────────────────────────────
    {
      type: 'group',
      name: 'attributes',
      label: 'Attributes',
      fields: [
        { name: 'caratWeight', type: 'number', min: 0 },
        { name: 'color', type: 'text' },
        { name: 'clarity', type: 'text' },
        { name: 'cut', type: 'text' },
        {
          name: 'shape',
          type: 'select',
          options: [
            { label: 'Round', value: 'round' },
            { label: 'Oval', value: 'oval' },
            { label: 'Cushion', value: 'cushion' },
            { label: 'Emerald', value: 'emerald' },
            { label: 'Pear', value: 'pear' },
            { label: 'Marquise', value: 'marquise' },
            { label: 'Princess', value: 'princess' },
            { label: 'Heart', value: 'heart' },
            { label: 'Radiant', value: 'radiant' },
            { label: 'Asscher', value: 'asscher' },
            { label: 'Other', value: 'other' },
          ],
        },
        {
          type: 'group',
          name: 'dimensions',
          label: 'Dimensions (mm)',
          fields: [
            { name: 'length', type: 'number', min: 0 },
            { name: 'width', type: 'number', min: 0 },
            { name: 'depth', type: 'number', min: 0 },
          ],
        },
      ],
    },

    // ── Trust / certification ───────────────────────────────────────
    { name: 'certificates', type: 'relationship', relationTo: 'certificates', hasMany: true },

    // ── Media ───────────────────────────────────────────────────────
    {
      type: 'group',
      name: 'media',
      label: 'Media',
      fields: [
        { name: 'featuredImage', type: 'upload', relationTo: 'media', required: true },
        { name: 'gallery', type: 'upload', relationTo: 'media', hasMany: true },
        {
          name: 'video360',
          type: 'upload',
          relationTo: 'media',
          admin: { description: '360° spin video.' },
        },
        {
          name: 'youtubeVideo',
          type: 'text',
          admin: { description: 'Optional YouTube URL.' },
        },
      ],
    },

    // ── Commerce (display-only in Phase 1) ──────────────────────────
    {
      type: 'group',
      name: 'pricing',
      label: 'Pricing',
      admin: { description: 'Portfolio mode: defaults to Price on Request.' },
      fields: [
        { name: 'priceOnRequest', type: 'checkbox', defaultValue: true },
        {
          name: 'price',
          type: 'number',
          min: 0,
          admin: {
            condition: (_d, s) => (s as { priceOnRequest?: boolean })?.priceOnRequest === false,
          },
        },
        {
          name: 'currency',
          type: 'text',
          admin: {
            condition: (_d, s) => (s as { priceOnRequest?: boolean })?.priceOnRequest === false,
            description: 'ISO code, e.g. USD. Defaults to Site Settings.',
          },
        },
      ],
    },
    {
      name: 'availability',
      type: 'select',
      defaultValue: 'available',
      index: true,
      admin: { position: 'sidebar' },
      options: [
        { label: 'Available', value: 'available' },
        { label: 'Reserved', value: 'reserved' },
        { label: 'Sold', value: 'sold' },
        { label: 'Archived', value: 'archived' },
      ],
    },

    // ── Merchandising flags ─────────────────────────────────────────
    {
      name: 'visibility',
      type: 'select',
      defaultValue: 'public',
      index: true,
      admin: { position: 'sidebar', description: 'Controls listing exposure.' },
      options: [
        { label: 'Public', value: 'public' },
        { label: 'Unlisted (link only)', value: 'unlisted' },
        { label: 'Private (staff only)', value: 'private' },
      ],
    },
    {
      name: 'isInvestmentGrade',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    { name: 'isRare', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'featuredUntil',
      type: 'date',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly' },
        condition: (_d, s) => (s as { featured?: boolean })?.featured === true,
        description: 'Optional auto-expiry for the featured flag.',
      },
    },
    {
      name: 'displayPriority',
      type: 'number',
      defaultValue: 0,
      index: true,
      admin: { position: 'sidebar', description: 'Higher shows first in listings.' },
    },

    // ── Internal ────────────────────────────────────────────────────
    {
      name: 'supplier',
      type: 'relationship',
      relationTo: 'suppliers',
      access: { read: fieldIsStaff },
      admin: { position: 'sidebar', description: 'Internal only — never shown publicly.' },
    },

    seoField,
    publishedAtField,
    ...auditFields,
  ],
};
