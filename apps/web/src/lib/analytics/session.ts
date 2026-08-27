import { randomUUID } from 'node:crypto';

import { cookies } from 'next/headers';

import { VISITOR_SESSION_COOKIE } from './constants';

/** Read existing visitor session cookie or mint a new id (caller sets Set-Cookie). */
export async function getOrCreateVisitorSessionId(): Promise<{
  sessionId: string;
  isNew: boolean;
}> {
  const jar = await cookies();
  const existing = jar.get(VISITOR_SESSION_COOKIE)?.value;
  if (existing && existing.length >= 16 && existing.length <= 80) {
    return { sessionId: existing, isNew: false };
  }
  return { sessionId: randomUUID(), isNew: true };
}

export function readClientHints(request: Request): {
  userAgent?: string;
  language?: string;
  referrer?: string;
  ip?: string;
} {
  return {
    userAgent: request.headers.get('user-agent') ?? undefined,
    language: request.headers.get('accept-language')?.split(',')[0]?.trim(),
    referrer: request.headers.get('referer') ?? undefined,
    ip:
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      undefined,
  };
}
