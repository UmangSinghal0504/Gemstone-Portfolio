import { z } from 'zod';

import { mediaAssetDtoSchema } from './media.dto';
import { seoMetadataDtoSchema } from './seo.dto';

export const blogPostCardDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  slug: z.string(),
  excerpt: z.string().optional(),
  featuredImage: mediaAssetDtoSchema.optional(),
  publishedAt: z.string().datetime().optional(),
});

export const blogPostDtoSchema = blogPostCardDtoSchema.extend({
  contentHtml: z.string().optional(),
  seo: seoMetadataDtoSchema.optional(),
});

export type BlogPostCardDto = z.infer<typeof blogPostCardDtoSchema>;
export type BlogPostDto = z.infer<typeof blogPostDtoSchema>;
