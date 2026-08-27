import type { NextRequest } from 'next/server';

import { getStorefrontAuthServices } from '../../../../lib/auth/services';

export const dynamic = 'force-dynamic';

/** BFF: start Google OAuth via AuthService → IdentityProviderPort → Auth.js (never from React). */
export async function GET(request: NextRequest): Promise<Response> {
  const next = request.nextUrl.searchParams.get('next') ?? '/account';
  const safe = next.startsWith('/') && !next.startsWith('//') ? next : '/account';
  const { auth } = await getStorefrontAuthServices();
  await auth.startGoogleSignIn(safe);
  // signIn redirects; fallback if it returns
  return Response.redirect(new URL(safe, request.url));
}
