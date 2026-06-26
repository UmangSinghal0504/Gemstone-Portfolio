import type { CollectionBeforeChangeHook, Field } from 'payload';

/**
 * Audit trail (createdBy / updatedBy).
 *
 * Read-only relationship fields automatically maintained by `auditBeforeChange`.
 * Spread `auditFields` into a collection's `fields` and register
 * `auditBeforeChange` in its `hooks.beforeChange`.
 */
export const auditFields: Field[] = [
  {
    name: 'createdBy',
    type: 'relationship',
    relationTo: 'users',
    admin: { position: 'sidebar', readOnly: true },
    access: { update: () => false },
  },
  {
    name: 'updatedBy',
    type: 'relationship',
    relationTo: 'users',
    admin: { position: 'sidebar', readOnly: true },
    access: { update: () => false },
  },
];

export const auditBeforeChange: CollectionBeforeChangeHook = ({ req, operation, data }) => {
  const userId = req.user?.id;
  if (userId) {
    if (operation === 'create') {
      data.createdBy = userId;
    }
    data.updatedBy = userId;
  }
  return data;
};
