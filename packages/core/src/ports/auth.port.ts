import type {
  CustomerDto,
  UpdateCustomerProfileInput,
  WishlistItemDto,
} from '@gemstone/contracts';

/** Supported storefront identity providers (Auth.js behind the adapter). */
export type AuthProviderId = 'google';

/** Normalized identity from an OAuth provider — never Auth.js types. */
export type IdentityProfile = {
  provider: AuthProviderId;
  providerSubject: string;
  email: string;
  name: string;
  image?: string;
};

/**
 * Abstracts the authentication engine (Auth.js).
 * Application code depends on this port — never on Auth.js directly.
 */
export interface IdentityProviderPort {
  getIdentity(): Promise<IdentityProfile | null>;
  /**
   * Starts OAuth for the given provider (typically redirects; may not return).
   */
  startSignIn(provider: AuthProviderId, callbackUrl: string): Promise<void>;
  signOut(): Promise<void>;
}

export type UpsertGoogleCustomerInput = {
  googleId: string;
  email: string;
  name: string;
  profileImage?: string;
};

/**
 * Customer persistence for the storefront identity domain.
 * Staff `users` remain a separate Payload collection (SECURITY.md).
 */
export interface CustomerRepositoryPort {
  upsertFromGoogle(input: UpsertGoogleCustomerInput): Promise<CustomerDto>;
  findById(id: string): Promise<CustomerDto | null>;
  findByGoogleId(googleId: string): Promise<CustomerDto | null>;
  updateProfile(customerId: string, input: UpdateCustomerProfileInput): Promise<CustomerDto>;
  getWishlist(customerId: string): Promise<WishlistItemDto[]>;
  saveWishlist(customerId: string, items: WishlistItemDto[]): Promise<WishlistItemDto[]>;
}

/**
 * @deprecated Prefer CustomerRepositoryPort + IdentityProviderPort (Phase 3.9A).
 * Kept temporarily for adapter compatibility during cutover.
 */
export interface AuthRepositoryPort extends CustomerRepositoryPort {
  register?(input: unknown): Promise<{ customer: CustomerDto; token: string }>;
  login?(input: unknown): Promise<{ customer: CustomerDto; token: string }>;
  logout?(token: string): Promise<void>;
  getCustomerByToken?(token: string): Promise<CustomerDto | null>;
  requestPasswordReset?(input: unknown): Promise<void>;
  resetPassword?(input: unknown): Promise<void>;
}
