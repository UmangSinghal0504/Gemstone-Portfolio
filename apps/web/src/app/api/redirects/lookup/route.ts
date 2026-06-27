import { NextResponse } from 'next/server';

import { getServices } from '@gemstone/runtime';

export const dynamic = 'force-dynamic';

/** Internal redirect lookup for edge middleware (Payload stays behind adapter). */
export async function GET(request: Request): Promise<NextResponse> {
  const path = new URL(request.url).searchParams.get('path');
  if (!path) {
    return NextResponse.json({ error: 'Missing path' }, { status: 400 });
  }

  const { redirects } = getServices();
  const redirect = await redirects.findRedirect(path);

  if (!redirect) {
    return new NextResponse(null, { status: 404 });
  }

  return NextResponse.json({ to: redirect.to, type: redirect.type });
}
