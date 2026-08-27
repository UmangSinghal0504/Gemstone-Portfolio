import config from '@payload-config';
import { getPayload } from 'payload';
import { NextResponse } from 'next/server';

import { analyticsDashboardSummarySchema } from '@gemstone/contracts';
import { getIntelligenceServices } from '@gemstone/runtime';

export const dynamic = 'force-dynamic';

function isStaffUser(user: unknown): boolean {
  if (!user || typeof user !== 'object') return false;
  const collection = (user as { collection?: string }).collection;
  const role = (user as { role?: string }).role;
  if (collection !== 'users') return false;
  // Analytics is admin-only (owner / admin). Editors use content tools, not BI.
  return role === 'owner' || role === 'admin';
}

/**
 * Admin-only BI summary.
 * Storefront must never call this — CMS staff session required.
 */
export async function GET(request: Request): Promise<NextResponse> {
  try {
    const payload = await getPayload({ config });
    const { user } = await payload.auth({ headers: request.headers });
    if (!isStaffUser(user)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { analytics } = await getIntelligenceServices();
    const summary = await analytics.getDashboardSummary();
    const body = analyticsDashboardSummarySchema.parse(summary);
    return NextResponse.json(body, {
      status: 200,
      headers: { 'Cache-Control': 'private, max-age=30' },
    });
  } catch (error) {
    console.error('[admin.analytics.summary]', error);
    return NextResponse.json({ error: 'Failed to load analytics summary' }, { status: 500 });
  }
}
