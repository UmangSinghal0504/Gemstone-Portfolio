import { NextResponse } from 'next/server';

import { auth } from './auth';

const PROTECTED_PREFIXES = ['/account'];

/**
 * Storefront middleware — Auth.js session for /account + CMS redirects.
 * Optimistic cookie/session check via Auth.js `auth` wrapper.
 */
export default auth(async (request) => {
  const pathname = request.nextUrl.pathname;

  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (isProtected && !request.auth) {
    const login = new URL('/login', request.nextUrl.origin);
    login.searchParams.set('next', pathname);
    return NextResponse.redirect(login);
  }

  const lookupUrl = new URL('/api/redirects/lookup', request.nextUrl.origin);
  lookupUrl.searchParams.set('path', pathname);

  try {
    const response = await fetch(lookupUrl, {
      headers: { 'x-redirect-lookup': '1' },
    });

    if (response.ok) {
      const data = (await response.json()) as { to: string; type: '301' | '302' };
      return NextResponse.redirect(new URL(data.to, request.nextUrl.origin), Number(data.type));
    }
  } catch {
    return NextResponse.next();
  }

  return NextResponse.next();
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
