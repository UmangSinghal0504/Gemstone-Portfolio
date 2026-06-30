import type { GlobalConfig } from 'payload';
import { anyone, isAdmin } from '../access';

/**
 * Site-wide settings. Expanded for long-term business needs: business info,
 * contact, social, maps, analytics, default currency, brand assets, maintenance
 * mode, and default SEO. Read by anyone (the public site needs it); edited by
 * admins/owner only.
 */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  admin: { group: 'System' },
  access: { read: anyone, update: isAdmin },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Business',
          fields: [
            { name: 'businessName', type: 'text', required: true },
            { name: 'legalName', type: 'text' },
            { name: 'tagline', type: 'text' },
            { name: 'foundedYear', type: 'number' },
            { name: 'description', type: 'textarea' },
          ],
        },
        {
          label: 'Contact',
          fields: [
            {
              type: 'group',
              name: 'contact',
              fields: [
                { name: 'email', type: 'email' },
                { name: 'phone', type: 'text' },
                { name: 'whatsapp', type: 'text' },
                { name: 'addressLine1', type: 'text' },
                { name: 'addressLine2', type: 'text' },
                { name: 'city', type: 'text' },
                { name: 'state', type: 'text', admin: { description: 'State or province.' } },
                { name: 'postalCode', type: 'text', admin: { description: 'ZIP or postal code.' } },
                { name: 'country', type: 'text' },
                { name: 'businessHours', type: 'textarea' },
              ],
            },
          ],
        },
        {
          label: 'Social',
          fields: [
            {
              name: 'social',
              type: 'array',
              labels: { singular: 'Social link', plural: 'Social links' },
              fields: [
                {
                  name: 'platform',
                  type: 'select',
                  required: true,
                  options: [
                    { label: 'Instagram', value: 'instagram' },
                    { label: 'Facebook', value: 'facebook' },
                    { label: 'LinkedIn', value: 'linkedin' },
                    { label: 'X / Twitter', value: 'x' },
                    { label: 'YouTube', value: 'youtube' },
                    { label: 'Pinterest', value: 'pinterest' },
                    { label: 'TikTok', value: 'tiktok' },
                  ],
                },
                { name: 'url', type: 'text', required: true },
              ],
            },
          ],
        },
        {
          label: 'Maps',
          fields: [
            {
              type: 'group',
              name: 'maps',
              fields: [
                { name: 'googleMapsEmbedURL', type: 'text' },
                { name: 'latitude', type: 'number' },
                { name: 'longitude', type: 'number' },
              ],
            },
          ],
        },
        {
          label: 'Analytics',
          fields: [
            {
              type: 'group',
              name: 'analytics',
              fields: [
                { name: 'googleAnalyticsId', type: 'text' },
                { name: 'googleTagManagerId', type: 'text' },
                { name: 'plausibleDomain', type: 'text' },
                { name: 'posthogKey', type: 'text' },
              ],
            },
          ],
        },
        {
          label: 'Commerce',
          fields: [
            {
              name: 'defaultCurrency',
              type: 'select',
              defaultValue: 'USD',
              options: [
                { label: 'USD', value: 'USD' },
                { label: 'EUR', value: 'EUR' },
                { label: 'GBP', value: 'GBP' },
                { label: 'AED', value: 'AED' },
                { label: 'LKR', value: 'LKR' },
                { label: 'INR', value: 'INR' },
              ],
            },
          ],
        },
        {
          label: 'Brand',
          fields: [
            {
              type: 'group',
              name: 'brand',
              fields: [
                { name: 'logo', type: 'upload', relationTo: 'media' },
                { name: 'logoDark', type: 'upload', relationTo: 'media' },
                { name: 'favicon', type: 'upload', relationTo: 'media' },
                { name: 'ogDefaultImage', type: 'upload', relationTo: 'media' },
              ],
            },
          ],
        },
        {
          label: 'Maintenance',
          fields: [
            {
              type: 'group',
              name: 'maintenanceMode',
              fields: [
                { name: 'enabled', type: 'checkbox', defaultValue: false },
                { name: 'message', type: 'textarea' },
              ],
            },
          ],
        },
        {
          label: 'Default SEO',
          fields: [
            {
              type: 'group',
              name: 'defaultSeo',
              fields: [
                {
                  name: 'metaTitleSuffix',
                  type: 'text',
                  admin: { description: 'e.g. " · House of Gems"' },
                },
                { name: 'metaDescription', type: 'textarea' },
                { name: 'ogImage', type: 'upload', relationTo: 'media' },
              ],
            },
          ],
        },
      ],
    },
  ],
};
