import { NextResponse } from 'next/server';

import { AuthError } from '@gemstone/core';

function isZodError(error: unknown): error is { flatten: () => unknown; name: string } {
  return Boolean(
    error &&
      typeof error === 'object' &&
      (error as { name?: string }).name === 'ZodError' &&
      typeof (error as { flatten?: unknown }).flatten === 'function',
  );
}

export function authErrorResponse(error: unknown): NextResponse {
  if (isZodError(error)) {
    return NextResponse.json(
      { error: 'Validation failed', details: error.flatten() },
      { status: 400 },
    );
  }
  if (error instanceof AuthError) {
    const status =
      error.code === 'UNAUTHORIZED'
        ? 401
        : error.code === 'CONFLICT'
          ? 409
          : error.code === 'INACTIVE'
            ? 403
            : 400;
    return NextResponse.json({ error: error.message, code: error.code }, { status });
  }
  const message = error instanceof Error ? error.message : 'Authentication failed';
  if (/email|password|Invalid|already|locked/i.test(message)) {
    return NextResponse.json({ error: message }, { status: 400 });
  }
  console.error('[auth]', error);
  return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
}
