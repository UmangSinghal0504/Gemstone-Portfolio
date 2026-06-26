import { z } from 'zod';

/** Responsive URL set for a media asset (transport- and CMS-neutral). */
export const mediaAssetUrlsSchema = z.object({
  original: z.string().url(),
  thumbnail: z.string().url().optional(),
  small: z.string().url().optional(),
  medium: z.string().url().optional(),
  large: z.string().url().optional(),
  webp: z.string().url().optional(),
  avif: z.string().url().optional(),
});

export const mediaAssetDtoSchema = z.object({
  id: z.string(),
  alt: z.string(),
  caption: z.string().optional(),
  kind: z.enum(['image', 'video', 'document']),
  width: z.number().optional(),
  height: z.number().optional(),
  aspectRatio: z.number().optional(),
  dominantColor: z.string().optional(),
  urls: mediaAssetUrlsSchema,
});

export type MediaAssetDto = z.infer<typeof mediaAssetDtoSchema>;
