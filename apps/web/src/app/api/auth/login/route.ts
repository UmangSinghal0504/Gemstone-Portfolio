import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/** Password login retired — use GET /api/auth/google (Phase 3.9A). */
export async function POST(): Promise<NextResponse> {
  return NextResponse.json(
    {
      error: 'Email/password sign-in is no longer available. Please continue with Google.',
      code: 'GONE',
    },
    { status: 410 },
  );
}
