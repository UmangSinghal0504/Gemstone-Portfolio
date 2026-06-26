import { z } from 'zod';

export const seoMetadataDtoSchema = z.object({
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  ogImageUrl: z.string().url().optional(),
  canonicalUrl: z.string().url().optional(),
  noIndex: z.boolean().optional(),
});

export type SeoMetadataDto = z.infer<typeof seoMetadataDtoSchema>;
