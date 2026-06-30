import type { ReactElement } from 'react';

/** Enhanced 404 with quick navigation to primary catalog and editorial sections. */
export default function NotFound(): ReactElement {
  return (
    <section className="flex min-h-[50vh] flex-col items-center justify-center px-6 py-24 text-center">
      <p className="text-xs uppercase tracking-luxe text-gold">404</p>
      <h1 className="mt-6 font-serif text-3xl font-light text-ink">Page not found</h1>
      <p className="mt-4 max-w-md text-muted">
        The page you requested is unavailable, has moved, or has not been published yet.
      </p>
      <nav aria-label="Helpful links" className="mt-10 flex flex-wrap justify-center gap-4">
        <a
          href="/"
          className="border border-gold px-5 py-2 text-xs uppercase tracking-luxe text-ink hover:bg-gold/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          Home
        </a>
        <a
          href="/gemstones"
          className="border border-line px-5 py-2 text-xs uppercase tracking-luxe text-ink hover:border-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          Gemstones
        </a>
        <a
          href="/collections"
          className="border border-line px-5 py-2 text-xs uppercase tracking-luxe text-ink hover:border-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          Collections
        </a>
        <a
          href="/journal"
          className="border border-line px-5 py-2 text-xs uppercase tracking-luxe text-ink hover:border-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          Journal
        </a>
      </nav>
    </section>
  );
}
