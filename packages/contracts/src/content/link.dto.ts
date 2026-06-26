import { z } from 'zod';

export const resolvedLinkDtoSchema = z.object({
  label: z.string(),
  href: z.string(),
  openInNewTab: z.boolean(),
});

export type ResolvedLinkDto = z.infer<typeof resolvedLinkDtoSchema>;
