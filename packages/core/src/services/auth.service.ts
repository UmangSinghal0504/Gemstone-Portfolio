import {
  updateCustomerProfileInputSchema,
  type CustomerDto,
  type UpdateCustomerProfileInput,
  type WishlistItemDto,
} from '@gemstone/contracts';

import type {
  CustomerRepositoryPort,
  IdentityProfile,
  IdentityProviderPort,
  UpsertGoogleCustomerInput,
} from '../ports/auth.port';
import type { InquiryRepositoryPort } from '../ports/content.ports';

export class AuthError extends Error {
  constructor(
    message: string,
    readonly code:
      | 'VALIDATION'
      | 'UNAUTHORIZED'
      | 'INACTIVE'
      | 'CONFLICT'
      | 'NOT_FOUND'
      | 'RATE_LIMIT'
      | 'UNKNOWN' = 'UNKNOWN',
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

export interface CustomerServiceDeps {
  customers: CustomerRepositoryPort;
}

/** Customer profile & wishlist persistence (server-only). */
export function createCustomerService({ customers }: CustomerServiceDeps) {
  return {
    upsertFromGoogle(input: UpsertGoogleCustomerInput): Promise<CustomerDto> {
      return customers.upsertFromGoogle(input);
    },

    findById(id: string): Promise<CustomerDto | null> {
      return customers.findById(id);
    },

    updateProfile(customerId: string, input: UpdateCustomerProfileInput): Promise<CustomerDto> {
      return customers.updateProfile(customerId, input);
    },

    getWishlist(customerId: string): Promise<WishlistItemDto[]> {
      return customers.getWishlist(customerId);
    },

    saveWishlist(customerId: string, items: WishlistItemDto[]): Promise<WishlistItemDto[]> {
      return customers.saveWishlist(customerId, items);
    },
  };
}

export type CustomerService = ReturnType<typeof createCustomerService>;

export interface SessionServiceDeps {
  identity: IdentityProviderPort;
}

/** Session façade over IdentityProviderPort (Auth.js adapter). */
export function createSessionService({ identity }: SessionServiceDeps) {
  return {
    getIdentity(): Promise<IdentityProfile | null> {
      return identity.getIdentity();
    },

    startGoogleSignIn(callbackUrl: string): Promise<void> {
      return identity.startSignIn('google', callbackUrl);
    },

    destroy(): Promise<void> {
      return identity.signOut();
    },
  };
}

export type SessionService = ReturnType<typeof createSessionService>;

export interface AuthServiceDeps {
  identity: IdentityProviderPort;
  customers: CustomerRepositoryPort;
  inquiries: InquiryRepositoryPort;
}

/**
 * Storefront authentication orchestration (Google-first).
 * Never import from `@gemstone/core/client`. React never sees Auth.js.
 */
export function createAuthService({ identity, customers, inquiries }: AuthServiceDeps) {
  const customerService = createCustomerService({ customers });
  const sessionService = createSessionService({ identity });

  async function resolveCustomer(): Promise<CustomerDto | null> {
    const profile = await sessionService.getIdentity();
    if (!profile) return null;

    const customer = await customerService.upsertFromGoogle({
      googleId: profile.providerSubject,
      email: profile.email,
      name: profile.name,
      profileImage: profile.image,
    });

    if (customer.active === false) {
      throw new AuthError('This account is inactive.', 'INACTIVE');
    }
    return customer;
  }

  return {
    session: sessionService,
    customers: customerService,

    /** Begin Google OAuth (Auth.js redirect via IdentityProviderPort). */
    startGoogleSignIn(callbackUrl = '/account'): Promise<void> {
      const safe =
        callbackUrl.startsWith('/') && !callbackUrl.startsWith('//') ? callbackUrl : '/account';
      return sessionService.startGoogleSignIn(safe);
    },

    async logout(): Promise<void> {
      await sessionService.destroy();
    },

    async getSession(): Promise<CustomerDto | null> {
      try {
        return await resolveCustomer();
      } catch (error) {
        if (error instanceof AuthError && error.code === 'INACTIVE') throw error;
        return null;
      }
    },

    async requireSession(): Promise<CustomerDto> {
      const customer = await this.getSession();
      if (!customer) throw new AuthError('Please sign in to continue.', 'UNAUTHORIZED');
      return customer;
    },

    async updateProfile(input: unknown) {
      const customer = await this.requireSession();
      const parsed = updateCustomerProfileInputSchema.parse(input);
      return customerService.updateProfile(customer.id, parsed);
    },

    async getWishlist() {
      const customer = await this.requireSession();
      return customerService.getWishlist(customer.id);
    },

    async syncWishlist(items: WishlistItemDto[]) {
      const customer = await this.requireSession();
      return customerService.saveWishlist(customer.id, items);
    },

    async mergeWishlist(guestItems: WishlistItemDto[]) {
      const customer = await this.requireSession();
      const existing = await customerService.getWishlist(customer.id);
      const byId = new Map<string, WishlistItemDto>();
      for (const item of [...guestItems, ...existing]) {
        byId.set(item.id, item);
      }
      return customerService.saveWishlist(customer.id, [...byId.values()]);
    },

    async listConsultations(limit = 20) {
      const customer = await this.requireSession();
      return inquiries.listByEmail(customer.email, { limit });
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
