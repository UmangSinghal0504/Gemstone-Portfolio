import type { CollectionConfig } from 'payload';
import { anyone, isAdmin, isAdminOrEditor } from '../access';
import { auditBeforeChange, auditFields } from '../fields/audit';
import { mediaMetadataBeforeChange } from '../hooks/media-metadata';

/**
 * Single upload collection for photos, videos, and documents (e.g. certificate
 * PDFs). Image renditions are generated for responsive delivery. Storage is the
 * local disk in development and S3-compatible (Cloudflare R2 / MinIO) when
 * configured via env — switching requires no schema change.
 */
export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    useAsTitle: 'alt',
    group: 'System',
  },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  upload: {
    mimeTypes: [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/avif',
      'video/mp4',
      'video/webm',
      'application/pdf',
    ],
    focalPoint: true,
    adminThumbnail: 'thumbnail',
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 400, position: 'centre' },
      { name: 'card', width: 768 },
      { name: 'hero', width: 1600 },
      { name: 'og', width: 1200, height: 630, position: 'centre' },
    ],
  },
  hooks: {
    beforeChange: [mediaMetadataBeforeChange, auditBeforeChange],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      admin: { description: 'Describe the image for accessibility and SEO.' },
    },
    { name: 'caption', type: 'text' },
    { name: 'credit', type: 'text', admin: { description: 'Photographer / source credit.' } },
    { name: 'copyrightOwner', type: 'text' },
    {
      name: 'license',
      type: 'select',
      options: [
        { label: 'All rights reserved', value: 'all-rights-reserved' },
        { label: 'CC BY', value: 'cc-by' },
        { label: 'CC BY-SA', value: 'cc-by-sa' },
        { label: 'CC0 / Public domain', value: 'cc0' },
        { label: 'Editorial use only', value: 'editorial' },
        { label: 'Other', value: 'other' },
      ],
    },
    {
      name: 'kind',
      type: 'select',
      admin: { position: 'sidebar', readOnly: true },
      options: [
        { label: 'Image', value: 'image' },
        { label: 'Video', value: 'video' },
        { label: 'Document', value: 'document' },
      ],
    },
    { name: 'imageWidth', type: 'number', admin: { position: 'sidebar', readOnly: true } },
    { name: 'imageHeight', type: 'number', admin: { position: 'sidebar', readOnly: true } },
    { name: 'dominantColor', type: 'text', admin: { position: 'sidebar', readOnly: true } },
    {
      name: 'fileHash',
      type: 'text',
      index: true,
      admin: { position: 'sidebar', readOnly: true },
    },
    ...auditFields,
  ],
};
