import { NextResponse } from 'next/server';

import { authErrorResponse } from '../../../../lib/auth/http';
import { getStorefrontAuthServices } from '../../../../lib/auth/services';

export const dynamic = 'force-dynamic';

export async function GET(): Promise<NextResponse> {
  try {
    const { auth } = await getStorefrontAuthServices();
    const consultations = await auth.listConsultations(25);
    return NextResponse.json({ consultations }, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}
