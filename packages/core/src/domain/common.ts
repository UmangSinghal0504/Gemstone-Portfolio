/**
 * Cross-cutting domain primitives shared by every content/business entity.
 *
 * These are owned by the application (NOT by any CMS). They encode the shared
 * conventions described in ARCHITECTURE.md §4 and PROJECT_RULES.md §5:
 * every content entity has an id, a publication status, visibility, ordering,
 * and audit timestamps.
 */

/** Publication lifecycle for any manageable content entity. */
export type PublicationStatus = 'draft' | 'published' | 'archived';

/** A unique identifier (UUID) for a domain entity. */
export type EntityId = string;

/**
 * Base shape every content/business entity extends.
 * Mirrors the shared DB column conventions so the schema stays portable.
 */
export interface BaseEntity {
  readonly id: EntityId;
  status: PublicationStatus;
  /** When true, the entity is hidden from public surfaces without being archived. */
  isHidden: boolean;
  /** Manual ordering position for reorderable lists. */
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
}

/** True when an entity should be visible to the public. */
export function isPubliclyVisible(entity: Pick<BaseEntity, 'status' | 'isHidden'>): boolean {
  return entity.status === 'published' && !entity.isHidden;
}
