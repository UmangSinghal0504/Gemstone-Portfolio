import { z } from 'zod';

export const redirectDtoSchema = z.object({
  from: z.string(),
  to: z.string(),
  type: z.enum(['301', '302']),
});

export type RedirectDto = z.infer<typeof redirectDtoSchema>;
