import { z } from 'zod';

import { seoMetadataDtoSchema } from './seo.dto';

/** Block payloads are expanded in Phase 2.1b. */
export const pageBlockDtoSchema = z.object({
  type: z.string(),
  id: z.string(),
  data: z.record(z.unknown()),
});

export const pageDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  slug: z.string(),
  layout: z.array(pageBlockDtoSchema),
  seo: seoMetadataDtoSchema.optional(),
  publishedAt: z.string().datetime().optional(),
});

export type PageBlockDto = z.infer<typeof pageBlockDtoSchema>;
export type PageDto = z.infer<typeof pageDtoSchema>;
