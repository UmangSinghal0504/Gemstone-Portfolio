import { NextResponse } from 'next/server';

import { IntelligenceIngestError } from '@gemstone/core';
import { getIntelligenceServices } from '@gemstone/runtime';

import { getStorefrontAuthServices } from '../../../../lib/auth/services';
import { getOrCreateVisitorSessionId, readClientHints } from '../../../../lib/analytics/session';
import {
  VISITOR_SESSION_COOKIE,
  visitorSessionCookieOptions,
} from '../../../../lib/analytics/constants';

export const dynamic = 'force-dynamic';

/**
 * Beacon ingest — validates, rate-limits, ensures visitor session,
 * publishes via EventBus (never called from React components directly for storage).
 */
export async function POST(request: Request): Promise<NextResponse> {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const hints = readClientHints(request);
    const { sessionId, isNew } = await getOrCreateVisitorSessionId();

    let customerId: string | null = null;
    try {
      const { auth } = await getStorefrontAuthServices();
      const customer = await auth.getSession();
      customerId = customer?.id ?? null;
    } catch {
      customerId = null;
    }

    const { ingestion } = await getIntelligenceServices();
    const result = await ingestion.ingest({
      body,
      sessionId,
      customerId,
      hints,
    });

    const response = NextResponse.json(
      { ok: true, accepted: result.accepted, sessionId: result.sessionId },
      { status: 202 },
    );
    if (isNew) {
      response.cookies.set(VISITOR_SESSION_COOKIE, sessionId, visitorSessionCookieOptions());
    }
    return response;
  } catch (error) {
    if (error instanceof IntelligenceIngestError) {
      const status = error.code === 'RATE_LIMIT' ? 429 : error.code === 'VALIDATION' ? 400 : 500;
      return NextResponse.json({ error: error.message, code: error.code }, { status });
    }
    console.error('[analytics.ingest]', error);
    return NextResponse.json({ error: 'Analytics ingest failed' }, { status: 500 });
  }
}
