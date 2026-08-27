import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function gone(feature: string): NextResponse {
  return NextResponse.json(
    {
      error: `${feature} is no longer available. Please continue with Google.`,
      code: 'GONE',
    },
    { status: 410 },
  );
}

/** Password registration retired — Google Sign-In only (Phase 3.9A). */
export async function POST(): Promise<NextResponse> {
  return gone('Email/password registration');
}
