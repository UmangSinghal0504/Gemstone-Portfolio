import type { Access, CollectionConfig, FieldAccess } from 'payload';

import { isOwner } from '../access';

/**
 * Storefront customers — separate identity domain from staff `users` (SECURITY.md).
 * Storefront sign-in is Google via Auth.js (Phase 3.9A). Payload `auth` remains for
 * credential storage compatibility; passwords are not used for public login.
 */
function isCustomersCollectionUser(user: unknown): boolean {
  return Boolean(user && (user as { collection?: string }).collection === 'customers');
}

const isAuthenticatedCustomer: Access = ({ req: { user } }) => {
  if (!user) return false;
  if (isCustomersCollectionUser(user)) {
    return { id: { equals: user.id } };
  }
  const role = (user as { role?: string }).role;
  return role === 'owner' || role === 'admin';
};

const staffMayUpdateActive: FieldAccess = ({ req: { user } }) => {
  const role = (user as { role?: string } | null | undefined)?.role;
  return role === 'owner' || role === 'admin';
};

export const Customers: CollectionConfig = {
  slug: 'customers',
  auth: {
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    /** Absolute session lifetime (seconds). */
    tokenExpiration: 7 * 24 * 60 * 60,
    verify: false,
    forgotPassword: {
      generateEmailHTML: () =>
        '<p>Use the password reset link from the storefront. Email delivery is wired via AuthService when a provider is configured.</p>',
      generateEmailSubject: () => 'Reset your password',
    },
  },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'active', 'updatedAt'],
    group: 'Operations',
  },
  access: {
    admin: ({ req: { user } }) =>
      Boolean(user && (user as { collection?: string }).collection === 'users'),
    read: isAuthenticatedCustomer,
    create: () => false,
    update: isAuthenticatedCustomer,
    delete: isOwner,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'googleId',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        description: 'Google subject (sub). Primary storefront identity (Phase 3.9A).',
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'profileImage',
      type: 'text',
      admin: { description: 'Google profile image URL.', position: 'sidebar' },
    },
    { name: 'phone', type: 'text' },
    { name: 'country', type: 'text' },
    {
      name: 'preferredContact',
      type: 'select',
      options: [
        { label: 'Email', value: 'email' },
        { label: 'Phone', value: 'phone' },
        { label: 'WhatsApp', value: 'whatsapp' },
      ],
    },
    { name: 'newsletterOptIn', type: 'checkbox', defaultValue: false },
    {
      name: 'emailVerified',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Reserved for future email verification flow.',
        position: 'sidebar',
      },
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar' },
      access: { update: staffMayUpdateActive },
    },
    {
      name: 'wishlistItems',
      type: 'json',
      admin: {
        description: 'Synced wishlist card snapshots (Phase 3.9).',
        position: 'sidebar',
      },
    },
    {
      name: 'lastComparedSlugs',
      type: 'text',
      admin: {
        description: 'Comma-separated last comparison slugs.',
        position: 'sidebar',
      },
    },
    {
      name: 'preferences',
      type: 'json',
      admin: { description: 'Free-form customer preferences.', position: 'sidebar' },
    },
  ],
};
