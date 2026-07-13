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

export const gemstoneDimensionsDtoSchema = z.object({
  length: z.number().optional(),
  width: z.number().optional(),
  depth: z.number().optional(),
});

export const gemstoneAttributesDtoSchema = z.object({
  caratWeight: z.number().optional(),
  color: z.string().optional(),
  clarity: z.string().optional(),
  cut: z.string().optional(),
  shape: z.string().optional(),
  dimensions: gemstoneDimensionsDtoSchema.optional(),
});

export const gemstoneOriginDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string().optional(),
  region: z.string().optional(),
  description: z.string().optional(),
  image: mediaAssetDtoSchema.optional(),
});

export const gemstoneTreatmentDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string().optional(),
  description: z.string().optional(),
});

export const gemstoneCertificateDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  certificateNumber: z.string().optional(),
  issueDate: z.string().optional(),
  summary: z.string().optional(),
  laboratoryName: z.string().optional(),
  document: mediaAssetDtoSchema,
});

export const gemstoneCollectionRefDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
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
  referenceCode: z.string().optional(),
  attributes: gemstoneAttributesDtoSchema.optional(),
  origin: gemstoneOriginDtoSchema.optional(),
  treatments: z.array(gemstoneTreatmentDtoSchema).optional(),
  certificates: z.array(gemstoneCertificateDtoSchema).optional(),
  collections: z.array(gemstoneCollectionRefDtoSchema).optional(),
  isInvestmentGrade: z.boolean().optional(),
  isRare: z.boolean().optional(),
});

export type CategoryDto = z.infer<typeof categoryDtoSchema>;
export type CollectionDto = z.infer<typeof collectionDtoSchema>;
export type CollectionDetailDto = z.infer<typeof collectionDetailDtoSchema>;
export type GemstoneCardDto = z.infer<typeof gemstoneCardDtoSchema>;
export type GemstoneDto = z.infer<typeof gemstoneDtoSchema>;
export type GemstoneAttributesDto = z.infer<typeof gemstoneAttributesDtoSchema>;
export type GemstoneOriginDto = z.infer<typeof gemstoneOriginDtoSchema>;
export type GemstoneTreatmentDto = z.infer<typeof gemstoneTreatmentDtoSchema>;
export type GemstoneCertificateDto = z.infer<typeof gemstoneCertificateDtoSchema>;
export type GemstoneCollectionRefDto = z.infer<typeof gemstoneCollectionRefDtoSchema>;
