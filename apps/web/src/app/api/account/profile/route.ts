import { NextResponse } from 'next/server';

import { authErrorResponse } from '../../../../lib/auth/http';
import { getStorefrontAuthServices } from '../../../../lib/auth/services';

export const dynamic = 'force-dynamic';

export async function GET(): Promise<NextResponse> {
  try {
    const { auth } = await getStorefrontAuthServices();
    const customer = await auth.requireSession();
    return NextResponse.json({ customer }, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function PATCH(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json();
    const { auth } = await getStorefrontAuthServices();
    const customer = await auth.updateProfile(body);
    return NextResponse.json({ customer }, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}
