import type { ReactElement } from 'react';

/** Loading skeleton for CMS-backed site routes. */
export default function SiteLoading(): ReactElement {
  return (
    <div
      className="px-4 py-16 motion-safe:animate-pulse sm:px-6 lg:py-20"
      aria-busy="true"
      aria-label="Loading page content"
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="mx-auto h-10 w-2/3 rounded bg-ink/10" />
        <div className="mx-auto h-4 w-1/2 rounded bg-ink/5" />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
          <div className="aspect-square rounded bg-ink/10" />
          <div className="aspect-square rounded bg-ink/10" />
          <div className="aspect-square rounded bg-ink/10" />
        </div>
      </div>
    </div>
  );
}
