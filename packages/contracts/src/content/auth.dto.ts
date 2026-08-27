import { z } from 'zod';

import { preferredContactSchema } from './inquiry.dto';
import { wishlistItemDtoSchema } from './wishlist.dto';

export const customerRoleSchema = z.literal('customer');

export const customerDtoSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string(),
  googleId: z.string().optional(),
  profileImage: z.string().optional(),
  phone: z.string().optional(),
  country: z.string().optional(),
  preferredContact: preferredContactSchema.optional(),
  newsletterOptIn: z.boolean().optional(),
  emailVerified: z.boolean().optional(),
  active: z.boolean().optional(),
  lastComparedSlugs: z.array(z.string()).optional(),
  preferences: z.record(z.unknown()).optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const registerCustomerInputSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  password: z.string().min(8).max(128),
  phone: z.string().trim().max(50).optional(),
  country: z.string().trim().max(100).optional(),
  newsletterOptIn: z.boolean().optional(),
});

export const loginCustomerInputSchema = z.object({
  email: z.string().trim().email().max(320),
  password: z.string().min(1).max(128),
});

export const forgotPasswordInputSchema = z.object({
  email: z.string().trim().email().max(320),
});

export const resetPasswordInputSchema = z.object({
  token: z.string().trim().min(1),
  password: z.string().min(8).max(128),
});

export const updateCustomerProfileInputSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  phone: z.string().trim().max(50).optional(),
  country: z.string().trim().max(100).optional(),
  preferredContact: preferredContactSchema.optional(),
  newsletterOptIn: z.boolean().optional(),
  preferences: z.record(z.unknown()).optional(),
  lastComparedSlugs: z.array(z.string().trim().min(1)).max(4).optional(),
});

export const authSessionDtoSchema = z.object({
  customer: customerDtoSchema,
  /** Present after login/register; omitted on session me responses that already have a cookie. */
  token: z.string().optional(),
});

export const syncWishlistInputSchema = z.object({
  items: z.array(wishlistItemDtoSchema),
});

export type CustomerDto = z.infer<typeof customerDtoSchema>;
export type RegisterCustomerInput = z.infer<typeof registerCustomerInputSchema>;
export type LoginCustomerInput = z.infer<typeof loginCustomerInputSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordInputSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordInputSchema>;
export type UpdateCustomerProfileInput = z.infer<typeof updateCustomerProfileInputSchema>;
export type AuthSessionDto = z.infer<typeof authSessionDtoSchema>;
export type SyncWishlistInput = z.infer<typeof syncWishlistInputSchema>;
