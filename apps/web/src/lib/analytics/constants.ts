export const VISITOR_SESSION_COOKIE = 'gemstone_visitor_session';

export const VISITOR_SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

export function visitorSessionCookieOptions(maxAge = VISITOR_SESSION_MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
  };
}
