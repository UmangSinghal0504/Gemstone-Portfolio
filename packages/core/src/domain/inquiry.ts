/**
 * Customer inquiry domain types (Phase 3.1A).
 *
 * Owned by the application — not by Payload or any adapter.
 */

/** Kind of customer inquiry submitted through the platform. */
export type InquiryType = 'general' | 'gemstone' | 'consultation' | 'quote';

/** Staff workflow status for an inquiry record. */
export type InquiryStatus =
  | 'new'
  | 'acknowledged'
  | 'in_progress'
  | 'quoted'
  | 'completed'
  | 'closed';

/** Default status assigned when a new inquiry is created. */
export const INQUIRY_DEFAULT_STATUS: InquiryStatus = 'new';

/** Optional inquiry relationship fields validated before persistence. */
export type InquiryRelationshipField = 'gemstone' | 'collection' | 'category';

/** Thrown when a client-supplied relationship ID does not exist. */
export class InvalidInquiryRelationshipError extends Error {
  readonly field: InquiryRelationshipField;

  constructor(field: InquiryRelationshipField) {
    super(`Invalid ${field}.`);
    this.name = 'InvalidInquiryRelationshipError';
    this.field = field;
  }
}
