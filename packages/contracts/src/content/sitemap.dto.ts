import { z } from 'zod';

export const sitemapEntryDtoSchema = z.object({
  path: z.string(),
  lastModified: z.string().datetime().optional(),
  changeFrequency: z
    .enum(['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never'])
    .optional(),
  priority: z.number().min(0).max(1).optional(),
  noIndex: z.boolean().optional(),
});

export type SitemapEntryDto = z.infer<typeof sitemapEntryDtoSchema>;

export const robotsPolicyDtoSchema = z.object({
  allowAll: z.boolean(),
  disallowPaths: z.array(z.string()),
  sitemapUrl: z.string().url(),
});

export type RobotsPolicyDto = z.infer<typeof robotsPolicyDtoSchema>;
