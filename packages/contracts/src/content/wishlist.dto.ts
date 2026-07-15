import { z } from 'zod';

import { gemstoneCardDtoSchema } from './catalog.dto';

/** Persisted wishlist row — full card snapshot so `/wishlist` can render without a round-trip. */
export const wishlistItemDtoSchema = gemstoneCardDtoSchema.extend({
  addedAt: z.string().optional(),
});

export const wishlistDtoSchema = z.object({
  items: z.array(wishlistItemDtoSchema),
  updatedAt: z.string().optional(),
});

export type WishlistItemDto = z.infer<typeof wishlistItemDtoSchema>;
export type WishlistDto = z.infer<typeof wishlistDtoSchema>;
