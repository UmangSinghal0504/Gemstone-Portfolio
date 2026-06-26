/**
 * @gemstone/cms — the CMS schema layer (root entry: metadata only).
 *
 * IMPORTANT: this root entry deliberately imports NO Payload code so it can be
 * safely referenced by the Payload adapter (and, transitively, the Payload-free
 * public site) without ever pulling Payload into that bundle.
 *
 * The actual Payload schema (collections, globals, fields, access, hooks) is
 * exported from the `@gemstone/cms/schema` subpath, which is imported ONLY by
 * `apps/cms`. See PROJECT_RULES.md §2 and ADR-0006.
 */

/** The provider that currently implements the CMS layer. */
export const CMS_PROVIDER = 'payload' as const;

/**
 * Whether the Payload runtime has been wired up. Phase 1 implements the full
 * Payload schema + host, so this is now `true`.
 */
export const CMS_CONFIGURED = true;
