import { randomBytes } from 'node:crypto';

import type {
  CustomerDto,
  UpdateCustomerProfileInput,
  WishlistItemDto,
} from '@gemstone/contracts';
import type { CustomerRepositoryPort, UpsertGoogleCustomerInput } from '@gemstone/core';

import { getPayloadClient } from '../transport/payload-client';

/** Until payload-types regenerate after Customers collection ships. */
const CUSTOMERS = 'customers' as never;

function asString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined;
}

function asBoolean(value: unknown): boolean | undefined {
  return typeof value === 'boolean' ? value : undefined;
}

function parseComparedSlugs(raw: unknown): string[] | undefined {
  if (typeof raw !== 'string' || !raw.trim()) return undefined;
  const slugs = [
    ...new Set(
      raw
        .split(',')
        .map((slug) => slug.trim())
        .filter(Boolean),
    ),
  ].slice(0, 4);
  return slugs.length > 0 ? slugs : undefined;
}

function parseWishlistItems(raw: unknown): WishlistItemDto[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is WishlistItemDto => {
    if (!item || typeof item !== 'object') return false;
    const row = item as WishlistItemDto;
    return Boolean(row.id && row.slug && row.name && row.featuredImage);
  });
}

function mapCustomer(doc: Record<string, unknown>): CustomerDto {
  const email = asString(doc.email);
  const name = asString(doc.name);
  const id = doc.id != null ? String(doc.id) : '';
  if (!email || !name || !id) {
    throw new Error('Invalid customer document');
  }

  return {
    id,
    email,
    name,
    googleId: asString(doc.googleId),
    profileImage: asString(doc.profileImage),
    phone: asString(doc.phone),
    country: asString(doc.country),
    preferredContact: asString(doc.preferredContact) as CustomerDto['preferredContact'],
    newsletterOptIn: asBoolean(doc.newsletterOptIn),
    emailVerified: asBoolean(doc.emailVerified),
    active: asBoolean(doc.active) ?? true,
    lastComparedSlugs: parseComparedSlugs(doc.lastComparedSlugs),
    preferences:
      doc.preferences && typeof doc.preferences === 'object' && !Array.isArray(doc.preferences)
        ? (doc.preferences as Record<string, unknown>)
        : undefined,
    createdAt: asString(doc.createdAt),
    updatedAt: asString(doc.updatedAt),
  };
}

/**
 * Payload customer repository — Google identity upsert + wishlist.
 * Passwords are not used for storefront sign-in (Auth.js owns sessions).
 */
export function createPayloadCustomerRepository(): CustomerRepositoryPort {
  return {
    async findById(id) {
      const payload = await getPayloadClient();
      try {
        const doc = await payload.findByID({
          collection: CUSTOMERS,
          id,
          depth: 0,
          overrideAccess: true,
        });
        return mapCustomer(doc as unknown as Record<string, unknown>);
      } catch {
        return null;
      }
    },

    async findByGoogleId(googleId) {
      const payload = await getPayloadClient();
      const result = await payload.find({
        collection: CUSTOMERS,
        where: { googleId: { equals: googleId } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      });
      const doc = result.docs[0] as Record<string, unknown> | undefined;
      return doc ? mapCustomer(doc) : null;
    },

    async upsertFromGoogle(input: UpsertGoogleCustomerInput) {
      const payload = await getPayloadClient();
      const email = input.email.toLowerCase();

      const byGoogle = await payload.find({
        collection: CUSTOMERS,
        where: { googleId: { equals: input.googleId } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      });

      if (byGoogle.docs[0]) {
        const updated = await payload.update({
          collection: CUSTOMERS,
          id: byGoogle.docs[0].id,
          data: {
            email,
            name: input.name,
            profileImage: input.profileImage,
            emailVerified: true,
          },
          overrideAccess: true,
        });
        return mapCustomer(updated as unknown as Record<string, unknown>);
      }

      const byEmail = await payload.find({
        collection: CUSTOMERS,
        where: { email: { equals: email } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      });

      if (byEmail.docs[0]) {
        const updated = await payload.update({
          collection: CUSTOMERS,
          id: byEmail.docs[0].id,
          data: {
            googleId: input.googleId,
            name: input.name,
            profileImage: input.profileImage,
            emailVerified: true,
          },
          overrideAccess: true,
        });
        return mapCustomer(updated as unknown as Record<string, unknown>);
      }

      // Payload auth collections still require a password field; generate an unusable secret.
      const unusablePassword = `oauth:${randomBytes(32).toString('hex')}`;
      const created = await payload.create({
        collection: CUSTOMERS,
        data: {
          email,
          password: unusablePassword,
          name: input.name,
          googleId: input.googleId,
          profileImage: input.profileImage,
          emailVerified: true,
          active: true,
          wishlistItems: [],
        },
        overrideAccess: true,
      });
      return mapCustomer(created as unknown as Record<string, unknown>);
    },

    async updateProfile(customerId: string, input: UpdateCustomerProfileInput) {
      const payload = await getPayloadClient();
      const data: Record<string, unknown> = {};
      if (input.name !== undefined) data.name = input.name;
      if (input.phone !== undefined) data.phone = input.phone;
      if (input.country !== undefined) data.country = input.country;
      if (input.preferredContact !== undefined) data.preferredContact = input.preferredContact;
      if (input.newsletterOptIn !== undefined) data.newsletterOptIn = input.newsletterOptIn;
      if (input.preferences !== undefined) data.preferences = input.preferences;
      if (input.lastComparedSlugs !== undefined) {
        data.lastComparedSlugs = input.lastComparedSlugs.join(',');
      }

      const updated = await payload.update({
        collection: CUSTOMERS,
        id: customerId,
        data,
        overrideAccess: true,
      });
      return mapCustomer(updated as unknown as Record<string, unknown>);
    },

    async getWishlist(customerId: string) {
      const payload = await getPayloadClient();
      const doc = await payload.findByID({
        collection: CUSTOMERS,
        id: customerId,
        depth: 0,
        overrideAccess: true,
      });
      return parseWishlistItems((doc as { wishlistItems?: unknown }).wishlistItems);
    },

    async saveWishlist(customerId: string, items: WishlistItemDto[]) {
      const payload = await getPayloadClient();
      const updated = await payload.update({
        collection: CUSTOMERS,
        id: customerId,
        data: { wishlistItems: items },
        overrideAccess: true,
      });
      return parseWishlistItems((updated as { wishlistItems?: unknown }).wishlistItems);
    },
  };
}

/** @deprecated Use createPayloadCustomerRepository */
export const createPayloadAuthRepository = createPayloadCustomerRepository;
