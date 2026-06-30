'use client';

import type { ReactElement } from 'react';

/** Recoverable error boundary for the public site segment. */
export default function SiteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}): ReactElement {
  return (
    <section className="flex min-h-[50vh] flex-col items-center justify-center px-6 py-24 text-center">
      <p className="text-xs uppercase tracking-luxe text-gold">Something went wrong</p>
      <h1 className="mt-6 font-serif text-3xl font-light text-ink">We could not load this page</h1>
      <p className="mt-4 max-w-md text-muted">
        A temporary error occurred while fetching content. Please try again.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-10 border border-gold px-5 py-2 text-xs uppercase tracking-luxe text-ink hover:bg-gold/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        Try again
      </button>
    </section>
  );
}
