import type { Access, FieldAccess } from 'payload';

/**
 * Role-based access helpers (PROJECT_RULES.md §7, SECURITY.md).
 *
 * Roles: owner > admin > editor > sales (reserved) > customer (reserved).
 * Access functions return `true`/`false`, or a Payload `Where` query to
 * constrain which documents are visible (used for public draft-hiding).
 */

export type Role = 'owner' | 'admin' | 'editor' | 'sales' | 'customer';

const roleOf = (user: unknown): Role | undefined =>
  (user as { role?: Role } | null | undefined)?.role;

const hasRole =
  (...roles: Role[]): Access =>
  ({ req: { user } }) => {
    const role = roleOf(user);
    return role ? roles.includes(role) : false;
  };

/** Anyone, including anonymous visitors. */
export const anyone: Access = () => true;

/** Any authenticated staff user. */
export const isStaff: Access = ({ req: { user } }) => Boolean(user);

/** Owner or Admin. */
export const isAdmin: Access = hasRole('owner', 'admin');

/** Owner, Admin, or Editor (content authors). */
export const isAdminOrEditor: Access = hasRole('owner', 'admin', 'editor');

/** Owner only (most privileged actions, e.g. granting the owner role). */
export const isOwner: Access = hasRole('owner');

/**
 * Allows the very first account to be created while the users table is empty
 * (bootstrap), then locks creation down to Owner/Admin. This lets the initial
 * Owner be created via the admin UI or REST API without a seed script, while
 * remaining secure the moment an account exists.
 */
export const createFirstUserOrAdmin: Access = async (args) => {
  if (!args.req.user) {
    const { totalDocs } = await args.req.payload.count({ collection: 'users' });
    return totalDocs === 0;
  }
  return isAdmin(args);
};

/**
 * Public read of published documents only; staff can read drafts too.
 * Used on collections that have draft/publish enabled.
 */
export const publishedOrStaff: Access = ({ req: { user } }) => {
  if (user) return true;
  return {
    _status: { equals: 'published' },
  };
};

/**
 * Field-level access variants. Field access must return a boolean (it cannot
 * return a `Where` query like collection access), so these are typed as
 * `FieldAccess`.
 */
export const fieldIsStaff: FieldAccess = ({ req }) => Boolean(req.user);

export const fieldIsAdmin: FieldAccess = ({ req }) => {
  const role = roleOf(req.user);
  return role === 'owner' || role === 'admin';
};
