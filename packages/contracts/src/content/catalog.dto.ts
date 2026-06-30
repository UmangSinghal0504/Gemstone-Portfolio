import { z } from 'zod';

import { mediaAssetDtoSchema } from './media.dto';
import { seoMetadataDtoSchema } from './seo.dto';

export const categoryDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  description: z.string().optional(),
});

export const collectionDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  subtitle: z.string().optional(),
  coverImage: mediaAssetDtoSchema.optional(),
  featured: z.boolean().optional(),
  seo: seoMetadataDtoSchema.optional(),
});

export const gemstoneCardDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  shortDescription: z.string().optional(),
  featuredImage: mediaAssetDtoSchema,
  categoryName: z.string().optional(),
  categorySlug: z.string().optional(),
  priceOnRequest: z.boolean(),
  availability: z.enum(['available', 'reserved', 'sold', 'archived']).optional(),
});

export const collectionDetailDtoSchema = collectionDtoSchema.extend({
  gemstones: z.array(gemstoneCardDtoSchema),
});

export const gemstoneDtoSchema = gemstoneCardDtoSchema.extend({
  descriptionHtml: z.string().optional(),
  seo: seoMetadataDtoSchema.optional(),
  relatedGemstones: z.array(gemstoneCardDtoSchema).optional(),
  /** Additional gallery images (featured image is separate and always first in the UI). */
  galleryImages: z.array(mediaAssetDtoSchema).optional(),
  /** 360° spin video upload from CMS media group. */
  video360: mediaAssetDtoSchema.optional(),
  /** Optional YouTube watch or embed URL. */
  youtubeVideoUrl: z.string().optional(),
});

export type CategoryDto = z.infer<typeof categoryDtoSchema>;
export type CollectionDto = z.infer<typeof collectionDtoSchema>;
export type CollectionDetailDto = z.infer<typeof collectionDetailDtoSchema>;
export type GemstoneCardDto = z.infer<typeof gemstoneCardDtoSchema>;
export type GemstoneDto = z.infer<typeof gemstoneDtoSchema>;
