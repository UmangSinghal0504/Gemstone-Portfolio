import { NextResponse } from 'next/server';
import { getServices } from '@gemstone/runtime';
import { healthResponseSchema } from '@gemstone/contracts';

/**
 * Health endpoint.
 *
 * Demonstrates the full Hexagonal flow end-to-end:
 *   route (frontend) -> @gemstone/runtime (composition root)
 *        -> core HealthService -> CmsStatusPort -> Payload adapter
 * and validates the output against the stable @gemstone/contracts DTO.
 *
 * Note the frontend imports ONLY runtime + contracts — never the adapter or
 * Payload directly (enforced by the ESLint boundary rule).
 */
export const dynamic = 'force-dynamic';

export async function GET() {
  const { health } = getServices();
  const result = await health.getSystemHealth();

  // Validate against the public contract before responding.
  const body = healthResponseSchema.parse(result);

  return NextResponse.json(body, { status: 200 });
}
