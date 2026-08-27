import { NextResponse } from 'next/server';

import { syncWishlistInputSchema } from '@gemstone/contracts';

import { authErrorResponse } from '../../../../lib/auth/http';
import { getStorefrontAuthServices } from '../../../../lib/auth/services';

export const dynamic = 'force-dynamic';

export async function GET(): Promise<NextResponse> {
  try {
    const { auth } = await getStorefrontAuthServices();
    const items = await auth.getWishlist();
    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function PUT(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json();
    const parsed = syncWishlistInputSchema.parse(body);
    const { auth } = await getStorefrontAuthServices();
    const items = await auth.syncWishlist(parsed.items);
    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json();
    const parsed = syncWishlistInputSchema.parse(body);
    const { auth } = await getStorefrontAuthServices();
    const items = await auth.mergeWishlist(parsed.items);
    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}
