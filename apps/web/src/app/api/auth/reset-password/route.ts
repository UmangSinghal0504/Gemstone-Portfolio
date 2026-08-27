import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(): Promise<NextResponse> {
  return NextResponse.json(
    {
      error: 'Password reset is unavailable. Continue with Google Sign-In.',
      code: 'GONE',
    },
    { status: 410 },
  );
}
