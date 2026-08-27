import { NextResponse } from 'next/server';

import { authErrorResponse } from '../../../../lib/auth/http';
import { getStorefrontAuthServices } from '../../../../lib/auth/services';

export const dynamic = 'force-dynamic';

export async function POST(): Promise<NextResponse> {
  try {
    const { auth } = await getStorefrontAuthServices();
    await auth.logout();
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}
