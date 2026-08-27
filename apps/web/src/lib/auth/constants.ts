/** Session cookie names — Auth.js owns the HttpOnly session (Phase 3.9A). */
export const AUTHJS_SESSION_COOKIE =
  process.env.NODE_ENV === 'production'
    ? '__Secure-authjs.session-token'
    : 'authjs.session-token';
