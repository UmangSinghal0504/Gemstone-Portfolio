'use client';

import type { ReactElement } from 'react';

import { Button } from '@gemstone/ui';

/** Recoverable error boundary for the public site segment. */
export default function SiteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}): ReactElement {
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <p className="text-xs uppercase tracking-luxe text-gold">Something went wrong</p>
      <h1 className="mt-6 font-serif text-3xl font-light text-ink sm:text-4xl">
        We could not load this page
      </h1>
      <p className="mt-4 max-w-md leading-relaxed text-muted">
        A temporary error occurred while fetching content. Please try again.
      </p>
      <Button type="button" variant="outline" size="md" onClick={reset} className="mt-10">
        Try again
      </Button>
    </section>
  );
}
