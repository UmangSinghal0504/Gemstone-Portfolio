/**
 * Port: CMS status.
 *
 * A minimal first port that lets the application ask the CMS layer whether it
 * is configured/ready — WITHOUT the core knowing anything about Payload.
 * In Phase 1 this package gains content-oriented ports (ContentRepository,
 * MediaRepository, etc.). Adapters implement these ports at the edge.
 */
export interface CmsStatus {
  /** Whether the CMS adapter is fully wired and ready to serve content. */
  readonly configured: boolean;
  /** The provider currently implementing the CMS layer (e.g., "payload"). */
  readonly provider: string;
}

export interface CmsStatusPort {
  getStatus(): Promise<CmsStatus>;
}
