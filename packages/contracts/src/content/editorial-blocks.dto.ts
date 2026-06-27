import { z } from 'zod';

import { mediaAssetDtoSchema } from './media.dto';

export const testimonialDtoSchema = z.object({
  id: z.string(),
  authorName: z.string(),
  authorTitle: z.string().optional(),
  authorPhoto: mediaAssetDtoSchema.optional(),
  quote: z.string(),
  rating: z.number().min(1).max(5).optional(),
});

export const teamMemberDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: z.string(),
  bioHtml: z.string().optional(),
  photo: mediaAssetDtoSchema.optional(),
});

export type TestimonialDto = z.infer<typeof testimonialDtoSchema>;
export type TeamMemberDto = z.infer<typeof teamMemberDtoSchema>;
