import { z } from 'zod';

/**
 * Public contract for the system health endpoint.
 *
 * DTOs live here (not in core, not in adapters) so the frontend and any future
 * client (mobile app, integrations) depend on one stable, validated shape that
 * is independent of Payload's internal structures. See PROJECT_RULES.md §6.
 */
export const healthResponseSchema = z.object({
  status: z.enum(['ok', 'degraded']),
  app: z.object({
    name: z.string(),
    phase: z.string(),
  }),
  cms: z.object({
    configured: z.boolean(),
    provider: z.string(),
  }),
  checkedAt: z.string(),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;
