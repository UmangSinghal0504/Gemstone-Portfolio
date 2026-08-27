import { NextResponse } from 'next/server';

import { createInquiryApiResponseSchema } from '@gemstone/contracts';
import { InvalidInquiryRelationshipError } from '@gemstone/core';

import { getIntelligenceServices } from '@gemstone/runtime';

import {
  VISITOR_SESSION_COOKIE,
  visitorSessionCookieOptions,
} from '../../../lib/analytics/constants';
import { getOrCreateVisitorSessionId, readClientHints } from '../../../lib/analytics/session';
import { getContentServices } from '../../../lib/cms-services';

/**
 * Public customer inquiry API (Phase 3.1B).
 *
 * Browser → Next.js route → InquiryService → InquiryRepositoryPort → Payload adapter.
 * The frontend never talks to Payload or the database directly.
 */
export const dynamic = 'force-dynamic';

function methodNotAllowed(): NextResponse {
  return NextResponse.json(
    { error: 'Method Not Allowed' },
    { status: 405, headers: { Allow: 'POST' } },
  );
}

export function GET(): NextResponse {
  return methodNotAllowed();
}

export function PUT(): NextResponse {
  return methodNotAllowed();
}

export function PATCH(): NextResponse {
  return methodNotAllowed();
}

export function DELETE(): NextResponse {
  return methodNotAllowed();
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const { inquiries } = await getContentServices();
    const result = await inquiries.createInquiry(body);

    const responseBody = createInquiryApiResponseSchema.parse({
      success: result.success,
      referenceNumber: result.inquiry.referenceNumber,
      status: result.inquiry.status,
    });

    const { sessionId, isNew } = await getOrCreateVisitorSessionId();
    // Fire-and-forget intelligence — never blocks or fails the inquiry response.
    void (async () => {
      try {
        const { ingestion } = await getIntelligenceServices();
        await ingestion.trackServerEvent({
          sessionId,
          hints: readClientHints(request),
          source: 'api',
          event: {
            eventType: 'consultation_submit',
            page: '/consultation',
            entityType: 'consultation',
            entityId: result.inquiry.referenceNumber,
            payload: {
              v: 1,
              inquiryType: result.inquiry.inquiryType,
              referenceNumber: result.inquiry.referenceNumber,
            },
          },
        });
      } catch (error) {
        console.error('[analytics.consultation_submit]', error);
      }
    })();

    const response = NextResponse.json(responseBody, { status: 201 });
    if (isNew) {
      response.cookies.set(VISITOR_SESSION_COOKIE, sessionId, visitorSessionCookieOptions());
    }
    return response;
  } catch (error) {
    if (error instanceof InvalidInquiryRelationshipError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json({ error: 'Validation failed' }, { status: 400 });
    }

    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
