import type { CollectionConfig } from 'payload';
import { createFirstUserOrAdmin, fieldIsAdmin, isAdmin, isOwner, isStaff } from '../access';

/**
 * Staff accounts (Owner / Admin / Editor; Sales & Customer reserved for later
 * phases). Auth hardening: login attempt limits + lockout + short-lived tokens
 * (SECURITY.md). Customer accounts are intentionally NOT implemented in Phase 1.
 */
export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    tokenExpiration: 2 * 60 * 60,
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role', 'active'],
    group: 'System',
  },
  access: {
    read: isStaff,
    create: createFirstUserOrAdmin,
    update: isAdmin,
    delete: isOwner,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      options: [
        { label: 'Owner', value: 'owner' },
        { label: 'Admin', value: 'admin' },
        { label: 'Editor', value: 'editor' },
        { label: 'Sales (reserved)', value: 'sales' },
        { label: 'Customer (reserved)', value: 'customer' },
      ],
      access: { update: fieldIsAdmin },
      validate: (val: unknown, options: unknown) => {
        const user = (options as { req?: { user?: { role?: string } | null } } | undefined)?.req
          ?.user;
        // The owner role may only be assigned by an existing owner. The very
        // first account (bootstrap) has no authenticated user, so it is allowed
        // to become the owner.
        if (val === 'owner' && user && user.role !== 'owner') {
          return 'Only an owner can assign the owner role.';
        }
        return true;
      },
    },
    { name: 'avatar', type: 'upload', relationTo: 'media' },
    { name: 'active', type: 'checkbox', defaultValue: true },
    {
      name: 'lastLoginAt',
      type: 'date',
      admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
  ],
};
