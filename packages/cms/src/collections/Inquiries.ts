import type { CollectionConfig } from 'payload';

import { isAdmin } from '../access';
import { auditBeforeChange, auditFields } from '../fields/audit';

/**
 * Customer inquiry records (Phase 3.1A + 3.6 consultation extensions).
 *
 * Creation is blocked on the public REST API; the application creates inquiries
 * via Payload Local API with overrideAccess from InquiryService.
 */
export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  admin: {
    useAsTitle: 'referenceNumber',
    group: 'Operations',
    defaultColumns: ['referenceNumber', 'inquiryType', 'status', 'name', 'email', 'createdAt'],
  },
  access: {
    read: isAdmin,
    create: () => false,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: { beforeChange: [auditBeforeChange] },
  fields: [
    {
      name: 'referenceNumber',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { readOnly: true },
    },
    {
      name: 'inquiryType',
      type: 'select',
      required: true,
      options: [
        { label: 'General', value: 'general' },
        { label: 'Gemstone', value: 'gemstone' },
        { label: 'Consultation', value: 'consultation' },
        { label: 'Quote', value: 'quote' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Acknowledged', value: 'acknowledged' },
        { label: 'In Progress', value: 'in_progress' },
        { label: 'Quoted', value: 'quoted' },
        { label: 'Completed', value: 'completed' },
        { label: 'Closed', value: 'closed' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text' },
    { name: 'company', type: 'text' },
    { name: 'country', type: 'text' },
    { name: 'message', type: 'textarea', required: true },
    {
      name: 'consultationPurpose',
      type: 'select',
      options: [
        { label: 'Investment', value: 'investment' },
        { label: 'Jewellery', value: 'jewellery' },
        { label: 'Collection', value: 'collection' },
        { label: 'Astrology', value: 'astrology' },
        { label: 'Gift', value: 'gift' },
        { label: 'Other', value: 'other' },
      ],
      admin: { description: 'Consultation intent (Phase 3.6).' },
    },
    {
      name: 'budget',
      type: 'text',
      admin: { description: 'Stated budget range.' },
    },
    {
      name: 'preferredDate',
      type: 'date',
      admin: { date: { pickerAppearance: 'dayOnly' } },
    },
    { name: 'preferredTime', type: 'text' },
    {
      name: 'preferredContact',
      type: 'select',
      options: [
        { label: 'Email', value: 'email' },
        { label: 'Phone', value: 'phone' },
        { label: 'WhatsApp', value: 'whatsapp' },
      ],
    },
    { name: 'referenceCode', type: 'text' },
    { name: 'preferredGemstone', type: 'text' },
    { name: 'preferredCollection', type: 'text' },
    { name: 'whatsappPreferred', type: 'checkbox', defaultValue: false },
    { name: 'newsletterOptIn', type: 'checkbox', defaultValue: false },
    {
      name: 'inquirySource',
      type: 'select',
      index: true,
      options: [
        { label: 'Consultation page', value: 'consultation_page' },
        { label: 'Contact page', value: 'contact_page' },
        { label: 'Gemstone detail', value: 'gemstone_detail' },
        { label: 'Collection detail', value: 'collection_detail' },
        { label: 'Compare', value: 'compare' },
        { label: 'Search', value: 'search' },
        { label: 'Homepage', value: 'homepage' },
        { label: 'Other', value: 'other' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'sourcePath', type: 'text', admin: { position: 'sidebar' } },
    { name: 'sourceSearchQuery', type: 'text', admin: { position: 'sidebar' } },
    { name: 'sourceGemstoneSlug', type: 'text', admin: { position: 'sidebar' } },
    { name: 'sourceCollectionSlug', type: 'text', admin: { position: 'sidebar' } },
    { name: 'utmSource', type: 'text', admin: { position: 'sidebar' } },
    { name: 'utmMedium', type: 'text', admin: { position: 'sidebar' } },
    { name: 'utmCampaign', type: 'text', admin: { position: 'sidebar' } },
    {
      name: 'gemstone',
      type: 'relationship',
      relationTo: 'gemstones',
      admin: { description: 'Optional related gemstone.' },
    },
    {
      name: 'collection',
      type: 'relationship',
      relationTo: 'collections',
      admin: { description: 'Optional related collection.' },
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      admin: { description: 'Optional related category.' },
    },
    {
      name: 'comparedGemstones',
      type: 'relationship',
      relationTo: 'gemstones',
      hasMany: true,
      admin: { description: 'Gemstones from a compare session (max 4).' },
    },
    { name: 'comparedGemstoneSlugs', type: 'text', admin: { readOnly: true } },
    ...auditFields,
  ],
};
