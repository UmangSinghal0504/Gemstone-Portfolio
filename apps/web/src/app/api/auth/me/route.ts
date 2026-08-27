import { NextResponse } from 'next/server';

import { authErrorResponse } from '../../../../lib/auth/http';
import { getStorefrontAuthServices } from '../../../../lib/auth/services';

export const dynamic = 'force-dynamic';

export async function GET(): Promise<NextResponse> {
  try {
    const { auth } = await getStorefrontAuthServices();
    const customer = await auth.getSession();
    return NextResponse.json({ customer }, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}
