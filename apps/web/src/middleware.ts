import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest): Promise<NextResponse> {
  const pathname = request.nextUrl.pathname;

  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const lookupUrl = new URL('/api/redirects/lookup', request.url);
  lookupUrl.searchParams.set('path', pathname);

  try {
    const response = await fetch(lookupUrl, {
      headers: { 'x-redirect-lookup': '1' },
    });

    if (response.ok) {
      const data = (await response.json()) as { to: string; type: '301' | '302' };
      return NextResponse.redirect(new URL(data.to, request.url), Number(data.type));
    }
  } catch {
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
